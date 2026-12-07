import * as projects from "../store/thunks/projects.thunks.js";
import * as services from "../store/thunks/services.thunks.js";
import * as skills from "../store/thunks/skills.thunks.js";
import * as testimonials from "../store/thunks/testimonials.thunks.js";
import * as contact from "../store/thunks/contact.thunks.js";

export const contentResources = {
  contacts: { module: "contact", fetch: contact.fetchContacts, save: contact.saveContact, remove: contact.deleteContact },
  projects: { fetch: projects.fetchProjects, save: projects.saveProject, remove: projects.deleteProject },
  services: { fetch: services.fetchServices, save: services.saveService, remove: services.deleteService },
  skills: { fetch: skills.fetchSkills, save: skills.saveSkill, remove: skills.deleteSkill },
  testimonials: { fetch: testimonials.fetchTestimonials, save: testimonials.saveTestimonial, remove: testimonials.deleteTestimonial },
};
