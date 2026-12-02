import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { deleteSchoolWeek } from "@/lib/actions/school-tracks";
import { DeleteButton } from "@/components/admin/delete-button";
import { TrackForm } from "../track-form";

export const dynamic = "force-dynamic";

export default async function EditSchoolTrackPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const track = await prisma.schoolTrackEntry.findUnique({
    where: { id },
    include: {
      weeks: {
        orderBy: { position: "asc" },
        include: { _count: { select: { classes: true } } },
      },
    },
  });
  if (!track) notFound();

  return (
    <div>
      <h1 className="font-display text-2xl font-semibold mb-5">Edit track</h1>
      <TrackForm track={track} />

      <div className="flex items-center justify-between mt-8 mb-4">
        <h2 className="font-display text-xl font-semibold">Weeks</h2>
        <Link
          href={`/admin/school-tracks/${track.id}/weeks/new`}
          className="px-4 py-2 rounded-full bg-navy text-white text-[13.5px] font-semibold"
        >
          + New week
        </Link>
      </div>

      {track.weeks.length === 0 && <p className="text-muted text-sm">No weeks yet.</p>}

      <div className="space-y-2.5">
        {track.weeks.map((w, i) => (
          <div
            key={w.id}
            className="flex items-center gap-3 bg-card border border-line rounded-xl p-3.5"
          >
            <div className="min-w-0 flex-1">
              <div className="font-semibold text-[15px] truncate">
                Week {i + 1} · {w.title}
              </div>
              <div className="text-[12px] text-muted mt-0.5">
                {w._count.classes} class{w._count.classes === 1 ? "" : "es"}
              </div>
            </div>
            <Link
              href={`/admin/school-tracks/${track.id}/weeks/${w.id}`}
              className="px-3 py-1.5 rounded-full bg-soft text-[12.5px] font-semibold"
            >
              Manage
            </Link>
            <DeleteButton action={deleteSchoolWeek.bind(null, w.id)} />
          </div>
        ))}
      </div>
    </div>
  );
}
