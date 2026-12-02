import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { SITE } from "@/lib/content/curriculum";
import { Banner } from "@/components/ui/banner";
import { ContactForm } from "./contact-form";

export const metadata: Metadata = { title: "Contact" };
export const dynamic = "force-dynamic";

async function getSettings() {
  try {
    return await prisma.contactSettings.findUnique({ where: { id: "default" } });
  } catch {
    return null;
  }
}

export default async function ContactPage() {
  const settings = await getSettings();
  const hasQuickContact =
    settings?.publicEmail || settings?.whatsappNumber || settings?.phoneNumber;

  return (
    <div className="mx-auto max-w-2xl px-4">
      <Banner
        kicker="Get in touch"
        title="Contact"
        emphasis={`${SITE.id.parish} · ${SITE.id.place}`}
      />

      {hasQuickContact && (
        <div className="bg-card border border-line rounded-2xl p-[18px] mb-5 flex flex-wrap gap-2.5">
          {settings?.publicEmail && (
            <a
              href={`mailto:${settings.publicEmail}`}
              className="px-4 py-2 rounded-full bg-soft text-[13.5px] font-semibold"
            >
              Email us
            </a>
          )}
          {settings?.phoneNumber && (
            <a
              href={`tel:${settings.phoneNumber}`}
              className="px-4 py-2 rounded-full bg-soft text-[13.5px] font-semibold"
            >
              Call {settings.phoneNumber}
            </a>
          )}
          {settings?.whatsappNumber && (
            <a
              href={`https://wa.me/${settings.whatsappNumber.replace(/[^\d]/g, "")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 rounded-full bg-soft text-[13.5px] font-semibold"
            >
              WhatsApp
            </a>
          )}
        </div>
      )}

      <ContactForm />

      <div className="bg-card border border-line rounded-2xl p-[18px] mt-5">
        <div className="text-[10.5px] font-bold tracking-[0.13em] uppercase text-muted mb-1">
          Bible Study Committee
        </div>
        <p className="font-serif text-base leading-relaxed m-0">
          To fix dates for the School of the Word, invite a guest teacher, or ask about anything
          on this site, write to us using the form above.
        </p>
      </div>

      <div className="h-8" />
    </div>
  );
}
