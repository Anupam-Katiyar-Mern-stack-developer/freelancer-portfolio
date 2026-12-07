import { Router } from "express";
import { getMe, registerAdmin } from "../controllers/auth.controller.js";
import { adminlogin } from "../controllers/admin.controller.js";
import { requireAdmin } from "../middleware/auth.js";
const router = Router();
router.post("/admin/login", adminlogin);
router.post("/admin/register", requireAdmin, registerAdmin);
router.get("/admin/me", requireAdmin, getMe);
export default router;
