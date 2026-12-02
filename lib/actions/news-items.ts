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

export async function saveNewsItem(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireAdmin();

  const id = (formData.get("id") as string) || undefined;
  const kicker = (formData.get("kicker") as string)?.trim();
  if (!kicker) return { error: "Kicker is required." };
  const metaText = (formData.get("metaText") as string)?.trim();
  if (!metaText) return { error: "The date/meta text is required." };
  const title = (formData.get("title") as string)?.trim();
  if (!title) return { error: "Title is required." };
  const body = (formData.get("body") as string)?.trim();
  if (!body) return { error: "Body is required." };
  const highlight = formData.get("highlight") === "on";
  const published = formData.get("published") === "on";

  const data = { kicker, metaText, title, body, highlight, published };

  if (id) {
    await prisma.newsItem.update({ where: { id }, data });
  } else {
    const count = await prisma.newsItem.count();
    await prisma.newsItem.create({ data: { ...data, position: count, createdById: user.id } });
  }

  revalidatePath("/admin/news");
  revalidatePath("/news");
  redirect("/admin/news");
}

export async function deleteNewsItem(
  id: string,
  _prevState: ActionState,
  _formData: FormData,
): Promise<ActionState> {
  await requireAdmin();
  await prisma.newsItem.delete({ where: { id } });
  revalidatePath("/admin/news");
  revalidatePath("/news");
  return undefined;
}
