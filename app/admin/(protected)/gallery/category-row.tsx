"use client";

import { useActionState } from "react";
import { saveGalleryCategory, deleteGalleryCategory } from "@/lib/actions/gallery";
import { DeleteButton } from "@/components/admin/delete-button";

export function CategoryRow({
  category,
  count,
}: {
  category: { id: string; name: string };
  count: number;
}) {
  const [state, formAction, pending] = useActionState(saveGalleryCategory, undefined);

  return (
    <div className="flex items-center gap-2 bg-card border border-line rounded-xl p-2.5">
      <form action={formAction} className="flex-1 flex items-center gap-2">
        <input type="hidden" name="id" value={category.id} />
        <input
          name="name"
          defaultValue={category.name}
          className="flex-1 min-w-0 p-2 rounded-lg border border-line bg-bg text-[13.5px]"
        />
        <span className="text-[11.5px] text-muted whitespace-nowrap">{count} item{count === 1 ? "" : "s"}</span>
        <button
          type="submit"
          disabled={pending}
          className="px-3 py-1.5 rounded-full bg-soft text-[12px] font-semibold whitespace-nowrap disabled:opacity-60"
        >
          {pending ? "Saving…" : "Rename"}
        </button>
      </form>
      <DeleteButton action={deleteGalleryCategory.bind(null, category.id)} label="Delete" />
      {state?.error && <p className="text-claret text-[11.5px]">{state.error}</p>}
    </div>
  );
}
