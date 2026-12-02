import Link from "next/link";
import { prisma } from "@/lib/db";
import { deleteContactMessage } from "@/lib/actions/contact";
import { DeleteButton } from "@/components/admin/delete-button";
import { emailConfigured } from "@/lib/email";
import { ContactSettingsForm } from "./contact-settings-form";

export const dynamic = "force-dynamic";

const PRIORITY_LABEL: Record<string, string> = { LOW: "Low", NORMAL: "Normal", HIGH: "High" };

export default async function AdminContactPage() {
  const [settings, messages] = await Promise.all([
    prisma.contactSettings.findUnique({ where: { id: "default" } }),
    prisma.contactMessage.findMany({ orderBy: { createdAt: "desc" } }),
  ]);

  return (
    <div>
      <h1 className="font-display text-2xl font-semibold mb-1">Contact</h1>
      <p className="text-muted text-sm mb-5 max-w-xl">
        Set the details shown on the public Contact page, and reply to messages sent through it.
      </p>

      {!emailConfigured() && (
        <div className="border border-dashed border-claret/50 bg-soft rounded-xl p-4 text-sm text-claret mb-5">
          Email sending isn&rsquo;t configured yet (no RESEND_API_KEY) — new-message notifications
          and replies won&rsquo;t go out until it is.
        </div>
      )}

      <ContactSettingsForm settings={settings} />

      <h2 className="font-display text-lg font-semibold mb-3">Messages</h2>
      {messages.length === 0 && <p className="text-muted text-sm">No messages yet.</p>}

      <div className="space-y-2.5">
        {messages.map((m) => (
          <div
            key={m.id}
            className="flex items-center gap-3 bg-card border border-line rounded-xl p-3.5"
          >
            <div className="min-w-0 flex-1">
              <div className="font-semibold text-[15px] truncate">{m.title}</div>
              <div className="text-[12px] text-muted mt-0.5">
                {m.name} &lt;{m.email}&gt; · {PRIORITY_LABEL[m.priority]} ·{" "}
                <span className={m.status === "REPLIED" ? "text-ok" : "text-claret"}>
                  {m.status === "REPLIED" ? "Replied" : "New"}
                </span>{" "}
                · {m.createdAt.toLocaleDateString()}
              </div>
            </div>
            <Link
              href={`/admin/contact/${m.id}`}
              className="px-3 py-1.5 rounded-full bg-soft text-[12.5px] font-semibold"
            >
              Open
            </Link>
            <DeleteButton action={deleteContactMessage.bind(null, m.id)} />
          </div>
        ))}
      </div>
    </div>
  );
}
