# Frontend data flow

```text
Page → Redux hook / dispatch → async thunk → module service → API client → backend
                                 ↓
                         slice request state → page
```

```text
src/
  api/client.js                 Axios instance, API URL, token and 401 handling
  services/*.service.js         One file per backend module; returns response.data
  store/thunks/*.thunks.js       Async Redux actions and normalized errors
  store/slices/*.slice.js        Module request state
  store/store.js                Reducer registration and logout reset
  hooks/useReduxQuery.js         Dispatch, select, cancel and retry read requests
  hooks/useReduxAction.js        Dispatch mutations, select status and unwrap results
  pages/admin/                  Page layout and local form/UI state
```

Modules: auth, dashboard, projects, services, skills, testimonials, settings, clients, payments, onboarding, contact, site and uploads.

## Read data

```jsx
import { fetchDashboard } from "../../store/thunks/dashboard.thunks.js";
import useReduxQuery from "../../hooks/useReduxQuery.js";

const { data, loading, error, reload } = useReduxQuery(
  "dashboard", fetchDashboard, { months: 6 },
);
```

Read requests are stored under `state[module].queries[operation][JSON.stringify(args ?? null)]`. Each query argument has separate state. Request IDs prevent an older response overwriting a newer one. The hook aborts reads on unmount, argument changes and refresh.

## Save data

```jsx
import { saveSkill } from "../../store/thunks/skills.thunks.js";
import useReduxAction from "../../hooks/useReduxAction.js";

const save = useReduxAction("skills", saveSkill);
const result = await save.execute({ data: { name: "React", published: true } });
if (result.ok) {
  // result.data is the backend JSON body, without an Axios response wrapper.
  // Close/reset the form and reload the affected query.
}
```

`saveProject`, `saveService`, `saveSkill` and `saveTestimonial` accept `{ id, data }`: omit `id` to create; supply an existing ID to update. IDs for new records come from PostgreSQL. Mutation state lives under `state[module].mutations[operation]`; returned records stay with the caller. Do not pass callbacks or Axios responses into Redux state.

Forms, modal visibility and chart selections stay local. Server records and request status belong to Redux. CSV downloads return text and become a Blob in the page; uploads pass FormData to the service, with only the JSON upload result returned by the thunk. Logout clears all cached data and browser session entries.

`site` retains `state.site.data/loading/error` for existing public-page selectors. Old `lib/api.js` and `store/siteSlice.js` files only re-export the new modules for compatibility.

Configure `VITE_API_URL` in `client/.env` (default: `http://localhost:5000/api`). Database credentials belong exclusively in the backend `.env`.

Run `npm test` for data-flow, cancellation, stale-response, error and logout coverage. Run `npm run build -- --configLoader native` for the production build in environments where bundled config loading is restricted.

Projects, services, skills, testimonials and contacts support admin create/list/get-by-ID/update/delete. Settings supports read/upsert/delete. Other unfinished client onboarding/payment operations can still return 501; those become visible Redux errors.
