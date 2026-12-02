import Link from "next/link";
import { prisma } from "@/lib/db";
import { deleteSchoolTrack } from "@/lib/actions/school-tracks";
import { DeleteButton } from "@/components/admin/delete-button";

export const dynamic = "force-dynamic";

export default async function AdminSchoolTracksPage() {
  const tracks = await prisma.schoolTrackEntry.findMany({
    orderBy: { position: "asc" },
    include: { _count: { select: { weeks: true } } },
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <h1 className="font-display text-2xl font-semibold">School of the Word — Tracks</h1>
        <Link
          href="/admin/school-tracks/new"
          className="px-4 py-2 rounded-full bg-navy text-white text-[13.5px] font-semibold"
        >
          + New track
        </Link>
      </div>
      <p className="text-muted text-sm mb-5 max-w-xl">
        These tracks are added after the ministry&rsquo;s existing tracks on the public page —
        those stay exactly as they are. Create the track first, then add its weeks and classes.
      </p>

      {tracks.length === 0 && <p className="text-muted text-sm">Nothing yet.</p>}

      <div className="space-y-2.5">
        {tracks.map((t) => (
          <div
            key={t.id}
            className="flex items-center gap-3 bg-card border border-line rounded-xl p-3.5"
          >
            <div className="min-w-0 flex-1">
              <div className="font-semibold text-[15px] truncate">{t.name}</div>
              <div className="text-[12px] text-muted mt-0.5">
                {t.level} · {t._count.weeks} week{t._count.weeks === 1 ? "" : "s"} ·{" "}
                <span className={t.published ? "text-ok" : "text-claret"}>
                  {t.published ? "Published" : "Unpublished"}
                </span>
              </div>
            </div>
            <Link
              href={`/admin/school-tracks/${t.id}`}
              className="px-3 py-1.5 rounded-full bg-soft text-[12.5px] font-semibold"
            >
              Manage
            </Link>
            <DeleteButton action={deleteSchoolTrack.bind(null, t.id)} />
          </div>
        ))}
      </div>
    </div>
  );
}
