import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { ClassForm } from "../../class-form";

export default async function EditSchoolClassPage({
  params,
}: {
  params: Promise<{ id: string; weekId: string; classId: string }>;
}) {
  const { id, weekId, classId } = await params;
  const cls = await prisma.schoolClassEntry.findUnique({ where: { id: classId } });
  if (!cls || cls.weekId !== weekId) notFound();
  const week = await prisma.schoolWeekEntry.findUnique({ where: { id: weekId } });
  if (!week || week.trackId !== id) notFound();

  return (
    <div>
      <h1 className="font-display text-2xl font-semibold mb-1">Edit class</h1>
      <p className="text-muted text-sm mb-5">For {week.title}</p>
      <ClassForm weekId={weekId} cls={cls} />
    </div>
  );
}
