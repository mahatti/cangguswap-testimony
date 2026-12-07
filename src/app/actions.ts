"use server";

import { getEnv, getLink } from "@/lib/reviews";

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
  const orderId = String(formData.get("orderId") ?? "");
  const link = await getLink(orderId);
  if (!link) return { ok: false, message: "This review link is not valid." };
  if (link.submitted_at) {
    return { ok: false, message: "A review was already submitted for this order. Thank you!" };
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
    return { ok: false, message: "Please check the fields above.", errors };
  }

  const env = await getEnv();
  const id = crypto.randomUUID();
  let imageKey: string | null = null;

  if (file) {
    imageKey = `reviews/${id}.${IMAGE_TYPES[file.type]}`;
    await env.IMAGES_BUCKET.put(imageKey, await file.arrayBuffer(), {
      httpMetadata: { contentType: file.type },
    });
  }

  try {
    // The unique index on reviews.order_id stops a second review for the same order,
    // even if two submissions race.
    await env.DB.batch([
      env.DB.prepare(
        "INSERT INTO reviews (id, order_id, name, rating, message, image_key) VALUES (?, ?, ?, ?, ?, ?)",
      ).bind(id, link.order_id, name, rating, message, imageKey),
      env.DB.prepare(
        "UPDATE testimony_links SET submitted_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE order_id = ?",
      ).bind(link.order_id),
    ]);
  } catch (err) {
    if (imageKey) await env.IMAGES_BUCKET.delete(imageKey);
    const duplicate = String(err).includes("UNIQUE");
    if (!duplicate) console.error("Failed to save review", err);
    return {
      ok: false,
      message: duplicate
        ? "A review was already submitted for this order. Thank you!"
        : "Something went wrong saving your review. Please try again.",
    };
  }

  return { ok: true, message: "Thank you for your review!" };
}
