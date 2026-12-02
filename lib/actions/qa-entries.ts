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

export async function saveQaEntry(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireAdmin();

  const id = (formData.get("id") as string) || undefined;
  const category = (formData.get("category") as string)?.trim();
  if (!category) return { error: "Category is required." };
  const question = (formData.get("question") as string)?.trim();
  if (!question) return { error: "Question is required." };
  const answer = (formData.get("answer") as string)?.trim();
  if (!answer) return { error: "Answer is required." };
  const explanation = ((formData.get("explanation") as string) || "").trim();
  const scripture = ((formData.get("scripture") as string) || "").trim();
  const published = formData.get("published") === "on";

  const data = { category, question, answer, explanation, scripture, published };

  if (id) {
    await prisma.qaEntry.update({ where: { id }, data });
  } else {
    const count = await prisma.qaEntry.count();
    await prisma.qaEntry.create({ data: { ...data, position: count, createdById: user.id } });
  }

  revalidatePath("/admin/qa");
  revalidatePath("/qa");
  redirect("/admin/qa");
}

export async function deleteQaEntry(
  id: string,
  _prevState: ActionState,
  _formData: FormData,
): Promise<ActionState> {
  await requireAdmin();
  await prisma.qaEntry.delete({ where: { id } });
  revalidatePath("/admin/qa");
  revalidatePath("/qa");
  return undefined;
}
