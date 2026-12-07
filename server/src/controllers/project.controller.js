import { recordId, recordSchemas, validatePatch } from "../utils/validateRecord.js";
import { getProjectsService, getProjectService, updateProjectService, deleteProjectService } from "../services/project.service.js";
import { createProjectService } from "../services/project.service.js";

export const createProjectController = async (req, res, next) => {
  try {
    const {
      title,
      slug,
      category,
      summary,
      description,
      problem,
      solution,
      features,
      techStack,
      coverImage,
      coverImageKey,
      liveUrl,
      repoUrl,
      featured,
      published,
      sortOrder,
    } = req.body || {};

    if ([title, slug, summary].some(value => typeof value !== "string" || !value.trim())) {
      return res.status(400).json({ message: "Title, slug and summary are required" });
    }

    const textFields = [category, description, problem, solution, coverImage, coverImageKey, liveUrl, repoUrl];
    if (textFields.some(value => value !== undefined && typeof value !== "string")) {
      return res.status(400).json({ message: "Project text fields must be strings" });
    }

    if ([features, techStack].some(value => value !== undefined && (!Array.isArray(value) || value.some(item => typeof item !== "string")))) {
      return res.status(400).json({ message: "Features and techStack must be arrays of strings" });
    }

    if ([featured, published].some(value => value !== undefined && typeof value !== "boolean")) {
      return res.status(400).json({ message: "Featured and published must be booleans" });
    }

    if (sortOrder !== undefined && (typeof sortOrder !== "number" || !Number.isFinite(sortOrder))) {
      return res.status(400).json({ message: "Sort order must be a valid number" });
    }

    const project = await createProjectService({
      title: title.trim(),
      slug: slug.trim(),
      category,
      summary: summary.trim(),
      description,
      problem,
      solution,
      features,
      techStack,
      coverImage,
      coverImageKey,
      liveUrl,
      repoUrl,
      featured,
      published,
      sortOrder,
    });

    return res.status(201).json({
      message: "Project created successfully",
      project,
    });
  } catch (error) {
    return next(error);
  }
};

export const getProjectsController = async (req, res, next) => {
  try {
    const items = await getProjectsService();
    return res.status(200).json({ items });
  } catch (error) { return next(error); }
};

export const getProjectController = async (req, res, next) => {
  try {
    const project = await getProjectService(recordId(req.params.id));
    if (!project) return res.status(404).json({ message: "Project not found" });
    return res.status(200).json({ project });
  } catch (error) { return next(error); }
};

export const updateProjectController = async (req, res, next) => {
  try {
    const id = recordId(req.params.id);
    const data = validatePatch(req.body, recordSchemas.projects);
    const project = await updateProjectService(id, data);
    if (!project) return res.status(404).json({ message: "Project not found" });
    return res.status(200).json({ message: "Project updated successfully", project });
  } catch (error) { return next(error); }
};

export const deleteProjectController = async (req, res, next) => {
  try {
    const project = await deleteProjectService(recordId(req.params.id));
    if (!project) return res.status(404).json({ message: "Project not found" });
    return res.status(200).json({ message: "Project deleted successfully", id: project._id });
  } catch (error) { return next(error); }
};
