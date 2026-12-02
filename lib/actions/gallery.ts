"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import { deleteBlob } from "@/lib/blob";
import type { ActionState } from "@/lib/action-state";

async function requireAdmin() {
  const session = await auth();
  if (!session?.user) redirect("/admin/login");
  return session.user;
}

export async function addGalleryMedia(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireAdmin();

  // The photo/video is uploaded directly from the browser to Blob storage
  // (see NewsUploadForm + /api/news-upload) — this action only ever
  // receives the resulting URL, never the file itself, so there is no
  // server-action body-size limit to run into with a real video.
  const url = (formData.get("url") as string)?.trim();
  if (!url) return { error: "Choose a photo or video to upload." };
  const mediaType = formData.get("mediaType") === "VIDEO" ? "VIDEO" : "PHOTO";
  const caption = ((formData.get("caption") as string) || "").trim() || null;

  const count = await prisma.newsPhoto.count();
  await prisma.newsPhoto.create({
    data: {
      url,
      type: mediaType,
      caption,
      position: count,
      createdById: user.id,
    },
  });

  revalidatePath("/admin/gallery");
  revalidatePath("/gallery");
  redirect("/admin/gallery");
}

export async function deleteGalleryMedia(
  id: string,
  _prevState: ActionState,
  _formData: FormData,
): Promise<ActionState> {
  await requireAdmin();
  const existing = await prisma.newsPhoto.findUnique({ where: { id } });
  await prisma.newsPhoto.delete({ where: { id } });
  if (existing?.url) {
    try {
      await deleteBlob(existing.url);
    } catch {
      // best-effort cleanup
    }
  }
  revalidatePath("/admin/gallery");
  revalidatePath("/gallery");
  return undefined;
}
