import * as service from "../../services/skills.service.js";
import createApiThunk from "./createApiThunk.js";

export const fetchSkills = createApiThunk("skills/fetchSkills", service.fetchSkills);
export const createSkill = createApiThunk("skills/createSkill", service.createSkill);
export const updateSkill = createApiThunk("skills/updateSkill", service.updateSkill);
export const deleteSkill = createApiThunk("skills/deleteSkill", service.deleteSkill);
export const saveSkill = createApiThunk("skills/saveSkill", service.saveSkill);
export const fetchSkill = createApiThunk("skills/fetchSkill", service.fetchSkill);
