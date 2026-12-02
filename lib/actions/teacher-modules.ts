"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import type { ActionState } from "@/lib/action-state";

async function requireAdmin() {
  const session = await auth();
  if (!session?.user) redirect("/admin/login");
  return session.user;
}

export async function saveTeacherModule(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireAdmin();

  const id = (formData.get("id") as string) || undefined;
  const title = (formData.get("title") as string)?.trim();
  if (!title) return { error: "Title is required." };
  const level = (formData.get("level") as string)?.trim();
  if (!level) return { error: "Level is required." };
  const purpose = (formData.get("purpose") as string)?.trim();
  if (!purpose) return { error: "Purpose is required." };
  const mustAbleTo = ((formData.get("mustAbleTo") as string) || "").trim();
  const coreContent = ((formData.get("coreContent") as string) || "").trim();
  const errors = ((formData.get("errors") as string) || "").trim();
  const practice = ((formData.get("practice") as string) || "").trim();
  const scripture = ((formData.get("scripture") as string) || "").trim();
  const published = formData.get("published") === "on";

  const data = { title, level, purpose, mustAbleTo, coreContent, errors, practice, scripture, published };

  if (id) {
    await prisma.teacherModule.update({ where: { id }, data });
  } else {
    const count = await prisma.teacherModule.count();
    await prisma.teacherModule.create({ data: { ...data, position: count, createdById: user.id } });
  }

  revalidatePath("/admin/teacher-modules");
  revalidatePath("/teachers");
  redirect("/admin/teacher-modules");
}

export async function deleteTeacherModule(
  id: string,
  _prevState: ActionState,
  _formData: FormData,
): Promise<ActionState> {
  await requireAdmin();
  await prisma.teacherModule.delete({ where: { id } });
  revalidatePath("/admin/teacher-modules");
  revalidatePath("/teachers");
  return undefined;
}
