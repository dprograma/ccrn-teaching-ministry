import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { QaForm } from "../qa-form";

export default async function EditQaEntryPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const entry = await prisma.qaEntry.findUnique({ where: { id } });
  if (!entry) notFound();

  return (
    <div>
      <h1 className="font-display text-2xl font-semibold mb-5">Edit Q&amp;A</h1>
      <QaForm entry={entry} />
    </div>
  );
}
