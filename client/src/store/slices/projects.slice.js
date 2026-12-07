import * as thunks from "../thunks/projects.thunks.js";
import createResourceSlice from "./createResourceSlice.js";

const projectsSlice = createResourceSlice("projects", thunks, ["fetchProjects","fetchPublicProject","fetchProject"]);

export const { clearMutation } = projectsSlice.actions;
export default projectsSlice.reducer;
