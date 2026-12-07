import { recordId, recordSchemas, validatePatch } from "../utils/validateRecord.js";
import { getSkillsService, getSkillService, updateSkillService, deleteSkillService } from "../services/skills.service.js";
import { createSkillService } from "../services/skills.service.js";

export const createSkillController = async (req, res, next) => {
  try {
    const { name, category, level, iconUrl, sortOrder, published } = req.body || {};

    if (typeof name !== "string" || !name.trim()) {
      return res.status(400).json({ message: "Skill name is required" });
    }

    if ([category, level, iconUrl].some(value => value !== undefined && typeof value !== "string")) {
      return res.status(400).json({ message: "Category, level and iconUrl must be strings" });
    }

    if (sortOrder !== undefined && (typeof sortOrder !== "number" || !Number.isFinite(sortOrder))) {
      return res.status(400).json({ message: "Sort order must be a valid number" });
    }

    if (published !== undefined && typeof published !== "boolean") {
      return res.status(400).json({ message: "Published must be a boolean" });
    }

    const skill = await createSkillService({
      name: name.trim(),
      category,
      level,
      iconUrl,
      sortOrder,
      published,
    });

    return res.status(201).json({
      message: "Skill created successfully",
      skill,
    });
  } catch (error) {
    return next(error);
  }
};

export const getSkillsController = async (req, res, next) => {
  try {
    const items = await getSkillsService();
    return res.status(200).json({ items });
  } catch (error) { return next(error); }
};

export const getSkillController = async (req, res, next) => {
  try {
    const skill = await getSkillService(recordId(req.params.id));
    if (!skill) return res.status(404).json({ message: "Skill not found" });
    return res.status(200).json({ skill });
  } catch (error) { return next(error); }
};

export const updateSkillController = async (req, res, next) => {
  try {
    const id = recordId(req.params.id);
    const data = validatePatch(req.body, recordSchemas.skills);
    const skill = await updateSkillService(id, data);
    if (!skill) return res.status(404).json({ message: "Skill not found" });
    return res.status(200).json({ message: "Skill updated successfully", skill });
  } catch (error) { return next(error); }
};

export const deleteSkillController = async (req, res, next) => {
  try {
    const skill = await deleteSkillService(recordId(req.params.id));
    if (!skill) return res.status(404).json({ message: "Skill not found" });
    return res.status(200).json({ message: "Skill deleted successfully", id: skill._id });
  } catch (error) { return next(error); }
};
