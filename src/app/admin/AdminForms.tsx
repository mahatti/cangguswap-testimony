"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { createLink, type FormState } from "./actions";

export function CopyButton({ text, label = "Copy link" }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      }}
      className="rounded-xl bg-field px-3 py-2 text-sm font-semibold transition hover:bg-field-hover"
    >
      {copied ? "Copied ✓" : label}
    </button>
  );
}

export function CreateLinkForm({ baseUrl }: { baseUrl: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(createLink, {
    ok: false,
    message: "",
  });
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.ok) formRef.current?.reset();
  }, [state]);

  const fieldBox = "rounded-2xl bg-field px-4 py-3 focus-within:ring-2 focus-within:ring-accent/40";
  const label = "block text-[11px] font-semibold uppercase tracking-wider text-muted";
  const input = "mt-1 w-full bg-transparent font-medium outline-none placeholder:text-faint";
  const newUrl = state.ok && state.orderId ? `${baseUrl}/${encodeURIComponent(state.orderId)}` : null;

  return (
    <form ref={formRef} action={action} className="mt-4 space-y-3">
      <div className={fieldBox}>
        <label htmlFor="orderId" className={label}>Order ID</label>
        <input
          id="orderId"
          name="orderId"
          required
          maxLength={64}
          pattern="[A-Za-z0-9][A-Za-z0-9_\-]{2,63}"
          placeholder="e.g. CS-20261207-001"
          className={input}
        />
      </div>
      <div className={fieldBox}>
        <label htmlFor="customerName" className={label}>
          Customer <span className="normal-case tracking-normal text-faint">(optional, only you see it)</span>
        </label>
        <input id="customerName" name="customerName" maxLength={80} placeholder="e.g. John, Berawa villa" className={input} />
      </div>
      <button
        disabled={pending}
        className="w-full rounded-xl bg-accent py-3.5 font-semibold text-white transition hover:bg-accent-hover disabled:opacity-60"
      >
        {pending ? "Creating…" : "Create link"}
      </button>

      {state.message && !state.ok && <p className="text-sm text-red-600">{state.message}</p>}
      {newUrl && (
        <div className="rounded-2xl border border-accent/30 bg-accent/10 p-4">
          <p className="text-sm font-semibold text-accent-hover">Link ready to share</p>
          <p className="mt-1 break-all text-sm">{newUrl}</p>
          <div className="mt-3 flex gap-2">
            <CopyButton text={newUrl} />
            <a
              href={`https://wa.me/?text=${encodeURIComponent(
                `Thanks for swapping with CangguSwap! We'd love to hear how it went: ${newUrl}`,
              )}`}
              target="_blank"
              rel="noreferrer"
              className="rounded-xl bg-field px-3 py-2 text-sm font-semibold transition hover:bg-field-hover"
            >
              Share on WhatsApp
            </a>
          </div>
        </div>
      )}
    </form>
  );
}
