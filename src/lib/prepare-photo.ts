// Runs in the browser. Turns whatever photo the customer picks into something
// small and viewable before upload:
// - HEIC/HEIF (iPhone) is converted to JPEG
// - large photos are scaled down to MAX_DIMENSION and re-encoded as JPEG
// - if the browser can't read the format at all, the original file is sent as-is

export const MAX_UPLOAD_BYTES = 15 * 1024 * 1024;
const MAX_DIMENSION = 2400;
const KEEP_AS_IS_BYTES = 2 * 1024 * 1024;
const WEB_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif"]);
const PHOTO_EXT = /\.(jpe?g|png|webp|gif|avif|heic|heif|bmp|tiff?|jxl|dng)$/i;

export function isPhotoFile(file: File) {
  if (file.type === "image/svg+xml") return false;
  return file.type.startsWith("image/") || PHOTO_EXT.test(file.name);
}

function isHeic(file: File) {
  return /image\/hei[cf]/i.test(file.type) || /\.(heic|heif)$/i.test(file.name);
}

function baseName(name: string) {
  return name.replace(/\.[^.]+$/, "") || "photo";
}

async function toJpeg(source: Blob, name: string): Promise<File> {
  const bitmap = await createImageBitmap(source);
  const scale = Math.min(1, MAX_DIMENSION / Math.max(bitmap.width, bitmap.height));
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#fff"; // JPEG has no transparency
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.85));
  if (!blob) throw new Error("Could not encode photo");
  return new File([blob], `${baseName(name)}.jpg`, { type: "image/jpeg" });
}

async function needsResize(file: File) {
  if (file.size > KEEP_AS_IS_BYTES) return true;
  const bitmap = await createImageBitmap(file);
  const big = Math.max(bitmap.width, bitmap.height) > MAX_DIMENSION;
  bitmap.close();
  return big;
}

export type PreparedPhoto = {
  file: File;
  /** null when the browser can't show this format */
  previewUrl: string | null;
};

export async function preparePhoto(file: File): Promise<PreparedPhoto> {
  try {
    let source: Blob = file;
    if (isHeic(file)) {
      const { heicTo } = await import("heic-to/next");
      source = await heicTo({ blob: file, type: "image/jpeg", quality: 0.9 });
      const out = await toJpeg(source, file.name);
      return { file: out, previewUrl: URL.createObjectURL(out) };
    }

    // Small web-friendly photos (and GIFs, to keep animation) go up unchanged.
    const keep =
      WEB_TYPES.has(file.type) && (file.type === "image/gif" || !(await needsResize(file)));
    const out = keep ? file : await toJpeg(source, file.name);
    return { file: out, previewUrl: URL.createObjectURL(out) };
  } catch {
    // Format this browser can't decode (e.g. TIFF or RAW in Chrome): upload the original.
    return { file, previewUrl: null };
  }
}
