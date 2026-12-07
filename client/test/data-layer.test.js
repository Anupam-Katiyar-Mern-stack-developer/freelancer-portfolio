import { after, before, beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import { createServer } from "vite";

let vite, api, createAppStore, dashboard, skills, projects, clients, contact, logoutAdmin;
const session = new Map();
const response = (config, data) => ({ config, data, status: 200, statusText: "OK", headers: {} });
const tick = () => new Promise(resolve => setImmediate(resolve));

before(async () => {
  globalThis.sessionStorage = {
    getItem: key => session.get(key) || null,
    setItem: (key, value) => session.set(key, value),
    removeItem: key => session.delete(key),
  };
  globalThis.window = { location: { pathname: "/test", assign() {} } };
  vite = await createServer({ configLoader: "native", server: { middlewareMode: true, hmr: false }, appType: "custom" });
  ({ default: api } = await vite.ssrLoadModule("/src/api/client.js"));
  ({ createAppStore } = await vite.ssrLoadModule("/src/store/store.js"));
  dashboard = await vite.ssrLoadModule("/src/store/thunks/dashboard.thunks.js");
  skills = await vite.ssrLoadModule("/src/store/thunks/skills.thunks.js");
  projects = await vite.ssrLoadModule("/src/store/thunks/projects.thunks.js");
  clients = await vite.ssrLoadModule("/src/store/thunks/clients.thunks.js");
  contact = await vite.ssrLoadModule("/src/store/thunks/contact.thunks.js");
  ({ logoutAdmin } = await vite.ssrLoadModule("/src/store/thunks/session.thunks.js"));
});

beforeEach(() => { session.clear(); });
after(async () => { await vite?.close(); });

test("skill creation flows through service, thunk and slice with the auth header", async () => {
  const store = createAppStore();
  session.set("anukode_admin_token", "test-token");
  api.defaults.adapter = async config => {
    assert.equal(config.url, "/admin/content/skills");
    assert.equal(config.method, "post");
    assert.equal(config.headers.Authorization, "Bearer test-token");
    assert.deepEqual(JSON.parse(config.data), { name: "React", published: false });
    return response(config, { skill: { _id: 1, name: "React" } });
  };
  const data = await store.dispatch(skills.createSkill({ name: "React", published: false })).unwrap();
  assert.equal(data.skill._id, 1);
  assert.equal(store.getState().skills.mutations.createSkill.loading, false);
  assert.equal(store.getState().skills.mutations.createSkill.data, null);
});

test("list responses are stored in their resource slice", async () => {
  const store = createAppStore();
  api.defaults.adapter = async config => response(config, { items: [{ _id: 3, title: "Project" }] });
  await store.dispatch(projects.fetchProjects()).unwrap();
  assert.equal(store.getState().projects.queries.fetchProjects.null.data.items[0]._id, 3);
});

test("older requests cannot overwrite the latest result for the same query", async () => {
  const store = createAppStore();
  const waiting = [];
  api.defaults.adapter = config => new Promise(resolve => waiting.push(data => resolve(response(config, data))));
  const first = store.dispatch(dashboard.fetchDashboard({ months: 6 }));
  await tick();
  const second = store.dispatch(dashboard.fetchDashboard({ months: 6 }));
  await tick();
  waiting[1]({ version: "new" });
  await second;
  waiting[0]({ version: "old" });
  await first;
  assert.equal(store.getState().dashboard.queries.fetchDashboard['{"months":6}'].data.version, "new");
});

test("six and twelve month requests have separate cache entries", async () => {
  const store = createAppStore();
  api.defaults.adapter = async config => response(config, { months: config.params.months });
  await store.dispatch(dashboard.fetchDashboard({ months: 6 }));
  await store.dispatch(dashboard.fetchDashboard({ months: 12 }));
  const cache = store.getState().dashboard.queries.fetchDashboard;
  assert.equal(cache['{"months":6}'].data.months, 6);
  assert.equal(cache['{"months":12}'].data.months, 12);
});

test("unsupported backend operations reject with a serializable error", async () => {
  const store = createAppStore();
  api.defaults.adapter = async () => { throw Object.assign(new Error("Unsupported"), { response: { status: 501, data: {} } }); };
  const action = await store.dispatch(projects.fetchProjects());
  assert.equal(action.payload.status, 501);
  assert.match(store.getState().projects.queries.fetchProjects.null.error, /not available/);
  assert.equal(store.getState().projects.queries.fetchProjects.null.loading, false);
});

test("aborting a request clears loading without displaying an error", async () => {
  const store = createAppStore();
  let complete;
  api.defaults.adapter = config => new Promise(resolve => { complete = () => resolve(response(config, {})); });
  const request = store.dispatch(dashboard.fetchDashboard({ months: 6 }));
  await tick();
  request.abort();
  await request;
  complete();
  const state = store.getState().dashboard.queries.fetchDashboard['{"months":6}'];
  assert.equal(state.loading, false);
  assert.equal(state.error, "");
});

test("CSV exports return text rather than placing Blob objects in Redux", async () => {
  const store = createAppStore();
  api.defaults.adapter = async config => {
    assert.equal(config.responseType, "text");
    return response(config, "Name,Email\nClient,client@example.test");
  };
  const csv = await store.dispatch(clients.exportClients()).unwrap();
  assert.equal(typeof csv, "string");
});

test("public contact submission uses the contact endpoint", async () => {
  const store = createAppStore();
  api.defaults.adapter = async config => {
    assert.equal(config.url, "/contact");
    return response(config, { projectRef: "CONTACT-1" });
  };
  const result = await store.dispatch(contact.submitContact({ name: "Client", email: "client@example.test", message: "Hello" })).unwrap();
  assert.equal(result.projectRef, "CONTACT-1");
});

test("logout removes the session and resets cached private data", async () => {
  const store = createAppStore();
  session.set("anukode_admin_token", "test-token");
  api.defaults.adapter = async config => response(config, { items: [{ _id: 1 }] });
  await store.dispatch(projects.fetchProjects());
  store.dispatch(logoutAdmin());
  assert.equal(session.has("anukode_admin_token"), false);
  assert.deepEqual(store.getState().projects.queries, {});
});
