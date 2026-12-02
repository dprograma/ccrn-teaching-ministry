"use client";

import { useActionState } from "react";
import { saveSchoolWeek } from "@/lib/actions/school-tracks";

export function WeekForm({
  trackId,
  week,
}: {
  trackId: string;
  week?: { id: string; title: string };
}) {
  const [state, formAction, pending] = useActionState(saveSchoolWeek, undefined);

  return (
    <form action={formAction} className="space-y-4 max-w-md">
      <input type="hidden" name="trackId" value={trackId} />
      {week && <input type="hidden" name="id" value={week.id} />}

      <div>
        <label className="block text-[13px] font-semibold mb-1.5">Week title</label>
        <input
          name="title"
          required
          defaultValue={week?.title}
          placeholder="e.g. Week 1 — Why We Study the Bible"
          className="w-full p-3 rounded-xl border border-line bg-card"
        />
      </div>

      {state?.error && <p className="text-claret text-sm">{state.error}</p>}

      <button
        type="submit"
        disabled={pending}
        className="px-5 py-2.5 rounded-full bg-navy text-white font-semibold text-[13.5px] disabled:opacity-60"
      >
        {pending ? "Saving…" : "Save"}
      </button>
    </form>
  );
}
