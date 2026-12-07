import { combineReducers, configureStore } from "@reduxjs/toolkit";
import authReducer from "./slices/auth.slice.js";
import dashboardReducer from "./slices/dashboard.slice.js";
import projectsReducer from "./slices/projects.slice.js";
import servicesReducer from "./slices/services.slice.js";
import skillsReducer from "./slices/skills.slice.js";
import testimonialsReducer from "./slices/testimonials.slice.js";
import settingsReducer from "./slices/settings.slice.js";
import clientsReducer from "./slices/clients.slice.js";
import paymentsReducer from "./slices/payments.slice.js";
import onboardingReducer from "./slices/onboarding.slice.js";
import contactReducer from "./slices/contact.slice.js";
import siteReducer from "./slices/site.slice.js";
import uploadsReducer from "./slices/uploads.slice.js";
import leadsReducer from "./slices/leads.slice.js";
import workflowReducer from "./slices/workflow.slice.js";

const reducers = combineReducers({
  leads: leadsReducer,
  workflow: workflowReducer,
  auth: authReducer,
  dashboard: dashboardReducer,
  projects: projectsReducer,
  services: servicesReducer,
  skills: skillsReducer,
  testimonials: testimonialsReducer,
  settings: settingsReducer,
  clients: clientsReducer,
  payments: paymentsReducer,
  onboarding: onboardingReducer,
  contact: contactReducer,
  site: siteReducer,
  uploads: uploadsReducer,
});

export const createAppStore = () => configureStore({
  reducer(state, action) {
    return reducers(action.type === "auth/loggedOut" ? undefined : state, action);
  },
});

export const store = createAppStore();
