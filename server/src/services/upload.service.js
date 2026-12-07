import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import sharp from "sharp";
import { uploadsDirectory } from "../config/uploads.js";

// Release temporary input files after decoding, including on Windows.
sharp.cache({ files: 0 });

const folders = new Set(["settings", "projects", "testimonials", "services", "skills"]);

export async function uploadImageService(file, folder) {
  if (!folders.has(folder)) throw Object.assign(new Error("Invalid image folder"), { statusCode: 400 });
  if (!file) throw Object.assign(new Error("Please select an image"), { statusCode: 400 });
  let image;
  try {
    const source = sharp(file.path || file.buffer, { limitInputPixels: 40000000, animated: false, sequentialRead: true });
    // Decode the file contents rather than trusting its extension or browser MIME type.
    await source.metadata();
    // Prefer quality first; reduce dimensions only when a detailed image exceeds 500 KB.
    let dimension = 2200;
    let quality = 80;
    do {
      image = await source.clone().rotate().resize({ width: dimension, height: dimension, fit: "inside", withoutEnlargement: true })
        .webp({ quality, effort: 4 }).toBuffer();
      if (image.length <= 500 * 1024) break;
      if (quality > 50) quality -= 15;
      else dimension = Math.floor(dimension * 0.75);
    } while (dimension >= 256);
  } catch {
    throw Object.assign(new Error("This file could not be decoded as an image. It may be damaged or use an unsupported image codec."), { statusCode: 400 });
  }
  const filename = `${randomUUID()}.webp`;
  await mkdir(path.join(uploadsDirectory, folder), { recursive: true });
  await writeFile(path.join(uploadsDirectory, folder, filename), image, { flag: "wx" });
  return { key: `${folder}/${filename}`, path: `/uploads/${folder}/${filename}`, sizeBytes: image.length };
}
