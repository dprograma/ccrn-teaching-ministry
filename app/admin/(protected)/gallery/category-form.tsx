"use client";

import { useActionState, useRef, useEffect } from "react";
import { saveGalleryCategory } from "@/lib/actions/gallery";

export function CategoryForm() {
  const [state, formAction, pending] = useActionState(saveGalleryCategory, undefined);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (!pending && !state?.error) formRef.current?.reset();
  }, [pending, state?.error]);

  return (
    <form ref={formRef} action={formAction} className="flex flex-wrap items-start gap-2.5">
      <input
        name="name"
        required
        placeholder="New category name (e.g. Youth Retreat 2026)"
        className="flex-1 min-w-[220px] p-2.5 rounded-xl border border-line bg-card text-[13.5px]"
      />
      <button
        type="submit"
        disabled={pending}
        className="px-4 py-2.5 rounded-full bg-navy text-white text-[13px] font-semibold disabled:opacity-60 whitespace-nowrap"
      >
        {pending ? "Adding…" : "+ Add category"}
      </button>
      {state?.error && <p className="text-claret text-[12.5px] w-full">{state.error}</p>}
    </form>
  );
}
