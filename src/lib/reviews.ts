import "server-only";
import { getCloudflareContext } from "@opennextjs/cloudflare";

export type Review = {
  id: string;
  name: string;
  rating: number;
  message: string;
  image_key: string | null;
  created_at: string;
};

export async function getEnv() {
  const { env } = await getCloudflareContext({ async: true });
  return env;
}

export async function listReviews(limit = 60): Promise<Review[]> {
  const env = await getEnv();
  const { results } = await env.DB.prepare(
    "SELECT id, name, rating, message, image_key, created_at FROM reviews ORDER BY created_at DESC LIMIT ?",
  )
    .bind(limit)
    .all<Review>();
  return results;
}

export async function getStats() {
  const env = await getEnv();
  const row = await env.DB.prepare(
    "SELECT COUNT(*) AS count, COALESCE(AVG(rating), 0) AS average FROM reviews",
  ).first<{ count: number; average: number }>();
  return { count: row?.count ?? 0, average: row?.average ?? 0 };
}
