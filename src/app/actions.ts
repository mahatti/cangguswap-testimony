"use server";

import { refresh } from "next/cache";
import { getEnv } from "@/lib/reviews";

export type SubmitState = {
  ok: boolean;
  message: string;
  errors?: Partial<Record<"name" | "rating" | "message" | "image", string>>;
};

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const IMAGE_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};

export async function submitReview(
  _prev: SubmitState,
  formData: FormData,
): Promise<SubmitState> {
  // Honeypot: real visitors never see or fill this field.
  if (String(formData.get("website") ?? "").trim() !== "") {
    return { ok: true, message: "Thank you for your review!" };
  }

  const name = String(formData.get("name") ?? "").trim();
  const message = String(formData.get("message") ?? "").trim();
  const rating = Number(formData.get("rating"));
  const image = formData.get("image");

  const errors: SubmitState["errors"] = {};
  if (name.length < 2 || name.length > 60) errors.name = "Please enter your name (2–60 characters).";
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) errors.rating = "Please choose a star rating.";
  if (message.length < 10 || message.length > 1000) errors.message = "Your review should be 10–1000 characters.";

  const file = image instanceof File && image.size > 0 ? image : null;
  if (file) {
    if (!IMAGE_TYPES[file.type]) errors.image = "Photo must be JPG, PNG, WEBP or GIF.";
    else if (file.size > MAX_IMAGE_BYTES) errors.image = "Photo must be 5 MB or smaller.";
  }

  if (Object.keys(errors).length > 0) {
    return { ok: false, message: "Please fix the highlighted fields.", errors };
  }

  const env = await getEnv();
  const id = crypto.randomUUID();
  let imageKey: string | null = null;

  if (file) {
    imageKey = `reviews/${id}.${IMAGE_TYPES[file.type]}`;
    await env.IMAGES_BUCKET.put(imageKey, await file.arrayBuffer(), {
      httpMetadata: { contentType: file.type, cacheControl: "public, max-age=31536000, immutable" },
    });
  }

  try {
    await env.DB.prepare(
      "INSERT INTO reviews (id, name, rating, message, image_key) VALUES (?, ?, ?, ?, ?)",
    )
      .bind(id, name, rating, message, imageKey)
      .run();
  } catch (err) {
    if (imageKey) await env.IMAGES_BUCKET.delete(imageKey);
    console.error("Failed to save review", err);
    return { ok: false, message: "Something went wrong saving your review. Please try again." };
  }

  refresh();
  return { ok: true, message: "Thank you! Your review is now live." };
}
