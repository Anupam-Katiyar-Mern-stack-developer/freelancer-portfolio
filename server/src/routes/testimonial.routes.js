import { Router } from "express";
import { createTestimonialController, getTestimonialsController, getTestimonialController, updateTestimonialController, deleteTestimonialController } from "../controllers/testimonial.controller.js";

const router = Router();
// Mounted behind requireAdmin in admin.routes.js.
router.get("/", getTestimonialsController);
router.get("/:id", getTestimonialController);
router.post("/", createTestimonialController);
router.patch("/:id", updateTestimonialController);
router.delete("/:id", deleteTestimonialController);

export default router;
