import { connection } from "next/server";
import { getStats, listReviews } from "@/lib/reviews";
import { Stars } from "./Stars";

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function initials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");
}

export async function ReviewSummary() {
  await connection();
  const { count, average } = await getStats();
  if (count === 0) return <p className="text-ink/60">No reviews yet — be the first!</p>;
  return (
    <div className="flex items-center gap-3">
      <span className="font-display text-4xl text-ocean">{average.toFixed(1)}</span>
      <div>
        <Stars rating={average} size="h-5 w-5" />
        <p className="text-sm text-ink/60">
          Based on {count} review{count === 1 ? "" : "s"}
        </p>
      </div>
    </div>
  );
}

export async function ReviewList() {
  await connection();
  const reviews = await listReviews();

  if (reviews.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-sand-300 p-10 text-center text-ink/60">
        Reviews will appear here.
      </div>
    );
  }

  return (
    <ul className="columns-1 gap-5 sm:columns-2">
      {reviews.map((r) => (
        <li
          key={r.id}
          className="mb-5 break-inside-avoid overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-sand-200"
        >
          {r.image_key && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={`/api/images/${r.image_key.replace(/^reviews\//, "")}`}
              alt={`Photo shared by ${r.name}`}
              loading="lazy"
              className="max-h-80 w-full object-cover"
            />
          )}
          <div className="p-5">
            <Stars rating={r.rating} />
            <p className="mt-3 whitespace-pre-line leading-relaxed text-ink/80">{r.message}</p>
            <div className="mt-4 flex items-center gap-3">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-sand-200 text-sm font-semibold text-ocean">
                {initials(r.name)}
              </span>
              <div className="text-sm">
                <p className="font-semibold text-ink">{r.name}</p>
                <p className="text-ink/50">{formatDate(r.created_at)}</p>
              </div>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}

export function ReviewListSkeleton() {
  return (
    <div className="grid gap-5 sm:grid-cols-2">
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="h-44 animate-pulse rounded-2xl bg-sand-200/60" />
      ))}
    </div>
  );
}
