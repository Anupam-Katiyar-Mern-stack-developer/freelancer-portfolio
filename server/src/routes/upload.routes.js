import { Router } from "express";
import multer from "multer";
import { mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { upload, uploadDocument } from "../controllers/upload.controller.js";

const router = Router();
const temporaryDirectory = path.join(tmpdir(), "anukode-image-uploads");
mkdirSync(temporaryDirectory, { recursive: true });
const receiveImage = multer({ dest: temporaryDirectory, limits: { fileSize: 10 * 1024 * 1024, files: 1, fields: 1, parts: 2 } }).single("image");
const receiveDocument = multer({ dest: temporaryDirectory, limits: { fileSize: 10 * 1024 * 1024, files: 1, fields: 0, parts: 1 } }).single("document");

router.post("/document", (req, res, next) => {
  receiveDocument(req, res, error => {
    if (error) return res.status(error.code === "LIMIT_FILE_SIZE" ? 413 : 400).json({ message: error.code === "LIMIT_FILE_SIZE" ? "Resume file must be 10 MB or smaller" : "Send one PDF, DOC or DOCX file" });
    next();
  });
}, uploadDocument);

router.post("/", (req, res, next) => {
  receiveImage(req, res, error => {
    if (error) return res.status(error.code === 'LIMIT_FILE_SIZE' ? 413 : 400).json({ message: error.code === 'LIMIT_FILE_SIZE' ? 'Image must be 10 MB or smaller' : 'Send one image and its folder' });
    next();
  });
}, upload);
export default router;
