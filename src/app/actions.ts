"use server";

import { getEnv, getLink } from "@/lib/reviews";

export type SubmitState = {
  ok: boolean;
  message: string;
  errors?: Partial<Record<"name" | "rating" | "message" | "image", string>>;
};

// The browser converts HEIC and shrinks big photos first (src/lib/prepare-photo.ts),
// so most uploads are small JPEGs. Anything it couldn't convert arrives as-is.
const MAX_IMAGE_BYTES = 15 * 1024 * 1024;
const EXT_BY_TYPE: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/avif": "avif",
  "image/heic": "heic",
  "image/heif": "heif",
  "image/bmp": "bmp",
  "image/tiff": "tiff",
  "image/jxl": "jxl",
};
const TYPE_BY_EXT: Record<string, string> = Object.fromEntries(
  Object.entries(EXT_BY_TYPE).map(([type, ext]) => [ext, type]),
);
TYPE_BY_EXT.jpeg = "image/jpeg";
TYPE_BY_EXT.tif = "image/tiff";
TYPE_BY_EXT.dng = "image/x-adobe-dng";

/** Works out a safe extension and content type, or null if it isn't a photo. */
function photoInfo(file: File): { ext: string; type: string } | null {
  if (file.type === "image/svg+xml") return null; // can carry scripts
  const nameExt = /\.([a-z0-9]{2,5})$/i.exec(file.name)?.[1]?.toLowerCase();
  if (file.type.startsWith("image/")) {
    const ext = EXT_BY_TYPE[file.type] ?? (nameExt && TYPE_BY_EXT[nameExt] ? nameExt : "img");
    return { ext, type: file.type };
  }
  // Some systems send HEIC etc. without a content type.
  if (nameExt && TYPE_BY_EXT[nameExt]) return { ext: nameExt, type: TYPE_BY_EXT[nameExt] };
  return null;
}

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
  const photo = file ? photoInfo(file) : null;
  if (file) {
    if (!photo) errors.image = "Please choose a photo (JPG, PNG, HEIC, WEBP…).";
    else if (file.size > MAX_IMAGE_BYTES) errors.image = "This photo is too large. Please choose one under 15 MB.";
  }

  if (Object.keys(errors).length > 0) {
    return { ok: false, message: "Please check the fields above.", errors };
  }

  const env = await getEnv();
  const id = crypto.randomUUID();
  let imageKey: string | null = null;

  if (file && photo) {
    imageKey = `reviews/${id}.${photo.ext}`;
    await env.IMAGES_BUCKET.put(imageKey, await file.arrayBuffer(), {
      httpMetadata: { contentType: photo.type },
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
