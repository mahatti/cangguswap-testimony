import { SiteFooter, SiteHeader } from "@/components/SiteChrome";

// Reviews are only reachable through a personal link (/<order-id>) that an admin shares.
export default function Home() {
  return (
    <>
      <SiteHeader />
      <main className="flex flex-1 items-center justify-center bg-surface px-5 py-20">
        <div className="max-w-md text-center">
          <div className="text-4xl">🌴</div>
          <h1 className="mt-4 text-2xl font-bold">CangguSwap reviews</h1>
          <p className="mt-2 text-muted">
            To leave a review, open the personal link we sent you after your swap.
          </p>
          <a
            href="https://cangguswap.com"
            className="mt-6 inline-block rounded-xl bg-accent px-6 py-3 font-semibold text-white hover:bg-accent-hover"
          >
            Go to CangguSwap
          </a>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
