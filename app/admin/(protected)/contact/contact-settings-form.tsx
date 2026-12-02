"use client";

import { useActionState } from "react";
import { saveContactSettings } from "@/lib/actions/contact";

export function ContactSettingsForm({
  settings,
}: {
  settings?: {
    publicEmail: string | null;
    whatsappNumber: string | null;
    phoneNumber: string | null;
    adminNotifyEmail: string | null;
  } | null;
}) {
  const [state, formAction, pending] = useActionState(saveContactSettings, undefined);

  return (
    <form action={formAction} className="bg-card border border-line rounded-2xl p-5 space-y-4 mb-6">
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-[13px] font-semibold mb-1.5">
            Public email <span className="text-muted font-normal">(shown on the Contact page)</span>
          </label>
          <input
            name="publicEmail"
            type="email"
            defaultValue={settings?.publicEmail ?? ""}
            placeholder="committee@example.org"
            className="w-full p-3 rounded-xl border border-line bg-bg"
          />
        </div>
        <div>
          <label className="block text-[13px] font-semibold mb-1.5">
            Admin notify email{" "}
            <span className="text-muted font-normal">(where new messages are sent)</span>
          </label>
          <input
            name="adminNotifyEmail"
            type="email"
            defaultValue={settings?.adminNotifyEmail ?? ""}
            placeholder="admin@example.org"
            className="w-full p-3 rounded-xl border border-line bg-bg"
          />
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-[13px] font-semibold mb-1.5">
            Phone number <span className="text-muted font-normal">(optional)</span>
          </label>
          <input
            name="phoneNumber"
            defaultValue={settings?.phoneNumber ?? ""}
            placeholder="+234..."
            className="w-full p-3 rounded-xl border border-line bg-bg"
          />
        </div>
        <div>
          <label className="block text-[13px] font-semibold mb-1.5">
            WhatsApp number <span className="text-muted font-normal">(optional)</span>
          </label>
          <input
            name="whatsappNumber"
            defaultValue={settings?.whatsappNumber ?? ""}
            placeholder="+234..."
            className="w-full p-3 rounded-xl border border-line bg-bg"
          />
        </div>
      </div>

      {state?.error && <p className="text-claret text-sm">{state.error}</p>}

      <button
        type="submit"
        disabled={pending}
        className="px-5 py-2.5 rounded-full bg-navy text-white font-semibold text-[13.5px] disabled:opacity-60"
      >
        {pending ? "Saving…" : "Save contact settings"}
      </button>
    </form>
  );
}
