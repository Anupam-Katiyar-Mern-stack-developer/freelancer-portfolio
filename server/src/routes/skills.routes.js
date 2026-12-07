import { Router } from "express";
import { createSkillController, getSkillsController, getSkillController, updateSkillController, deleteSkillController } from "../controllers/skills.controller.js";

const router = Router();
// Mounted behind requireAdmin in admin.routes.js.
router.get("/", getSkillsController);
router.get("/:id", getSkillController);
router.post("/", createSkillController);
router.patch("/:id", updateSkillController);
router.delete("/:id", deleteSkillController);

export default router;
