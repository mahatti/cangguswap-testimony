import "server-only";
import { getCloudflareContext } from "@opennextjs/cloudflare";

export type TestimonyLink = {
  order_id: string;
  customer_name: string | null;
  created_at: string;
  submitted_at: string | null;
};

export type LinkWithReview = TestimonyLink & {
  review_id: string | null;
  name: string | null;
  rating: number | null;
  message: string | null;
  image_key: string | null;
};

export async function getEnv() {
  const { env } = await getCloudflareContext({ async: true });
  return env;
}

// Letters, numbers, dash and underscore; 3–64 characters.
const ORDER_ID_RE = /^[A-Za-z0-9][A-Za-z0-9_-]{2,63}$/;
const RESERVED = new Set(["admin", "api", "_next", "favicon.ico", "robots.txt"]);

export function isValidOrderId(orderId: string) {
  return ORDER_ID_RE.test(orderId) && !RESERVED.has(orderId.toLowerCase());
}

export async function getLink(orderId: string): Promise<TestimonyLink | null> {
  if (!isValidOrderId(orderId)) return null;
  const env = await getEnv();
  return env.DB.prepare(
    "SELECT order_id, customer_name, created_at, submitted_at FROM testimony_links WHERE order_id = ?",
  )
    .bind(orderId)
    .first<TestimonyLink>();
}

export async function listLinks(): Promise<LinkWithReview[]> {
  const env = await getEnv();
  const { results } = await env.DB.prepare(
    `SELECT l.order_id, l.customer_name, l.created_at, l.submitted_at,
            r.id AS review_id, r.name, r.rating, r.message, r.image_key
       FROM testimony_links l
       LEFT JOIN reviews r ON r.order_id = l.order_id
      ORDER BY l.created_at DESC
      LIMIT 500`,
  ).all<LinkWithReview>();
  return results;
}
