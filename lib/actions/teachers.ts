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

export async function saveTeacher(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();

  const id = (formData.get("id") as string) || undefined;
  const name = (formData.get("name") as string)?.trim();
  if (!name) return { error: "Name is required." };
  const active = formData.get("active") === "on";

  if (id) {
    await prisma.teacher.update({ where: { id }, data: { name, active } });
  } else {
    await prisma.teacher.create({ data: { name, active } });
  }

  revalidatePath("/admin/teachers");
  revalidatePath("/upcoming-talks");
  redirect("/admin/teachers");
}

export async function deleteTeacher(
  id: string,
  _prevState: ActionState,
  _formData: FormData,
): Promise<ActionState> {
  await requireAdmin();
  try {
    await prisma.teacher.delete({ where: { id } });
  } catch {
    return { error: "This teacher has talks assigned — reassign or delete those first." };
  }
  revalidatePath("/admin/teachers");
  revalidatePath("/upcoming-talks");
  return undefined;
}
