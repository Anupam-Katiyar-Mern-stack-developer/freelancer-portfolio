import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { uploadsDirectory } from "../config/uploads.js";

const documentTypes = {
  ".pdf": new Set(["application/pdf", "application/octet-stream"]),
  ".doc": new Set(["application/msword", "application/x-ole-storage", "application/octet-stream"]),
  ".docx": new Set(["application/vnd.openxmlformats-officedocument.wordprocessingml.document", "application/zip", "application/octet-stream"]),
};

function invalidDocument(message = "Choose a valid PDF, DOC or DOCX resume file") {
  return Object.assign(new Error(message), { statusCode: 400 });
}

export async function uploadDocumentService(file) {
  if (!file) throw invalidDocument("Please select a resume file");
  if (file.size > 10 * 1024 * 1024) throw Object.assign(invalidDocument("Resume file must be 10 MB or smaller"), { statusCode: 413 });

  const extension = path.extname(file.originalname || "").toLowerCase();
  if (!documentTypes[extension] || !documentTypes[extension].has(file.mimetype)) throw invalidDocument();

  const contents = await readFile(file.path);
  const validPdf = extension === ".pdf" && contents.subarray(0, 1024).includes(Buffer.from("%PDF-"));
  const validDoc = extension === ".doc" && contents.subarray(0, 8).equals(Buffer.from([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]));
  const validDocx = extension === ".docx" && contents.subarray(0, 4).equals(Buffer.from([0x50, 0x4b, 0x03, 0x04]))
    && contents.includes(Buffer.from("[Content_Types].xml")) && contents.includes(Buffer.from("word/document.xml"));
  if (!validPdf && !validDoc && !validDocx) throw invalidDocument("This file does not appear to be a valid PDF, DOC or DOCX document");

  const folder = path.join("settings", "resumes");
  const filename = `${randomUUID()}${extension}`;
  const directory = path.join(uploadsDirectory, folder);
  await mkdir(directory, { recursive: true });
  await writeFile(path.join(directory, filename), contents, { flag: "wx" });
  return { key: `${folder}/${filename}`, path: `/uploads/${folder.replaceAll(path.sep, "/")}/${filename}`, sizeBytes: contents.length };
}
