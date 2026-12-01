"use client";

import { useActionState } from "react";
import type { ActionState } from "@/lib/action-state";

export function DeleteButton({
  action,
  label = "Delete",
}: {
  action: (prevState: ActionState, formData: FormData) => Promise<ActionState>;
  label?: string;
}) {
  const [state, formAction, pending] = useActionState(action, undefined);
  return (
    <form action={formAction} className="text-right">
      <button
        type="submit"
        disabled={pending}
        className="px-3 py-1.5 rounded-full bg-claret/10 text-claret text-[12.5px] font-semibold disabled:opacity-60"
      >
        {pending ? "Deleting…" : label}
      </button>
      {state?.error && <p className="text-claret text-[11px] mt-1 max-w-[180px]">{state.error}</p>}
    </form>
  );
}
