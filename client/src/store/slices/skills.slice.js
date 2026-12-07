import * as thunks from "../thunks/skills.thunks.js";
import createResourceSlice from "./createResourceSlice.js";

const skillsSlice = createResourceSlice("skills", thunks, ["fetchSkills","fetchSkill"]);

export const { clearMutation } = skillsSlice.actions;
export default skillsSlice.reducer;
