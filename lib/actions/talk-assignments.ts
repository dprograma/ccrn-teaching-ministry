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

export async function saveTalkAssignment(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireAdmin();

  const id = (formData.get("id") as string) || undefined;
  const topic = (formData.get("topic") as string)?.trim();
  if (!topic) return { error: "Topic is required." };
  const description = (formData.get("description") as string)?.trim();
  if (!description) return { error: "A brief description is required." };
  const teacherId = formData.get("teacherId") as string;
  if (!teacherId) return { error: "Choose the teacher this talk is assigned to." };
  const scheduledAtRaw = formData.get("scheduledAt") as string;
  if (!scheduledAtRaw) return { error: "Date and time of delivery is required." };
  const scheduledAt = new Date(scheduledAtRaw);
  if (Number.isNaN(scheduledAt.getTime())) return { error: "Invalid date and time." };

  const data = { topic, description, teacherId, scheduledAt };

  if (id) {
    await prisma.talkAssignment.update({ where: { id }, data });
  } else {
    await prisma.talkAssignment.create({ data: { ...data, createdById: user.id } });
  }

  revalidatePath("/admin/upcoming-talks");
  revalidatePath("/upcoming-talks");
  redirect("/admin/upcoming-talks");
}

export async function deleteTalkAssignment(
  id: string,
  _prevState: ActionState,
  _formData: FormData,
): Promise<ActionState> {
  await requireAdmin();
  await prisma.talkAssignment.delete({ where: { id } });
  revalidatePath("/admin/upcoming-talks");
  revalidatePath("/upcoming-talks");
  return undefined;
}
