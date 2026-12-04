"use client";

import { useActionState, useRef } from "react";
import { moveGalleryMedia } from "@/lib/actions/gallery";

export function MoveCategorySelect({
  mediaId,
  categoryId,
  categories,
}: {
  mediaId: string;
  categoryId: string | null;
  categories: { id: string; name: string }[];
}) {
  const action = moveGalleryMedia.bind(null, mediaId);
  const [state, formAction, pending] = useActionState(action, undefined);
  const formRef = useRef<HTMLFormElement>(null);

  return (
    <form ref={formRef} action={formAction}>
      <select
        name="categoryId"
        defaultValue={categoryId ?? ""}
        disabled={pending}
        onChange={() => formRef.current?.requestSubmit()}
        className="w-full p-1.5 rounded-lg border border-line bg-card text-[11.5px] disabled:opacity-60"
      >
        <option value="">Uncategorized</option>
        {categories.map((c) => (
          <option key={c.id} value={c.id}>
            {c.name}
          </option>
        ))}
      </select>
      {state?.error && <p className="text-claret text-[11px] mt-0.5">{state.error}</p>}
    </form>
  );
}
