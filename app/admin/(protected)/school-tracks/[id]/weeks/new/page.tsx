import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { WeekForm } from "../../week-form";

export default async function NewSchoolWeekPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const track = await prisma.schoolTrackEntry.findUnique({ where: { id } });
  if (!track) notFound();

  return (
    <div>
      <h1 className="font-display text-2xl font-semibold mb-1">New week</h1>
      <p className="text-muted text-sm mb-5">For {track.name}</p>
      <WeekForm trackId={track.id} />
    </div>
  );
}
