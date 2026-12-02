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

// ── Tracks ──────────────────────────────────────────────────────

export async function saveSchoolTrack(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireAdmin();

  const id = (formData.get("id") as string) || undefined;
  const name = (formData.get("name") as string)?.trim();
  if (!name) return { error: "Name is required." };
  const level = (formData.get("level") as string)?.trim();
  if (!level) return { error: "Level is required." };
  const blurb = (formData.get("blurb") as string)?.trim();
  if (!blurb) return { error: "Blurb is required." };
  const who = (formData.get("who") as string)?.trim();
  if (!who) return { error: "“Who this is for” is required." };
  const published = formData.get("published") === "on";

  const data = { name, level, blurb, who, published };

  if (id) {
    await prisma.schoolTrackEntry.update({ where: { id }, data });
  } else {
    const count = await prisma.schoolTrackEntry.count();
    const track = await prisma.schoolTrackEntry.create({
      data: { ...data, position: count, createdById: user.id },
    });
    revalidatePath("/admin/school-tracks");
    revalidatePath("/school");
    redirect(`/admin/school-tracks/${track.id}`);
  }

  revalidatePath("/admin/school-tracks");
  revalidatePath("/school");
  redirect(`/admin/school-tracks/${id}`);
}

export async function deleteSchoolTrack(
  id: string,
  _prevState: ActionState,
  _formData: FormData,
): Promise<ActionState> {
  await requireAdmin();
  await prisma.schoolTrackEntry.delete({ where: { id } });
  revalidatePath("/admin/school-tracks");
  revalidatePath("/school");
  return undefined;
}

// ── Weeks ───────────────────────────────────────────────────────

export async function saveSchoolWeek(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();

  const id = (formData.get("id") as string) || undefined;
  const trackId = formData.get("trackId") as string;
  if (!trackId) return { error: "Missing track." };
  const title = (formData.get("title") as string)?.trim();
  if (!title) return { error: "Title is required." };

  if (id) {
    await prisma.schoolWeekEntry.update({ where: { id }, data: { title } });
  } else {
    const count = await prisma.schoolWeekEntry.count({ where: { trackId } });
    await prisma.schoolWeekEntry.create({ data: { trackId, title, position: count } });
  }

  revalidatePath(`/admin/school-tracks/${trackId}`);
  revalidatePath("/school");
  redirect(`/admin/school-tracks/${trackId}`);
}

export async function deleteSchoolWeek(
  id: string,
  _prevState: ActionState,
  _formData: FormData,
): Promise<ActionState> {
  await requireAdmin();
  const week = await prisma.schoolWeekEntry.delete({ where: { id } });
  revalidatePath(`/admin/school-tracks/${week.trackId}`);
  revalidatePath("/school");
  return undefined;
}

// ── Classes ─────────────────────────────────────────────────────

export async function saveSchoolClass(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();

  const id = (formData.get("id") as string) || undefined;
  const weekId = formData.get("weekId") as string;
  if (!weekId) return { error: "Missing week." };
  const title = (formData.get("title") as string)?.trim();
  if (!title) return { error: "Title is required." };
  const scripture = (formData.get("scripture") as string)?.trim();
  if (!scripture) return { error: "Scripture reference is required." };
  const description = (formData.get("description") as string)?.trim();
  if (!description) return { error: "Description is required." };
  const truthThatSetsFree = formData.get("truthThatSetsFree") === "on";

  const data = { title, scripture, description, truthThatSetsFree };

  let trackId: string;
  if (id) {
    await prisma.schoolClassEntry.update({ where: { id }, data });
    const week = await prisma.schoolWeekEntry.findUniqueOrThrow({ where: { id: weekId } });
    trackId = week.trackId;
  } else {
    const count = await prisma.schoolClassEntry.count({ where: { weekId } });
    await prisma.schoolClassEntry.create({ data: { ...data, weekId, position: count } });
    const week = await prisma.schoolWeekEntry.findUniqueOrThrow({ where: { id: weekId } });
    trackId = week.trackId;
  }

  revalidatePath(`/admin/school-tracks/${trackId}/weeks/${weekId}`);
  revalidatePath("/school");
  redirect(`/admin/school-tracks/${trackId}/weeks/${weekId}`);
}

export async function deleteSchoolClass(
  id: string,
  _prevState: ActionState,
  _formData: FormData,
): Promise<ActionState> {
  await requireAdmin();
  const cls = await prisma.schoolClassEntry.delete({
    where: { id },
    include: { week: true },
  });
  revalidatePath(`/admin/school-tracks/${cls.week.trackId}/weeks/${cls.weekId}`);
  revalidatePath("/school");
  return undefined;
}
