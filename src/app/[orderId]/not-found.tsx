import { SiteFooter, SiteHeader } from "@/components/SiteChrome";

export default function LinkNotFound() {
  return (
    <>
      <SiteHeader />
      <main className="flex flex-1 items-center justify-center bg-surface px-5 py-20">
        <div className="max-w-md text-center">
          <div className="text-4xl">🌴</div>
          <h1 className="mt-4 text-2xl font-bold">This review link isn&apos;t valid</h1>
          <p className="mt-2 text-muted">
            Please check the link we sent you, or message us on WhatsApp and we&apos;ll send a new one.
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
