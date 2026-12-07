import crypto from "crypto";
import sharp from "sharp";
import { PutObjectCommand, DeleteObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { env } from "../config/env.js";

function getClient() {
  if (!env.r2AccountId || !env.r2AccessKeyId || !env.r2SecretAccessKey || !env.r2Bucket || !env.r2PublicBaseUrl) {
    throw new Error("Cloudflare R2 is not fully configured");
  }
  return new S3Client({
    region: "auto",
    endpoint: `https://${env.r2AccountId}.r2.cloudflarestorage.com`,
    credentials: { accessKeyId: env.r2AccessKeyId, secretAccessKey: env.r2SecretAccessKey },
  });
}

export async function uploadImage({ buffer, folder = "uploads" }) {
  const body = await sharp(buffer).rotate().resize({ width: 1800, withoutEnlargement: true }).webp({ quality: 82 }).toBuffer();
  const key = `${folder}/${Date.now()}-${crypto.randomBytes(6).toString("hex")}.webp`;
  await getClient().send(new PutObjectCommand({ Bucket: env.r2Bucket, Key: key, Body: body, ContentType: "image/webp", CacheControl: "public, max-age=31536000, immutable" }));
  return { key, url: `${env.r2PublicBaseUrl}/${key}` };
}

export async function deleteObject(key) {
  if (!key) return;
  await getClient().send(new DeleteObjectCommand({ Bucket: env.r2Bucket, Key: key }));
}
