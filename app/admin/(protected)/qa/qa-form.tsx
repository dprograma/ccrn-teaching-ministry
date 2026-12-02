"use client";

import { useActionState } from "react";
import { saveQaEntry } from "@/lib/actions/qa-entries";

export function QaForm({
  entry,
}: {
  entry?: {
    id: string;
    category: string;
    question: string;
    answer: string;
    explanation: string;
    scripture: string;
    published: boolean;
  };
}) {
  const [state, formAction, pending] = useActionState(saveQaEntry, undefined);

  return (
    <form action={formAction} className="space-y-5 max-w-2xl">
      {entry && <input type="hidden" name="id" value={entry.id} />}

      <div>
        <label className="block text-[13px] font-semibold mb-1.5">
          Category{" "}
          <span className="text-muted font-normal">
            (matches an existing category to add to it, or type a new one to start a new group)
          </span>
        </label>
        <input
          name="category"
          required
          defaultValue={entry?.category}
          placeholder="e.g. Christ, the Centre of Scripture"
          className="w-full p-3 rounded-xl border border-line bg-card"
        />
      </div>

      <div>
        <label className="block text-[13px] font-semibold mb-1.5">Question</label>
        <textarea
          name="question"
          required
          rows={2}
          defaultValue={entry?.question}
          className="w-full p-3 rounded-xl border border-line bg-card"
        />
      </div>

      <div>
        <label className="block text-[13px] font-semibold mb-1.5">
          Answer <span className="text-muted font-normal">(the short, direct answer)</span>
        </label>
        <textarea
          name="answer"
          required
          rows={2}
          defaultValue={entry?.answer}
          className="w-full p-3 rounded-xl border border-line bg-card"
        />
      </div>

      <div>
        <label className="block text-[13px] font-semibold mb-1.5">
          Explanation{" "}
          <span className="text-muted font-normal">(one paragraph per line)</span>
        </label>
        <textarea
          name="explanation"
          rows={6}
          defaultValue={entry?.explanation}
          className="w-full p-3 rounded-xl border border-line bg-card"
        />
      </div>

      <div>
        <label className="block text-[13px] font-semibold mb-1.5">
          Scripture <span className="text-muted font-normal">(one reference per line)</span>
        </label>
        <textarea
          name="scripture"
          rows={3}
          defaultValue={entry?.scripture}
          className="w-full p-3 rounded-xl border border-line bg-card"
        />
      </div>

      <label className="flex items-center gap-2.5">
        <input type="checkbox" name="published" defaultChecked={entry?.published ?? true} />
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
