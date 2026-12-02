"use client";

import { useActionState } from "react";
import { replyToMessage } from "@/lib/actions/contact";

export function ReplyForm({ id }: { id: string }) {
  const action = replyToMessage.bind(null, id);
  const [state, formAction, pending] = useActionState(action, undefined);

  return (
    <form action={formAction} className="space-y-3">
      <label className="block text-[13px] font-semibold">Reply</label>
      <textarea
        name="replyContent"
        required
        rows={6}
        className="w-full p-3 rounded-xl border border-line bg-card"
      />
      {state?.error && <p className="text-claret text-sm">{state.error}</p>}
      <button
        type="submit"
        disabled={pending}
        className="px-5 py-2.5 rounded-full bg-navy text-white font-semibold text-[13.5px] disabled:opacity-60"
      >
        {pending ? "Sending…" : "Send reply by email"}
      </button>
    </form>
  );
}
