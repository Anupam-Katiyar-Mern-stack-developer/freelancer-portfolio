import * as service from "../../services/projects.service.js";
import createApiThunk from "./createApiThunk.js";

export const fetchProjects = createApiThunk("projects/fetchProjects", service.fetchProjects);
export const createProject = createApiThunk("projects/createProject", service.createProject);
export const updateProject = createApiThunk("projects/updateProject", service.updateProject);
export const deleteProject = createApiThunk("projects/deleteProject", service.deleteProject);
export const fetchPublicProject = createApiThunk("projects/fetchPublicProject", service.fetchPublicProject);
export const saveProject = createApiThunk("projects/saveProject", service.saveProject);
export const fetchProject = createApiThunk("projects/fetchProject", service.fetchProject);
