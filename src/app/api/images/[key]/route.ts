import { getEnv } from "@/lib/reviews";

// Serves uploaded review photos from R2. Keys look like "reviews/<uuid>.<ext>",
// and the client passes only the file part.
export async function GET(_req: Request, ctx: RouteContext<"/api/images/[key]">) {
  const { key } = await ctx.params;
  if (!/^[0-9a-f-]{36}\.(jpg|png|webp|gif)$/.test(key)) {
    return new Response("Not found", { status: 404 });
  }

  const env = await getEnv();
  const object = await env.IMAGES_BUCKET.get(`reviews/${key}`);
  if (!object) return new Response("Not found", { status: 404 });

  const headers = new Headers();
  object.writeHttpMetadata(headers);
  headers.set("etag", object.httpEtag);
  headers.set("cache-control", "public, max-age=31536000, immutable");
  headers.set("x-content-type-options", "nosniff");
  return new Response(object.body, { headers });
}
