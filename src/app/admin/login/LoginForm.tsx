"use client";

import { useActionState } from "react";
import { login, type FormState } from "../actions";

export function LoginForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(login, {
    ok: false,
    message: "",
  });
  return (
    <form action={action} className="mt-6 space-y-4">
      <div className="rounded-2xl bg-field px-4 py-3 focus-within:ring-2 focus-within:ring-accent/40">
        <label htmlFor="password" className="block text-[11px] font-semibold uppercase tracking-wider text-muted">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          autoComplete="current-password"
          autoFocus
          className="mt-1 w-full bg-transparent text-base font-medium outline-none"
        />
      </div>
      {state.message && <p className="text-sm text-red-600">{state.message}</p>}
      <button
        disabled={pending}
        className="w-full rounded-xl bg-accent py-3.5 font-semibold text-white transition hover:bg-accent-hover disabled:opacity-60"
      >
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
