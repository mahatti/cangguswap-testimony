"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin, signIn, signOut } from "@/lib/auth";
import { getEnv, isValidOrderId } from "@/lib/reviews";

export type FormState = { ok: boolean; message: string; orderId?: string };

export async function login(_prev: FormState, formData: FormData): Promise<FormState> {
  const password = String(formData.get("password") ?? "");
  if (!(await signIn(password))) return { ok: false, message: "Wrong password." };
  redirect("/admin");
}

export async function logout() {
  await signOut();
  redirect("/admin/login");
}

export async function createLink(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();

  const orderId = String(formData.get("orderId") ?? "").trim();
  const customerName = String(formData.get("customerName") ?? "").trim().slice(0, 80) || null;

  if (!isValidOrderId(orderId)) {
    return {
      ok: false,
      message: "Order ID must be 3–64 characters: letters, numbers, dash (-) or underscore (_).",
    };
  }

  const env = await getEnv();
  try {
    await env.DB.prepare("INSERT INTO testimony_links (order_id, customer_name) VALUES (?, ?)")
      .bind(orderId, customerName)
      .run();
  } catch (err) {
    if (String(err).includes("UNIQUE")) {
      return { ok: false, message: `A link for order "${orderId}" already exists.` };
    }
    throw err;
  }

  revalidatePath("/admin");
  return { ok: true, message: "Link created.", orderId };
}

export async function deleteLink(formData: FormData) {
  await requireAdmin();
  const orderId = String(formData.get("orderId") ?? "");
  const env = await getEnv();

  const review = await env.DB.prepare("SELECT image_key FROM reviews WHERE order_id = ?")
    .bind(orderId)
    .first<{ image_key: string | null }>();

  await env.DB.batch([
    env.DB.prepare("DELETE FROM reviews WHERE order_id = ?").bind(orderId),
    env.DB.prepare("DELETE FROM testimony_links WHERE order_id = ?").bind(orderId),
  ]);
  if (review?.image_key) await env.IMAGES_BUCKET.delete(review.image_key);

  revalidatePath("/admin");
}
