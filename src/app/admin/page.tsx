import { headers } from "next/headers";
import { requireAdmin } from "@/lib/auth";
import { listLinks } from "@/lib/reviews";
import { SiteHeader } from "@/components/SiteChrome";
import { Stars } from "@/components/Stars";
import { deleteLink, logout } from "./actions";
import { CopyButton, CreateLinkForm } from "./AdminForms";

export const metadata = { title: "Testimony links | CangguSwap admin" };

function formatDate(iso: string) {
  return new Date(iso).toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Makassar",
  });
}

function ReviewPhoto({ imageKey, name }: { imageKey: string; name: string }) {
  const file = imageKey.replace(/^reviews\//, "");
  const url = `/api/images/${file}`;
  const ext = file.split(".").pop()!.toUpperCase();

  if (!/\.(jpg|png|webp|gif|avif)$/.test(file)) {
    return (
      <a
        href={url}
        className="grid h-24 w-24 shrink-0 place-items-center rounded-xl border border-line bg-white text-center text-xs font-semibold text-muted hover:border-accent"
      >
        <span>
          <span className="block text-2xl">🖼️</span>
          {ext} · Download
        </span>
      </a>
    );
  }
  return (
    <a href={url} target="_blank" className="shrink-0">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={url} alt={`Photo from ${name}`} className="h-24 w-24 rounded-xl object-cover" />
    </a>
  );
}

export default async function AdminPage() {
  await requireAdmin();

  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  const baseUrl = `${proto}://${host}`;

  const links = await listLinks();
  const submitted = links.filter((l) => l.submitted_at).length;
  const ratings = links.filter((l) => l.rating).map((l) => l.rating!);
  const average = ratings.length ? ratings.reduce((a, b) => a + b, 0) / ratings.length : 0;

  return (
    <>
      <SiteHeader
        right={
          <form action={logout}>
            <button className="rounded-full bg-field px-4 py-2 text-[13px] font-semibold hover:bg-field-hover">
              Sign out
            </button>
          </form>
        }
      />
      <main className="flex-1 bg-surface">
        <div className="mx-auto max-w-6xl px-5 py-10 sm:px-8">
          <h1 className="text-3xl font-bold tracking-tight">Testimony links</h1>
          <p className="mt-1 text-muted">
            Create a link for an order and send it to the customer. Each link accepts one review.
          </p>

          <div className="mt-8 grid gap-6 lg:grid-cols-[380px_1fr]">
            <section className="h-fit rounded-3xl border border-line bg-white p-6 shadow-sm">
              <h2 className="font-semibold">New link</h2>
              <CreateLinkForm baseUrl={baseUrl} />
            </section>

            <section>
              <div className="mb-4 grid grid-cols-3 gap-3">
                {[
                  ["Links", links.length],
                  ["Reviews", submitted],
                  ["Average", ratings.length ? `${average.toFixed(1)} ★` : "–"],
                ].map(([label, value]) => (
                  <div key={label} className="rounded-2xl border border-line bg-white px-4 py-3">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-muted">{label}</div>
                    <div className="mt-1 text-2xl font-bold">{value}</div>
                  </div>
                ))}
              </div>

              {links.length === 0 ? (
                <div className="rounded-3xl border border-dashed border-line bg-white p-10 text-center text-muted">
                  No links yet. Create one for an order to get started.
                </div>
              ) : (
                <ul className="space-y-3">
                  {links.map((l) => {
                    const url = `${baseUrl}/${encodeURIComponent(l.order_id)}`;
                    return (
                      <li key={l.order_id} className="rounded-2xl border border-line bg-white p-5">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-semibold">#{l.order_id}</span>
                              {l.submitted_at ? (
                                <span className="rounded-full bg-accent/15 px-2.5 py-0.5 text-xs font-semibold text-accent-hover">
                                  Reviewed
                                </span>
                              ) : (
                                <span
                                  className="rounded-full bg-field px-2.5 py-0.5 text-xs font-semibold text-muted"
                                  title="The customer hasn't submitted a review with this link yet"
                                >
                                  Awaiting review
                                </span>
                              )}
                            </div>
                            <div className="mt-0.5 text-sm text-muted">
                              {l.customer_name ? `${l.customer_name} · ` : ""}Created {formatDate(l.created_at)}
                            </div>
                            <div className="mt-2 truncate text-sm text-faint">{url}</div>
                          </div>
                          <div className="flex items-center gap-2">
                            <CopyButton text={url} />
                            <form action={deleteLink}>
                              <input type="hidden" name="orderId" value={l.order_id} />
                              <button
                                className="rounded-xl px-3 py-2 text-sm font-semibold text-muted hover:bg-red-50 hover:text-red-600"
                                aria-label={`Delete link for order ${l.order_id}`}
                              >
                                Delete
                              </button>
                            </form>
                          </div>
                        </div>

                        {l.review_id && (
                          <div className="mt-4 flex gap-4 rounded-2xl bg-surface p-4">
                            {l.image_key && <ReviewPhoto imageKey={l.image_key} name={l.name ?? ""} />}
                            <div className="min-w-0">
                              <Stars rating={l.rating ?? 0} />
                              <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed">{l.message}</p>
                              <p className="mt-2 text-xs text-muted">
                                {l.name} · {formatDate(l.submitted_at!)}
                              </p>
                            </div>
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          </div>
        </div>
      </main>
    </>
  );
}
