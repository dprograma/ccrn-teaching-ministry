import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { deleteSchoolClass } from "@/lib/actions/school-tracks";
import { DeleteButton } from "@/components/admin/delete-button";
import { WeekForm } from "../../week-form";

export const dynamic = "force-dynamic";

export default async function EditSchoolWeekPage({
  params,
}: {
  params: Promise<{ id: string; weekId: string }>;
}) {
  const { id, weekId } = await params;
  const week = await prisma.schoolWeekEntry.findUnique({
    where: { id: weekId },
    include: { classes: { orderBy: { position: "asc" } }, track: true },
  });
  if (!week || week.trackId !== id) notFound();

  return (
    <div>
      <Link href={`/admin/school-tracks/${id}`} className="text-[12.5px] text-muted font-semibold">
        ‹ {week.track.name}
      </Link>
      <h1 className="font-display text-2xl font-semibold mt-1.5 mb-5">Edit week</h1>
      <WeekForm trackId={id} week={week} />

      <div className="flex items-center justify-between mt-8 mb-4">
        <h2 className="font-display text-xl font-semibold">Classes</h2>
        <Link
          href={`/admin/school-tracks/${id}/weeks/${weekId}/classes/new`}
          className="px-4 py-2 rounded-full bg-navy text-white text-[13.5px] font-semibold"
        >
          + New class
        </Link>
      </div>

      {week.classes.length === 0 && <p className="text-muted text-sm">No classes yet.</p>}

      <div className="space-y-2.5">
        {week.classes.map((c, i) => (
          <div
            key={c.id}
            className="flex items-center gap-3 bg-card border border-line rounded-xl p-3.5"
          >
            <div className="min-w-0 flex-1">
              <div className="font-semibold text-[15px] truncate">
                {i + 1}. {c.title}
                {c.truthThatSetsFree && (
                  <span className="ml-2 text-[10px] font-bold tracking-[0.08em] uppercase px-2 py-0.5 rounded-full bg-claret/10 text-claret">
                    Truth That Sets Free
                  </span>
                )}
              </div>
              <div className="text-[12px] text-muted mt-0.5">{c.scripture}</div>
            </div>
            <Link
              href={`/admin/school-tracks/${id}/weeks/${weekId}/classes/${c.id}`}
              className="px-3 py-1.5 rounded-full bg-soft text-[12.5px] font-semibold"
            >
              Edit
            </Link>
            <DeleteButton action={deleteSchoolClass.bind(null, c.id)} />
          </div>
        ))}
      </div>
    </div>
  );
}
