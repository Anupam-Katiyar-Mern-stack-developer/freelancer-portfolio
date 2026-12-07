import { Router } from "express";
import { settingController, getSettingController, deleteSettingController } from "../controllers/site_setting.controller.js";

const router = Router();
router.get("/", getSettingController);
router.patch("/", settingController);
router.delete("/", deleteSettingController);

export default router;
