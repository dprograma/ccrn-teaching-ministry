"use client";

import { useActionState } from "react";
import { saveNewsItem } from "@/lib/actions/news-items";

export function NewsForm({
  item,
}: {
  item?: {
    id: string;
    kicker: string;
    metaText: string;
    title: string;
    body: string;
    highlight: boolean;
    published: boolean;
  };
}) {
  const [state, formAction, pending] = useActionState(saveNewsItem, undefined);

  return (
    <form action={formAction} className="space-y-5 max-w-xl">
      {item && <input type="hidden" name="id" value={item.id} />}

      <div className="grid sm:grid-cols-2 gap-5">
        <div>
          <label className="block text-[13px] font-semibold mb-1.5">
            Kicker <span className="text-muted font-normal">(e.g. Announcement, Coming up)</span>
          </label>
          <input
            name="kicker"
            required
            defaultValue={item?.kicker}
            className="w-full p-3 rounded-xl border border-line bg-card"
          />
        </div>
        <div>
          <label className="block text-[13px] font-semibold mb-1.5">
            Date / meta text <span className="text-muted font-normal">(e.g. This week)</span>
          </label>
          <input
            name="metaText"
            required
            defaultValue={item?.metaText}
            className="w-full p-3 rounded-xl border border-line bg-card"
          />
        </div>
      </div>

      <div>
        <label className="block text-[13px] font-semibold mb-1.5">Title</label>
        <input
          name="title"
          required
          defaultValue={item?.title}
          className="w-full p-3 rounded-xl border border-line bg-card"
        />
      </div>

      <div>
        <label className="block text-[13px] font-semibold mb-1.5">Body</label>
        <textarea
          name="body"
          required
          rows={4}
          defaultValue={item?.body}
          className="w-full p-3 rounded-xl border border-line bg-card"
        />
      </div>

      <label className="flex items-center gap-2.5">
        <input type="checkbox" name="highlight" defaultChecked={item?.highlight ?? false} />
        <span className="text-[13.5px] font-semibold">
          Highlight (claret-coloured kicker, like &ldquo;Coming up&rdquo;)
        </span>
      </label>

      <label className="flex items-center gap-2.5">
        <input type="checkbox" name="published" defaultChecked={item?.published ?? true} />
        <span className="text-[13.5px] font-semibold">Published (visible on the public page)</span>
      </label>

      {state?.error && <p className="text-claret text-sm">{state.error}</p>}

      <button
        type="submit"
        disabled={pending}
        className="px-5 py-3 rounded-full bg-navy text-white font-semibold text-[14.5px] disabled:opacity-60"
      >
        {pending ? "Saving…" : "Save"}
      </button>
    </form>
  );
}
