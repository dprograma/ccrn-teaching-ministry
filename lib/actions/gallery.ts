"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import { deleteBlob } from "@/lib/blob";
import { destroyCloudinaryAsset } from "@/lib/cloudinary";
import type { ActionState } from "@/lib/action-state";
import type { NewsMediaType } from "@prisma/client";

async function requireAdmin() {
  const session = await auth();
  if (!session?.user) redirect("/admin/login");
  return session.user;
}

function slugify(name: string) {
  return (
    name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "category"
  );
}

async function uniqueSlug(name: string, excludeId?: string) {
  const base = slugify(name);
  let slug = base;
  let n = 2;
  for (;;) {
    const existing = await prisma.galleryCategory.findUnique({ where: { slug } });
    if (!existing || existing.id === excludeId) return slug;
    slug = `${base}-${n++}`;
  }
}

// A single batch upload is capped here too (the admin form already enforces
// this before it lets the admin submit), as a defensive server-side limit.
const MAX_BATCH_FILES = 20;

export async function saveGalleryCategory(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();

  const id = (formData.get("id") as string) || undefined;
  const name = (formData.get("name") as string)?.trim();
  if (!name) return { error: "Category name is required." };

  const slug = await uniqueSlug(name, id);

  if (id) {
    await prisma.galleryCategory.update({ where: { id }, data: { name, slug } });
  } else {
    const count = await prisma.galleryCategory.count();
    await prisma.galleryCategory.create({ data: { name, slug, position: count } });
  }

  revalidatePath("/admin/gallery");
  revalidatePath("/gallery");
  redirect("/admin/gallery");
}

export async function deleteGalleryCategory(
  id: string,
  _prevState: ActionState,
  _formData: FormData,
): Promise<ActionState> {
  await requireAdmin();
  // Media in this category is not deleted — it becomes uncategorized
  // (categoryId is set to null by the foreign key's onDelete: SetNull).
  await prisma.galleryCategory.delete({ where: { id } });
  revalidatePath("/admin/gallery");
  revalidatePath("/gallery");
  return undefined;
}

export async function addGalleryMedia(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireAdmin();

  // The photos/videos are uploaded directly from the browser to Cloudinary
  // (see GalleryUploadForm + /api/cloudinary-sign) — this action only ever
  // receives the resulting URLs, never the files themselves, so there is
  // no server-action body-size limit to run into with real video.
  let items: { url: string; publicId: string; mediaType: string }[];
  try {
    items = JSON.parse((formData.get("items") as string) || "[]");
  } catch {
    return { error: "Something went wrong reading the uploaded files. Please try again." };
  }
  if (!Array.isArray(items) || items.length === 0) {
    return { error: "Choose at least one photo or video to upload." };
  }
  if (items.length > MAX_BATCH_FILES) {
    return { error: `You can upload at most ${MAX_BATCH_FILES} files at a time.` };
  }

  const categoryId = (formData.get("categoryId") as string) || null;
  const caption = ((formData.get("caption") as string) || "").trim() || null;

  const count = await prisma.newsPhoto.count();
  await prisma.newsPhoto.createMany({
    data: items.map((item, i) => ({
      url: item.url,
      publicId: item.publicId,
      type: (item.mediaType === "VIDEO" ? "VIDEO" : "PHOTO") as NewsMediaType,
      caption,
      position: count + i,
      categoryId,
      createdById: user.id,
    })),
  });

  revalidatePath("/admin/gallery");
  revalidatePath("/gallery");
  redirect("/admin/gallery");
}

export async function moveGalleryMedia(
  id: string,
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();
  const categoryId = (formData.get("categoryId") as string) || null;
  await prisma.newsPhoto.update({ where: { id }, data: { categoryId } });
  revalidatePath("/admin/gallery");
  revalidatePath("/gallery");
  return undefined;
}

export async function deleteGalleryMedia(
  id: string,
  _prevState: ActionState,
  _formData: FormData,
): Promise<ActionState> {
  await requireAdmin();
  const existing = await prisma.newsPhoto.findUnique({ where: { id } });
  await prisma.newsPhoto.delete({ where: { id } });
  try {
    if (existing?.publicId) {
      await destroyCloudinaryAsset(existing.publicId, existing.type === "VIDEO" ? "video" : "image");
    } else if (existing?.url) {
      // Legacy media uploaded before the move to Cloudinary.
      await deleteBlob(existing.url);
    }
  } catch {
    // best-effort cleanup
  }
  revalidatePath("/admin/gallery");
  revalidatePath("/gallery");
  return undefined;
}
