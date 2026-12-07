import { Router } from "express";
import { createContactController, getContactsController, getContactController, updateContactController, deleteContactController } from "../controllers/contact.controller.js";

const router = Router();
// Mounted behind requireAdmin in admin.routes.js.
router.get("/", getContactsController);
router.get("/:id", getContactController);
router.post("/", createContactController);
router.patch("/:id", updateContactController);
router.delete("/:id", deleteContactController);

export default router;
