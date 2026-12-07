import { isAdmin } from "@/lib/auth";
import { getEnv } from "@/lib/reviews";

const WEB_EXT = /\.(jpg|png|webp|gif|avif)$/;

// Serves uploaded review photos from R2 to the admin only.
// Keys look like "reviews/<uuid>.<ext>"; the URL carries only the file part.
export async function GET(_req: Request, ctx: RouteContext<"/api/images/[key]">) {
  if (!(await isAdmin())) return new Response("Unauthorized", { status: 401 });

  const { key } = await ctx.params;
  if (!/^[0-9a-f-]{36}\.[a-z0-9]{2,5}$/.test(key)) {
    return new Response("Not found", { status: 404 });
  }

  const env = await getEnv();
  const object = await env.IMAGES_BUCKET.get(`reviews/${key}`);
  if (!object) return new Response("Not found", { status: 404 });

  const headers = new Headers();
  object.writeHttpMetadata(headers);
  headers.set("etag", object.httpEtag);
  headers.set("cache-control", "private, max-age=3600");
  headers.set("x-content-type-options", "nosniff");
  // Formats browsers can't show (HEIC, TIFF, RAW…) download instead of opening.
  if (!WEB_EXT.test(key)) headers.set("content-disposition", `attachment; filename="review-${key}"`);
  return new Response(object.body, { headers });
}
