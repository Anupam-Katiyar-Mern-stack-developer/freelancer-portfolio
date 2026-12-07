import { settingService, getSettingService, deleteSettingService } from "../services/site_setting.service.js";

export const deleteSettingController = async (req, res, next) => {
  try {
    const settings = await deleteSettingService();
    if (!settings) return res.status(404).json({ message: "Settings not found" });
    return res.status(200).json({ message: "Settings deleted successfully" });
  } catch (error) { return next(error); }
};

export const getSettingController = async (req, res, next) => {
  try {
    const settings = await getSettingService();
    return res.status(200).json({ settings });
  } catch (error) { return next(error); }
};

export const settingController = async (req, res, next) => {
  try {
    const {
      profileImageUrl,
      brandName,
      tagline,
      heroEyebrow,
      heroTitle,
      heroSubtitle,
      aboutTitle,
      aboutBody,
      experienceItems,
      qualificationItems,
      email,
      phone,
      location,
      github,
      linkedin,
      resumeUrl,
      availabilityText,
    } = req.body || {};

    const settings = {
      profileImageUrl,
      brandName,
      tagline,
      heroEyebrow,
      heroTitle,
      heroSubtitle,
      aboutTitle,
      aboutBody,
      experienceItems,
      qualificationItems,
      email,
      phone,
      location,
      github,
      linkedin,
      resumeUrl,
      availabilityText,
    };

    if (Object.values(settings).some(value => value !== undefined && typeof value !== "string")) {
      return res.status(400).json({ message: "Setting values must be strings" });
    }

    const savedSettings = await settingService(settings);

    return res.status(200).json({
      message: "Site settings saved successfully",
      settings: savedSettings,
    });
  } catch (error) {
    return next(error);
  }
};
