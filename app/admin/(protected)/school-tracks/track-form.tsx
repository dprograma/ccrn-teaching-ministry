"use client";

import { useActionState } from "react";
import { saveSchoolTrack } from "@/lib/actions/school-tracks";

export function TrackForm({
  track,
}: {
  track?: {
    id: string;
    name: string;
    level: string;
    blurb: string;
    who: string;
    published: boolean;
  };
}) {
  const [state, formAction, pending] = useActionState(saveSchoolTrack, undefined);

  return (
    <form action={formAction} className="space-y-5 max-w-xl">
      {track && <input type="hidden" name="id" value={track.id} />}

      <div>
        <label className="block text-[13px] font-semibold mb-1.5">Track name</label>
        <input
          name="name"
          required
          defaultValue={track?.name}
          className="w-full p-3 rounded-xl border border-line bg-card"
        />
      </div>

      <div>
        <label className="block text-[13px] font-semibold mb-1.5">
          Level <span className="text-muted font-normal">(e.g. Foundation, Intermediate)</span>
        </label>
        <input
          name="level"
          required
          defaultValue={track?.level}
          className="w-full p-3 rounded-xl border border-line bg-card"
        />
      </div>

      <div>
        <label className="block text-[13px] font-semibold mb-1.5">Blurb</label>
        <textarea
          name="blurb"
          required
          rows={3}
          defaultValue={track?.blurb}
          className="w-full p-3 rounded-xl border border-line bg-card"
        />
      </div>

      <div>
        <label className="block text-[13px] font-semibold mb-1.5">Who this is for</label>
        <input
          name="who"
          required
          defaultValue={track?.who}
          className="w-full p-3 rounded-xl border border-line bg-card"
        />
      </div>

      <label className="flex items-center gap-2.5">
        <input type="checkbox" name="published" defaultChecked={track?.published ?? true} />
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
