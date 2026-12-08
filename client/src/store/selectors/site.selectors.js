import { createSelector } from "@reduxjs/toolkit";

const emptyList = Object.freeze([]);
const emptySettings = Object.freeze({});

export const selectSiteRequest = state => state.site;
export const selectPublicSettings = state => state.site.data?.settings || emptySettings;
export const selectPublicProjects = state => state.site.data?.projects || emptyList;
export const selectPublicServices = state => state.site.data?.services || emptyList;
export const selectPublicSkills = state => state.site.data?.skills || emptyList;
export const selectPublicTestimonials = state => state.site.data?.testimonials || emptyList;

export const selectHomeContent = createSelector(
  [selectPublicSettings, selectPublicProjects, selectPublicServices, selectPublicSkills, selectPublicTestimonials],
  (settings, projects, services, skills, testimonials) => ({
    settings,
    skills,
    projects: projects.slice(0, 4),
    services: services.slice(0, 3),
    technologies: skills.slice(0, 6).map(skill => skill.name),
    testimonials: testimonials.slice(0, 3),
  }),
);

export const selectGroupedPublicSkills = createSelector([selectPublicSkills], skills =>
  skills.reduce((groups, skill) => {
    (groups[skill.category || "Development"] ??= []).push(skill);
    return groups;
  }, {}),
);
