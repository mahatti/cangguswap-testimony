"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { submitReview, type SubmitState } from "@/app/actions";
import { isPhotoFile, MAX_UPLOAD_BYTES, preparePhoto } from "@/lib/prepare-photo";
import { StarIcon } from "./Stars";

const initialState: SubmitState = { ok: false, message: "" };
const LABELS = ["Tap a star", "Poor", "Fair", "Good", "Great", "Excellent"];
const MAX_CHARS = 1000;

const box = "rounded-2xl bg-field px-4 py-3 transition focus-within:ring-2 focus-within:ring-accent/40";
const label = "block text-[11px] font-semibold uppercase tracking-wider text-muted";

export function ReviewForm({ orderId }: { orderId: string }) {
  const [state, formAction, pending] = useActionState(submitReview, initialState);
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [chars, setChars] = useState(0);
  const [preview, setPreview] = useState<string | null>(null);
  const [photo, setPhoto] = useState<File | null>(null);
  const [preparing, setPreparing] = useState(false);
  const [fileError, setFileError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const pickId = useRef(0);

  // Send the prepared photo (converted/resized) instead of the raw file input.
  function submit(formData: FormData) {
    if (photo) formData.set("image", photo);
    else formData.delete("image");
    formAction(formData);
  }

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  if (state.ok) {
    return (
      <div className="py-8 text-center">
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-accent/15 text-2xl text-accent-hover">✓</div>
        <h2 className="mt-4 text-xl font-bold">Thank you!</h2>
        <p className="mt-1 text-muted">Your review helps other people swap with confidence.</p>
        <a
          href="https://cangguswap.com"
          className="mt-6 inline-block rounded-xl bg-accent px-6 py-3 font-semibold text-white hover:bg-accent-hover"
        >
          Back to CangguSwap
        </a>
      </div>
    );
  }

  function clearImage() {
    pickId.current++;
    setPreview(null);
    setPhoto(null);
    setPreparing(false);
    setFileError(null);
    if (fileRef.current) fileRef.current.value = "";
  }

  async function onFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    clearImage();
    if (!file) return;
    if (!isPhotoFile(file)) {
      setFileError("Please choose a photo (JPG, PNG, HEIC, WEBP…).");
      return;
    }

    const id = pickId.current;
    setPreparing(true);
    const prepared = await preparePhoto(file);
    if (id !== pickId.current) return; // another photo was picked meanwhile
    setPreparing(false);

    if (prepared.file.size > MAX_UPLOAD_BYTES) {
      setFileError("This photo is too large. Please choose one under 15 MB.");
      if (fileRef.current) fileRef.current.value = "";
      return;
    }
    setPhoto(prepared.file);
    setPreview(prepared.previewUrl);
  }

  const shown = hover || rating;
  const errors = state.errors ?? {};

  return (
    <form action={submit} className="space-y-3" noValidate>
      <input type="hidden" name="orderId" value={orderId} />

      {/* Star rating */}
      <fieldset className={box}>
        <legend className={`${label} float-left w-full`}>Your rating</legend>
        <div className="clear-both flex flex-wrap items-center gap-x-4 gap-y-1 pt-2">
          <div className="flex gap-1" onMouseLeave={() => setHover(0)}>
            {[1, 2, 3, 4, 5].map((n) => (
              <label
                key={n}
                className="cursor-pointer rounded-lg p-0.5 text-star transition-transform hover:scale-110 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-accent"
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
                <StarIcon filled={n <= shown} className={`h-9 w-9 ${n <= shown ? "" : "text-faint"}`} />
                <span className="sr-only">
                  {n} star{n > 1 ? "s" : ""}
                </span>
              </label>
            ))}
          </div>
          <span className="text-sm font-medium text-muted" aria-live="polite">
            {LABELS[shown]}
          </span>
        </div>
      </fieldset>
      {errors.rating && <p className="px-1 text-sm text-red-600">{errors.rating}</p>}

      {/* Name */}
      <div className={box}>
        <label htmlFor="name" className={label}>Your name</label>
        <input
          id="name"
          name="name"
          type="text"
          maxLength={60}
          autoComplete="name"
          placeholder="e.g. Sarah M."
          className="mt-1 w-full bg-transparent text-base font-medium outline-none placeholder:text-faint"
        />
      </div>
      {errors.name && <p className="px-1 text-sm text-red-600">{errors.name}</p>}

      {/* Review text */}
      <div className={box}>
        <div className="flex items-center justify-between">
          <label htmlFor="message" className={label}>Your review</label>
          <span className="text-[11px] text-faint">
            {chars}/{MAX_CHARS}
          </span>
        </div>
        <textarea
          id="message"
          name="message"
          rows={5}
          maxLength={MAX_CHARS}
          onChange={(e) => setChars(e.target.value.length)}
          placeholder="e.g. The courier came to my villa within an hour and waited while I counted the cash. Better rate than the money changers in town."
          className="mt-1 w-full resize-y bg-transparent text-base outline-none placeholder:text-faint"
        />
      </div>
      {errors.message && <p className="px-1 text-sm text-red-600">{errors.message}</p>}

      {/* Photo upload */}
      <div className={box}>
        <span className={label}>
          Photo <span className="normal-case tracking-normal text-faint">(optional)</span>
        </span>
        {preparing ? (
          <div className="mt-2 flex items-center gap-3 rounded-xl border border-line bg-white px-4 py-4 text-sm text-muted">
            <span className="h-5 w-5 animate-spin rounded-full border-2 border-accent border-t-transparent" />
            Preparing your photo…
          </div>
        ) : photo ? (
          <div className="relative mt-2 w-fit">
            {preview ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={preview} alt="Selected photo preview" className="h-36 w-auto rounded-xl object-cover" />
            ) : (
              <div className="flex items-center gap-3 rounded-xl border border-line bg-white py-3 pl-4 pr-10 text-sm">
                <span className="text-xl">🖼️</span>
                <span>
                  <span className="block max-w-56 truncate font-semibold">{photo.name}</span>
                  <span className="text-xs text-muted">Photo attached</span>
                </span>
              </div>
            )}
            <button
              type="button"
              onClick={clearImage}
              className="absolute -right-2 -top-2 grid h-7 w-7 place-items-center rounded-full bg-ink text-sm text-white shadow"
              aria-label="Remove photo"
            >
              ✕
            </button>
          </div>
        ) : (
          <label
            htmlFor="image"
            className="mt-2 flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-line bg-white px-4 py-4 transition hover:border-accent"
          >
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-accent/15 text-accent-hover">
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M12 16V4m0 0l-4 4m4-4l4 4M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
            <span className="text-sm">
              <span className="font-semibold">Upload a photo</span>
              <span className="block text-xs text-muted">JPG, PNG, HEIC, WEBP or any photo</span>
            </span>
          </label>
        )}
        <input
          ref={fileRef}
          id="image"
          name="image"
          type="file"
          accept="image/*,.heic,.heif"
          onChange={onFileChange}
          className="sr-only"
        />
      </div>
      {(fileError || errors.image) && <p className="px-1 text-sm text-red-600">{fileError || errors.image}</p>}

      <button
        type="submit"
        disabled={pending || preparing}
        className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-accent py-4 text-base font-semibold text-white transition hover:bg-accent-hover disabled:cursor-wait disabled:opacity-70"
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        {pending ? "Sending…" : "Submit review"}
      </button>

      {state.message && <p role="status" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{state.message}</p>}

      <p className="flex items-center justify-center gap-1.5 pt-1 text-xs text-faint">
        <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" strokeLinejoin="round" />
        </svg>
        Your review goes straight to the CangguSwap team
      </p>
    </form>
  );
}
