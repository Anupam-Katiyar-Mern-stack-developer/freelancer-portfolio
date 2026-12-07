import { Router } from "express";
import { createProjectController, getProjectsController, getProjectController, updateProjectController, deleteProjectController } from "../controllers/project.controller.js";

const router = Router();
// Mounted behind requireAdmin in admin.routes.js.
router.get("/", getProjectsController);
router.get("/:id", getProjectController);
router.post("/", createProjectController);
router.patch("/:id", updateProjectController);
router.delete("/:id", deleteProjectController);

export default router;
