import { Router } from "express";
import { createServiceController, getServicesController, getServiceController, updateServiceController, deleteServiceController } from "../controllers/services.controller.js";

const router = Router();
// Mounted behind requireAdmin in admin.routes.js.
router.get("/", getServicesController);
router.get("/:id", getServiceController);
router.post("/", createServiceController);
router.patch("/:id", updateServiceController);
router.delete("/:id", deleteServiceController);

export default router;
