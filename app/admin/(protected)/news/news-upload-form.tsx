"use client";

import { useActionState } from "react";
import { addNewsPhoto } from "@/lib/actions/news-photos";

export function NewsUploadForm() {
  const [state, formAction, pending] = useActionState(addNewsPhoto, undefined);

  return (
    <form action={formAction} className="border border-line rounded-xl p-4 mb-6 max-w-md space-y-3">
      <div>
        <label className="block text-[13px] font-semibold mb-1.5">Photo or video</label>
        <input
          type="file"
          name="photo"
          accept="image/*,video/*"
          required
          className="w-full text-sm"
        />
        <p className="text-[12px] text-muted mt-1">
          The type is detected automatically from what you choose.
        </p>
      </div>
      <div>
        <label className="block text-[13px] font-semibold mb-1.5">
          Caption <span className="text-muted font-normal">(optional)</span>
        </label>
        <input name="caption" className="w-full p-3 rounded-xl border border-line bg-card" />
      </div>
      {state?.error && <p className="text-claret text-sm">{state.error}</p>}
      <button
        type="submit"
        disabled={pending}
        className="px-4 py-2 rounded-full bg-navy text-white text-[13.5px] font-semibold disabled:opacity-60"
      >
        {pending ? "Uploading…" : "Upload"}
      </button>
    </form>
  );
}
