"use client";

import { useActionState } from "react";
import { saveTeacherModule } from "@/lib/actions/teacher-modules";

export function ModuleForm({
  module: m,
}: {
  module?: {
    id: string;
    title: string;
    level: string;
    purpose: string;
    mustAbleTo: string;
    coreContent: string;
    errors: string;
    practice: string;
    scripture: string;
    published: boolean;
  };
}) {
  const [state, formAction, pending] = useActionState(saveTeacherModule, undefined);

  return (
    <form action={formAction} className="space-y-5 max-w-2xl">
      {m && <input type="hidden" name="id" value={m.id} />}

      <div>
        <label className="block text-[13px] font-semibold mb-1.5">Title</label>
        <input
          name="title"
          required
          defaultValue={m?.title}
          className="w-full p-3 rounded-xl border border-line bg-card"
        />
      </div>

      <div>
        <label className="block text-[13px] font-semibold mb-1.5">
          Level <span className="text-muted font-normal">(e.g. Foundation, Intermediate, Advanced)</span>
        </label>
        <input
          name="level"
          required
          defaultValue={m?.level}
          className="w-full p-3 rounded-xl border border-line bg-card"
        />
      </div>

      <div>
        <label className="block text-[13px] font-semibold mb-1.5">Purpose</label>
        <textarea
          name="purpose"
          required
          rows={2}
          defaultValue={m?.purpose}
          className="w-full p-3 rounded-xl border border-line bg-card"
        />
      </div>

      <div>
        <label className="block text-[13px] font-semibold mb-1.5">
          By the end, the teacher must be able to{" "}
          <span className="text-muted font-normal">(one per line)</span>
        </label>
        <textarea
          name="mustAbleTo"
          rows={4}
          defaultValue={m?.mustAbleTo}
          className="w-full p-3 rounded-xl border border-line bg-card"
        />
      </div>

      <div>
        <label className="block text-[13px] font-semibold mb-1.5">
          Core content <span className="text-muted font-normal">(one point per line)</span>
        </label>
        <textarea
          name="coreContent"
          rows={6}
          defaultValue={m?.coreContent}
          className="w-full p-3 rounded-xl border border-line bg-card"
        />
      </div>

      <div>
        <label className="block text-[13px] font-semibold mb-1.5">
          Errors to avoid <span className="text-muted font-normal">(one per line)</span>
        </label>
        <textarea
          name="errors"
          rows={4}
          defaultValue={m?.errors}
          className="w-full p-3 rounded-xl border border-line bg-card"
        />
      </div>

      <div>
        <label className="block text-[13px] font-semibold mb-1.5">Practice</label>
        <textarea
          name="practice"
          rows={3}
          defaultValue={m?.practice}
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
          defaultValue={m?.scripture}
          className="w-full p-3 rounded-xl border border-line bg-card"
        />
      </div>

      <label className="flex items-center gap-2.5">
        <input type="checkbox" name="published" defaultChecked={m?.published ?? true} />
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
