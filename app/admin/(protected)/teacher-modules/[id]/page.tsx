import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { ModuleForm } from "../module-form";

export default async function EditTeacherModulePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const module_ = await prisma.teacherModule.findUnique({ where: { id } });
  if (!module_) notFound();

  return (
    <div>
      <h1 className="font-display text-2xl font-semibold mb-5">Edit module</h1>
      <ModuleForm module={module_} />
    </div>
  );
}
