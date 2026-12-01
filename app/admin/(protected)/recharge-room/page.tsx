import Link from "next/link";
import { prisma } from "@/lib/db";
import { deleteRechargeEntry } from "@/lib/actions/recharge-room";

export const dynamic = "force-dynamic";

export default async function AdminRechargeRoomPage() {
  const entries = await prisma.selahEntry.findMany({
    orderBy: [{ section: "asc" }, { position: "asc" }],
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <h1 className="font-display text-2xl font-semibold">Recharge Room entries</h1>
        <Link
          href="/admin/recharge-room/new"
          className="px-4 py-2 rounded-full bg-navy text-white text-[13.5px] font-semibold"
        >
          + New entry
        </Link>
      </div>

      {entries.length === 0 && <p className="text-muted text-sm">Nothing yet.</p>}

      <div className="space-y-2.5">
        {entries.map((e) => (
          <div
            key={e.id}
            className="flex items-center gap-3 bg-card border border-line rounded-xl p-3.5"
          >
            <div className="min-w-0 flex-1">
              <div className="font-semibold text-[15px] truncate flex items-center gap-2">
                {e.title}
                {e.isDefault && (
                  <span className="text-[10px] font-bold tracking-[0.08em] uppercase px-2 py-0.5 rounded-full bg-gold/15 text-gold shrink-0">
                    Background song
                  </span>
                )}
              </div>
              <div className="text-[12px] text-muted mt-0.5">
                {e.section === "STUDY" ? "Study" : "Worship"} · {e.language} ·{" "}
                <span className={e.published ? "text-ok" : "text-claret"}>
                  {e.published ? "Published" : "Unpublished"}
                </span>
              </div>
            </div>
            <Link
              href={`/admin/recharge-room/${e.id}`}
              className="px-3 py-1.5 rounded-full bg-soft text-[12.5px] font-semibold"
            >
              Edit
            </Link>
            <form
              action={async () => {
                "use server";
                await deleteRechargeEntry(e.id);
              }}
            >
              <button className="px-3 py-1.5 rounded-full bg-claret/10 text-claret text-[12.5px] font-semibold">
                Delete
              </button>
            </form>
          </div>
        ))}
      </div>
    </div>
  );
}
