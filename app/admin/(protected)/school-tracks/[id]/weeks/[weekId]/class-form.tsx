"use client";

import { useActionState } from "react";
import { saveSchoolClass } from "@/lib/actions/school-tracks";

export function ClassForm({
  weekId,
  cls,
}: {
  weekId: string;
  cls?: {
    id: string;
    title: string;
    scripture: string;
    description: string;
    truthThatSetsFree: boolean;
  };
}) {
  const [state, formAction, pending] = useActionState(saveSchoolClass, undefined);

  return (
    <form action={formAction} className="space-y-4 max-w-xl">
      <input type="hidden" name="weekId" value={weekId} />
      {cls && <input type="hidden" name="id" value={cls.id} />}

      <div>
        <label className="block text-[13px] font-semibold mb-1.5">Class title</label>
        <input
          name="title"
          required
          defaultValue={cls?.title}
          className="w-full p-3 rounded-xl border border-line bg-card"
        />
      </div>

      <div>
        <label className="block text-[13px] font-semibold mb-1.5">
          Scripture reference <span className="text-muted font-normal">(e.g. JHN 3:16)</span>
        </label>
        <input
          name="scripture"
          required
          defaultValue={cls?.scripture}
          className="w-full p-3 rounded-xl border border-line bg-card"
        />
      </div>

      <div>
        <label className="block text-[13px] font-semibold mb-1.5">Description</label>
        <textarea
          name="description"
          required
          rows={3}
          defaultValue={cls?.description}
          className="w-full p-3 rounded-xl border border-line bg-card"
        />
      </div>

      <label className="flex items-center gap-2.5">
        <input
          type="checkbox"
          name="truthThatSetsFree"
          defaultChecked={cls?.truthThatSetsFree ?? false}
        />
        <span className="text-[13.5px] font-semibold">
          Truth That Sets Free (highlighted differently on the public page)
        </span>
      </label>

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
