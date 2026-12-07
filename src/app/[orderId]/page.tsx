import { notFound } from "next/navigation";
import { getLink } from "@/lib/reviews";
import { AnnouncementBar, Hero, SiteFooter } from "@/components/SiteChrome";
import { ReviewForm } from "@/components/ReviewForm";

export const metadata = { title: "Review your swap | CangguSwap" };

export default async function OrderReviewPage(props: PageProps<"/[orderId]">) {
  const { orderId } = await props.params;
  const link = await getLink(decodeURIComponent(orderId));
  if (!link) notFound();

  return (
    <>
      <AnnouncementBar>Thank you for swapping with CangguSwap</AnnouncementBar>
      <Hero>
        <p className="text-[13px] font-semibold uppercase tracking-wider text-white/70">
          Order #{link.order_id}
        </p>
        <h1 className="mt-3 max-w-2xl text-4xl font-bold leading-[1.05] tracking-tight sm:text-6xl">
          How was your swap?
        </h1>
        <p className="mt-4 max-w-xl text-lg text-white/80">
          Rate your experience, tell us a bit about it, and add a photo if you like. It takes a minute.
        </p>
      </Hero>

      <main className="relative z-10 -mt-20 px-5 pb-16 sm:px-8">
        <div className="mx-auto max-w-xl rounded-3xl border border-line bg-white p-5 shadow-[0_24px_70px_-30px_rgba(17,24,39,0.35)] sm:p-7">
          {link.submitted_at ? (
            <Submitted />
          ) : (
            <ReviewForm orderId={link.order_id} />
          )}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}

function Submitted() {
  return (
    <div className="py-8 text-center">
      <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-accent/15 text-2xl text-accent-hover">✓</div>
      <h2 className="mt-4 text-xl font-bold">Review received</h2>
      <p className="mt-1 text-muted">We already have your review for this order. Thank you!</p>
      <a
        href="https://cangguswap.com"
        className="mt-6 inline-block rounded-xl bg-accent px-6 py-3 font-semibold text-white hover:bg-accent-hover"
      >
        Back to CangguSwap
      </a>
    </div>
  );
}
