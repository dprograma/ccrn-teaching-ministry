"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import { deleteBlob } from "@/lib/blob";
import { destroyCloudinaryAsset } from "@/lib/cloudinary";
import type { ActionState } from "@/lib/action-state";

async function requireAdmin() {
  const session = await auth();
  if (!session?.user) redirect("/admin/login");
  return session.user;
}

const LANGUAGES = ["LATIN", "YORUBA", "IGBO", "HAUSA", "ENGLISH"] as const;
const SECTIONS = ["STUDY", "WORSHIP"] as const;

export async function saveRechargeEntry(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireAdmin();

  const id = (formData.get("id") as string) || undefined;
  const title = (formData.get("title") as string)?.trim();
  if (!title) return { error: "Title is required." };

  const language = formData.get("language") as string;
  if (!LANGUAGES.includes(language as (typeof LANGUAGES)[number])) {
    return { error: "Choose a valid language." };
  }
  const section = formData.get("section") as string;
  if (!SECTIONS.includes(section as (typeof SECTIONS)[number])) {
    return { error: "Choose a valid section." };
  }
  const description = ((formData.get("description") as string) || "").trim();
  const published = formData.get("published") === "on";
  const isDefault = formData.get("isDefault") === "on";
  if (isDefault && !published) {
    return { error: "The background song must be published." };
  }

  // The audio file is uploaded directly from the browser to Cloudinary
  // (see RechargeForm + /api/cloudinary-sign) — this action only ever
  // receives the resulting URL, never the file itself, so there is no
  // server-action body-size limit to run into with a real recording.
  const uploadedAudioUrl = (formData.get("audioUrl") as string)?.trim();
  const uploadedPublicId = (formData.get("publicId") as string)?.trim();
  let audioUrl: string | null = uploadedAudioUrl || null;
  let publicId: string | null = uploadedPublicId || null;
  if (!audioUrl && id) {
    const existing = await prisma.selahEntry.findUnique({ where: { id } });
    audioUrl = existing?.audioUrl ?? null;
    publicId = existing?.publicId ?? null;
  }
  if (!audioUrl) return { error: "Upload the ministry's recording." };

  const data = {
    title,
    language: language as (typeof LANGUAGES)[number],
    section: section as (typeof SECTIONS)[number],
    description,
    sourceType: "HOSTED" as const,
    embedUrl: null,
    audioUrl,
    publicId,
    published,
  };

  if (isDefault) {
    await prisma.$transaction(async (tx) => {
      await tx.selahEntry.updateMany({ where: { isDefault: true }, data: { isDefault: false } });
      if (id) {
        await tx.selahEntry.update({ where: { id }, data: { ...data, isDefault: true } });
      } else {
        const count = await tx.selahEntry.count();
        await tx.selahEntry.create({
          data: { ...data, position: count, createdById: user.id, isDefault: true },
        });
      }
    });
  } else if (id) {
    await prisma.selahEntry.update({ where: { id }, data: { ...data, isDefault: false } });
  } else {
    const count = await prisma.selahEntry.count();
    await prisma.selahEntry.create({ data: { ...data, position: count, createdById: user.id } });
  }

  revalidatePath("/admin/recharge-room");
  revalidatePath("/recharge-room");
  revalidatePath("/", "layout");
  redirect("/admin/recharge-room");
}

export async function deleteRechargeEntry(
  id: string,
  _prevState: ActionState,
  _formData: FormData,
): Promise<ActionState> {
  await requireAdmin();
  const existing = await prisma.selahEntry.findUnique({ where: { id } });
  await prisma.selahEntry.delete({ where: { id } });
  if (existing?.sourceType === "HOSTED") {
    try {
      if (existing.publicId) {
        await destroyCloudinaryAsset(existing.publicId, "video");
      } else if (existing.audioUrl) {
        // Legacy recording uploaded before the move to Cloudinary.
        await deleteBlob(existing.audioUrl);
      }
    } catch {
      // best-effort cleanup; the row is already gone either way
    }
  }
  revalidatePath("/admin/recharge-room");
  revalidatePath("/recharge-room");
  if (existing?.isDefault) revalidatePath("/", "layout");
  return undefined;
}
