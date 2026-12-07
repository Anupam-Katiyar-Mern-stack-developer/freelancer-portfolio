import { recordId, recordSchemas, validatePatch } from "../utils/validateRecord.js";
import { getTestimonialsService, getTestimonialService, updateTestimonialService, deleteTestimonialService } from "../services/testimonial.service.js";
import { createTestimonialService } from "../services/testimonial.service.js";

export const createTestimonialController = async (req, res, next) => {
  try {
    const { clientId, name, company, role, projectTitle, rating, content, approved, featured } = req.body || {};

    if ([name, content].some(value => typeof value !== "string" || !value.trim())) {
      return res.status(400).json({ message: "Name and testimonial content are required" });
    }

    if (clientId !== undefined && clientId !== null && (!Number.isSafeInteger(clientId) || clientId < 1)) {
      return res.status(400).json({ message: "Client ID must be a positive integer" });
    }

    if ([company, role, projectTitle].some(value => value !== undefined && typeof value !== "string")) {
      return res.status(400).json({ message: "Company, role and projectTitle must be strings" });
    }

    if (rating !== undefined && (typeof rating !== "number" || !Number.isFinite(rating) || rating < 1 || rating > 5)) {
      return res.status(400).json({ message: "Rating must be a number between 1 and 5" });
    }

    if ([approved, featured].some(value => value !== undefined && typeof value !== "boolean")) {
      return res.status(400).json({ message: "Approved and featured must be booleans" });
    }

    const testimonial = await createTestimonialService({
      clientId,
      name: name.trim(),
      company,
      role,
      projectTitle,
      rating,
      content: content.trim(),
      approved,
      featured,
    });

    return res.status(201).json({
      message: "Testimonial created successfully",
      testimonial,
    });
  } catch (error) {
    return next(error);
  }
};

export const getTestimonialsController = async (req, res, next) => {
  try {
    const items = await getTestimonialsService();
    return res.status(200).json({ items });
  } catch (error) { return next(error); }
};

export const getTestimonialController = async (req, res, next) => {
  try {
    const testimonial = await getTestimonialService(recordId(req.params.id));
    if (!testimonial) return res.status(404).json({ message: "Testimonial not found" });
    return res.status(200).json({ testimonial });
  } catch (error) { return next(error); }
};

export const updateTestimonialController = async (req, res, next) => {
  try {
    const id = recordId(req.params.id);
    const data = validatePatch(req.body, recordSchemas.testimonials);
    const testimonial = await updateTestimonialService(id, data);
    if (!testimonial) return res.status(404).json({ message: "Testimonial not found" });
    return res.status(200).json({ message: "Testimonial updated successfully", testimonial });
  } catch (error) { return next(error); }
};

export const deleteTestimonialController = async (req, res, next) => {
  try {
    const testimonial = await deleteTestimonialService(recordId(req.params.id));
    if (!testimonial) return res.status(404).json({ message: "Testimonial not found" });
    return res.status(200).json({ message: "Testimonial deleted successfully", id: testimonial._id });
  } catch (error) { return next(error); }
};
