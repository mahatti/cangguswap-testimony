import { Suspense } from "react";
import { ReviewForm } from "@/components/ReviewForm";
import { ReviewList, ReviewListSkeleton, ReviewSummary } from "@/components/ReviewList";

export default function Home() {
  return (
    <main className="flex-1">
      <header className="relative overflow-hidden bg-ocean text-white">
        <div className="absolute inset-x-0 bottom-0 h-24 bg-[radial-gradient(ellipse_at_bottom,rgba(242,165,65,0.35),transparent_70%)]" />
        <div className="relative mx-auto max-w-6xl px-6 pb-16 pt-14">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-sunset">CangguSwap</p>
          <h1 className="mt-3 max-w-2xl font-display text-4xl leading-tight sm:text-5xl">
            What our customers say
          </h1>
          <p className="mt-4 max-w-xl text-white/80">
            Real stories from people who used CangguSwap. Had an experience with us? Leave a star
            rating, a few words and a photo.
          </p>
        </div>
      </header>

      <div className="mx-auto grid max-w-6xl gap-10 px-6 py-12 lg:grid-cols-[minmax(0,420px)_1fr]">
        <section aria-labelledby="write" className="lg:sticky lg:top-8 lg:self-start">
          <div className="rounded-3xl bg-white p-6 shadow-md ring-1 ring-sand-200 sm:p-8">
            <h2 id="write" className="font-display text-2xl text-ocean">
              Write a review
            </h2>
            <p className="mb-6 mt-1 text-sm text-ink/60">It only takes a minute.</p>
            <ReviewForm />
          </div>
        </section>

        <section aria-labelledby="reviews">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <h2 id="reviews" className="font-display text-2xl text-ocean">
              Testimonials
            </h2>
            <Suspense fallback={<div className="h-12 w-48 animate-pulse rounded-lg bg-sand-200/60" />}>
              <ReviewSummary />
            </Suspense>
          </div>
          <Suspense fallback={<ReviewListSkeleton />}>
            <ReviewList />
          </Suspense>
        </section>
      </div>

      <footer className="border-t border-sand-200 py-8 text-center text-sm text-ink/50">
        CangguSwap · Canggu, Bali
      </footer>
    </main>
  );
}
