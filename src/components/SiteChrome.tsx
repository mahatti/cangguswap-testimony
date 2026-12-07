import type { ReactNode } from "react";

const MAIN_SITE = "https://cangguswap.com";

export function AnnouncementBar({ children }: { children: ReactNode }) {
  return (
    <div className="flex h-10 items-center justify-center bg-accent px-4 text-center text-[13px] font-semibold text-white">
      {children}
    </div>
  );
}

export function SiteHeader({ dark = false, right }: { dark?: boolean; right?: ReactNode }) {
  return (
    <header className={dark ? "text-white" : "border-b border-line-light bg-white text-ink"}>
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
        <a href={MAIN_SITE} className="flex items-center gap-2">
          <span className="text-xl">🌴</span>
          <span className="text-[15px] font-semibold tracking-[-0.01em]">CangguSwap</span>
        </a>
        {right ?? (
          <a
            href={MAIN_SITE}
            className={`rounded-full px-4 py-2 text-[13px] font-semibold transition ${
              dark ? "bg-white/15 hover:bg-white/25" : "bg-ink text-white hover:bg-ink/85"
            }`}
          >
            Swap Now
          </a>
        )}
      </nav>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-line-light bg-surface">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-5 py-8 text-[13px] text-muted sm:flex-row sm:px-8">
        <span className="flex items-center gap-2">
          <span>🌴</span>
          <span className="font-semibold text-ink">CangguSwap</span>
          <span>· Crypto to cash in Bali</span>
        </span>
        <a href={MAIN_SITE} className="hover:text-ink">
          cangguswap.com
        </a>
      </div>
    </footer>
  );
}

/** Dark hero band standing in for the photo hero on cangguswap.com. */
export function Hero({ children }: { children: ReactNode }) {
  return (
    <section className="relative overflow-hidden bg-[#0d2633] text-white">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,#1f6f8b_0%,transparent_55%),radial-gradient(ellipse_at_bottom_left,#14532d_0%,transparent_50%)] opacity-80" />
      <div className="relative">
        <SiteHeader dark />
        <div className="mx-auto max-w-6xl px-5 pb-28 pt-10 sm:px-8 sm:pt-14">{children}</div>
      </div>
    </section>
  );
}
