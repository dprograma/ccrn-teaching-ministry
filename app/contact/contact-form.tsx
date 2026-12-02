"use client";

import { useActionState } from "react";
import { submitContactMessage, type ContactFormState } from "@/lib/actions/contact";

const initialState: ContactFormState = {};

export function ContactForm() {
  const [state, formAction, pending] = useActionState(submitContactMessage, initialState);

  if (state.success) {
    return (
      <div className="bg-card border border-line rounded-2xl p-5 text-center">
        <p className="font-serif text-base leading-relaxed m-0">
          Thank you — your message has been sent. We&rsquo;ll reply to the email address you gave.
        </p>
      </div>
    );
  }

  return (
    <form action={formAction} className="bg-card border border-line rounded-2xl p-[18px] space-y-4">
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-[13px] font-semibold mb-1.5">Name</label>
          <input
            name="name"
            required
            className="w-full p-3 rounded-xl border border-line bg-bg"
          />
        </div>
        <div>
          <label className="block text-[13px] font-semibold mb-1.5">Email</label>
          <input
            name="email"
            type="email"
            required
            className="w-full p-3 rounded-xl border border-line bg-bg"
          />
        </div>
      </div>

      <div className="grid sm:grid-cols-[1fr_auto] gap-4">
        <div>
          <label className="block text-[13px] font-semibold mb-1.5">Title</label>
          <input
            name="title"
            required
            className="w-full p-3 rounded-xl border border-line bg-bg"
          />
        </div>
        <div>
          <label className="block text-[13px] font-semibold mb-1.5">Priority</label>
          <select
            name="priority"
            defaultValue="NORMAL"
            className="w-full sm:w-auto p-3 rounded-xl border border-line bg-bg"
          >
            <option value="LOW">Low</option>
            <option value="NORMAL">Normal</option>
            <option value="HIGH">High</option>
          </select>
        </div>
      </div>

      <div>
        <label className="block text-[13px] font-semibold mb-1.5">Message</label>
        <textarea
          name="content"
          required
          rows={5}
          className="w-full p-3 rounded-xl border border-line bg-bg"
        />
      </div>

      {state.error && <p className="text-claret text-sm">{state.error}</p>}

      <button
        type="submit"
        disabled={pending}
        className="px-5 py-3 rounded-full bg-navy text-white font-semibold text-[14.5px] disabled:opacity-60"
      >
        {pending ? "Sending…" : "Send message"}
      </button>
    </form>
  );
}
