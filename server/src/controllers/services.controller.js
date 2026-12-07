import { recordId, recordSchemas, validatePatch } from "../utils/validateRecord.js";
import { getServicesService, getServiceService, updateServiceService, deleteServiceService } from "../services/services.service.js";
import { createServiceService } from "../services/services.service.js";

export const createServiceController = async (req, res, next) => {
  try {
    const { title, slug, shortDescription, description, features, icon, featured, published, sortOrder } = req.body || {};

    if ([title, slug, shortDescription].some(value => typeof value !== "string" || !value.trim())) {
      return res.status(400).json({ message: "Title, slug and shortDescription are required" });
    }

    if ([description, icon].some(value => value !== undefined && typeof value !== "string")) {
      return res.status(400).json({ message: "Description and icon must be strings" });
    }

    if (features !== undefined && (!Array.isArray(features) || features.some(value => typeof value !== "string"))) {
      return res.status(400).json({ message: "Features must be an array of strings" });
    }

    if ([featured, published].some(value => value !== undefined && typeof value !== "boolean")) {
      return res.status(400).json({ message: "Featured and published must be booleans" });
    }

    if (sortOrder !== undefined && (typeof sortOrder !== "number" || !Number.isFinite(sortOrder))) {
      return res.status(400).json({ message: "Sort order must be a valid number" });
    }

    const service = await createServiceService({
      title: title.trim(),
      slug: slug.trim(),
      shortDescription: shortDescription.trim(),
      description,
      features,
      icon,
      featured,
      published,
      sortOrder,
    });

    return res.status(201).json({
      message: "Service created successfully",
      service,
    });
  } catch (error) {
    return next(error);
  }
};

export const getServicesController = async (req, res, next) => {
  try {
    const items = await getServicesService();
    return res.status(200).json({ items });
  } catch (error) { return next(error); }
};

export const getServiceController = async (req, res, next) => {
  try {
    const service = await getServiceService(recordId(req.params.id));
    if (!service) return res.status(404).json({ message: "Service not found" });
    return res.status(200).json({ service });
  } catch (error) { return next(error); }
};

export const updateServiceController = async (req, res, next) => {
  try {
    const id = recordId(req.params.id);
    const data = validatePatch(req.body, recordSchemas.services);
    const service = await updateServiceService(id, data);
    if (!service) return res.status(404).json({ message: "Service not found" });
    return res.status(200).json({ message: "Service updated successfully", service });
  } catch (error) { return next(error); }
};

export const deleteServiceController = async (req, res, next) => {
  try {
    const service = await deleteServiceService(recordId(req.params.id));
    if (!service) return res.status(404).json({ message: "Service not found" });
    return res.status(200).json({ message: "Service deleted successfully", id: service._id });
  } catch (error) { return next(error); }
};
