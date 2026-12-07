"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { submitReview, type SubmitState } from "@/app/actions";
import { StarIcon } from "./Stars";

const initialState: SubmitState = { ok: false, message: "" };
const LABELS = ["", "Poor", "Fair", "Good", "Great", "Excellent"];
const MAX_CHARS = 1000;
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

export function ReviewForm() {
  const [state, formAction, pending] = useActionState(submitReview, initialState);
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [chars, setChars] = useState(0);
  const [preview, setPreview] = useState<string | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [handledState, setHandledState] = useState(state);

  // Reset the form once after each successful submission.
  if (state !== handledState) {
    setHandledState(state);
    if (state.ok) {
      setRating(0);
      setChars(0);
      setPreview(null);
      setFileError(null);
    }
  }

  useEffect(() => {
    if (state.ok) {
      formRef.current?.reset();
      if (fileRef.current) fileRef.current.value = "";
    }
  }, [state]);

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  function clearImage() {
    setPreview(null);
    setFileError(null);
    if (fileRef.current) fileRef.current.value = "";
  }

  function onFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    setFileError(null);
    if (!file) {
      setPreview(null);
      return;
    }
    if (!file.type.startsWith("image/")) {
      setFileError("Please choose an image file.");
      e.target.value = "";
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setFileError("Photo must be 5 MB or smaller.");
      e.target.value = "";
      return;
    }
    setPreview(URL.createObjectURL(file));
  }

  const shown = hover || rating;
  const errors = state.ok ? {} : (state.errors ?? {});
  const inputClass =
    "w-full rounded-xl border border-sand-300 bg-white px-4 py-3 text-ink outline-none transition focus:border-ocean focus:ring-2 focus:ring-ocean/20";

  return (
    <form ref={formRef} action={formAction} className="space-y-6" noValidate>
      {/* Star rating */}
      <fieldset>
        <legend className="mb-2 text-sm font-semibold text-ocean">Your rating</legend>
        <div className="flex items-center gap-3">
          <div className="flex gap-1" onMouseLeave={() => setHover(0)}>
            {[1, 2, 3, 4, 5].map((n) => (
              <label
                key={n}
                className="cursor-pointer rounded-md p-0.5 text-sunset transition-transform hover:scale-110 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-ocean"
                onMouseEnter={() => setHover(n)}
              >
                <input
                  type="radio"
                  name="rating"
                  value={n}
                  checked={rating === n}
                  onChange={() => setRating(n)}
                  className="sr-only"
                />
                <StarIcon filled={n <= shown} className="h-9 w-9" />
                <span className="sr-only">
                  {n} star{n > 1 ? "s" : ""}
                </span>
              </label>
            ))}
          </div>
          <span className="text-sm text-ink/60" aria-live="polite">
            {LABELS[shown]}
          </span>
        </div>
        {errors.rating && <p className="mt-1 text-sm text-red-600">{errors.rating}</p>}
      </fieldset>

      {/* Name */}
      <div>
        <label htmlFor="name" className="mb-2 block text-sm font-semibold text-ocean">
          Your name
        </label>
        <input
          id="name"
          name="name"
          type="text"
          maxLength={60}
          autoComplete="name"
          placeholder="e.g. Putu from Berawa"
          className={inputClass}
        />
        {errors.name && <p className="mt-1 text-sm text-red-600">{errors.name}</p>}
      </div>

      {/* Review text */}
      <div>
        <label htmlFor="message" className="mb-2 block text-sm font-semibold text-ocean">
          Your review
        </label>
        <textarea
          id="message"
          name="message"
          rows={5}
          maxLength={MAX_CHARS}
          onChange={(e) => setChars(e.target.value.length)}
          placeholder="Tell others about your experience with CangguSwap…"
          className={`${inputClass} resize-y`}
        />
        <div className="mt-1 flex justify-between text-sm">
          <span className="text-red-600">{errors.message}</span>
          <span className="text-ink/50">
            {chars}/{MAX_CHARS}
          </span>
        </div>
      </div>

      {/* Image upload */}
      <div>
        <span className="mb-2 block text-sm font-semibold text-ocean">
          Add a photo <span className="font-normal text-ink/50">(optional)</span>
        </span>
        {preview ? (
          <div className="relative w-fit">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={preview}
              alt="Selected photo preview"
              className="h-40 w-auto rounded-xl object-cover shadow-sm"
            />
            <button
              type="button"
              onClick={clearImage}
              className="absolute -right-2 -top-2 grid h-7 w-7 place-items-center rounded-full bg-ink text-sm text-white shadow hover:bg-ocean"
              aria-label="Remove photo"
            >
              ✕
            </button>
          </div>
        ) : (
          <label
            htmlFor="image"
            className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-sand-300 bg-white/60 px-4 py-8 text-center transition hover:border-ocean hover:bg-white"
          >
            <svg
              viewBox="0 0 24 24"
              className="h-8 w-8 text-ocean/70"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              aria-hidden="true"
            >
              <path
                d="M4 16l4.6-4.6a2 2 0 012.8 0L16 16m-2-2l1.6-1.6a2 2 0 012.8 0L20 14M14 8h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span className="text-sm text-ink/70">
              <span className="font-semibold text-ocean">Click to upload</span> a photo
            </span>
            <span className="text-xs text-ink/50">JPG, PNG, WEBP or GIF · up to 5 MB</span>
          </label>
        )}
        <input
          ref={fileRef}
          id="image"
          name="image"
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          onChange={onFileChange}
          className="sr-only"
        />
        {(fileError || errors.image) && (
          <p className="mt-1 text-sm text-red-600">{fileError || errors.image}</p>
        )}
      </div>

      {/* Honeypot: hidden from people, bots tend to fill it */}
      <div aria-hidden="true" className="hidden">
        <label>
          Website <input name="website" type="text" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-xl bg-ocean px-6 py-3.5 font-semibold text-white shadow-md transition hover:bg-ocean-700 disabled:cursor-wait disabled:opacity-70"
      >
        {pending ? "Sending…" : "Submit review"}
      </button>

      {state.message && (
        <p
          role="status"
          className={`rounded-xl px-4 py-3 text-sm ${
            state.ok ? "bg-emerald-50 text-emerald-800" : "bg-red-50 text-red-700"
          }`}
        >
          {state.message}
        </p>
      )}
    </form>
  );
}
