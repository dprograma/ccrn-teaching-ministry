import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { RechargeBrowser } from "./recharge-browser";

export const metadata: Metadata = { title: "Recharge Room" };
export const dynamic = "force-dynamic";

async function getEntries() {
  return prisma.selahEntry.findMany({
    where: { published: true },
    orderBy: { position: "asc" },
  });
}

export default async function RechargeRoomPage() {
  let entries: Awaited<ReturnType<typeof getEntries>> = [];
  let dbError = false;

  try {
    entries = await getEntries();
  } catch {
    dbError = true;
  }

  return (
    <div className="mx-auto max-w-5xl px-4">
      <div className="bg-soft rounded-2xl p-8 mt-4 mb-6 text-center border border-line">
        <h1 className="text-[34px] mb-2 text-ink font-display font-semibold tracking-wide">
          RECHARGE ROOM
        </h1>
        <p className="font-serif italic text-[17px] leading-relaxed text-muted m-0 max-w-md mx-auto">
          Music to pray and study by
        </p>
      </div>

      <div className="max-w-2xl mx-auto text-center mb-8">
        <p className="font-serif text-[17px] leading-relaxed">
          A background song may already be playing softly as you browse the site — pause it any
          time with the small player at the bottom of the screen. Tap any track below to choose
          something else; it will keep playing on a loop while you move through the site.
        </p>
      </div>

      {dbError && (
        <div className="border border-dashed border-line rounded-2xl p-5 text-center text-muted text-sm leading-relaxed">
          The listening library isn&rsquo;t connected yet. Once the database is live, entries the
          committee adds will appear here.
        </div>
      )}

      {!dbError && entries.length === 0 && (
        <div className="border border-dashed border-line rounded-2xl p-5 text-center text-muted text-sm leading-relaxed">
          Nothing published yet. The committee can add the first entries from the admin area.
        </div>
      )}

      {!dbError && entries.length > 0 && <RechargeBrowser entries={entries} />}

      <div className="h-8" />
    </div>
  );
}
