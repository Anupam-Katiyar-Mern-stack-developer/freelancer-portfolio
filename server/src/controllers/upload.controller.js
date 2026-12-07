import { uploadImageService } from "../services/upload.service.js";
import { uploadDocumentService } from "../services/document-upload.service.js";
import { unlink } from "node:fs/promises";

export async function upload(req, res, next) {
  try {
    const image = await uploadImageService(req.file, req.body.folder);
    const baseUrl = (process.env.PUBLIC_API_URL || `${req.protocol}://${req.get("host")}`).replace(/\/$/, "");
    res.status(201).json({ url: `${baseUrl}${image.path}`, key: image.key, originalBytes: req.file.size, sizeBytes: image.sizeBytes });
  } catch (error) { next(error); }
  finally {
    if (req.file?.path) await unlink(req.file.path).catch(error => console.error("Could not remove temporary image:", error.message));
  }
}

export async function uploadDocument(req, res, next) {
  try {
    const document = await uploadDocumentService(req.file);
    const baseUrl = (process.env.PUBLIC_API_URL || `${req.protocol}://${req.get("host")}`).replace(/\/$/, "");
    res.status(201).json({ url: `${baseUrl}${document.path}`, key: document.key, sizeBytes: document.sizeBytes });
  } catch (error) { next(error); }
  finally {
    if (req.file?.path) await unlink(req.file.path).catch(error => console.error("Could not remove temporary document:", error.message));
  }
}
