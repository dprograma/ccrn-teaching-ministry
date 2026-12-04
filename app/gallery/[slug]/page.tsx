import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { Banner } from "@/components/ui/banner";
import { MediaGrid } from "../media-galleries";
import { TypeFilter } from "../type-filter";

export const dynamic = "force-dynamic";

async function getSection(slug: string) {
  if (slug === "uncategorized") {
    const items = await prisma.newsPhoto.findMany({
      where: { categoryId: null },
      orderBy: { position: "asc" },
    });
    return { name: "More", items };
  }
  const category = await prisma.galleryCategory.findUnique({ where: { slug } });
  if (!category) return null;
  const items = await prisma.newsPhoto.findMany({
    where: { categoryId: category.id },
    orderBy: { position: "asc" },
  });
  return { name: category.name, items };
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const section = await getSection(slug).catch(() => null);
  return { title: section ? `${section.name} — Gallery` : "Gallery" };
}

export default async function GalleryCategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ type?: string }>;
}) {
  const { slug } = await params;
  const { type } = await searchParams;
  const activeType = type === "photo" || type === "video" ? type : undefined;

  const section = await getSection(slug);
  if (!section || section.items.length === 0) notFound();

  const totalPhotos = section.items.filter((m) => m.type === "PHOTO").length;
  const totalVideos = section.items.filter((m) => m.type === "VIDEO").length;

  const items = section.items.filter((m) => {
    if (activeType === "photo") return m.type === "PHOTO";
    if (activeType === "video") return m.type === "VIDEO";
    return true;
  });

  return (
    <div className="mx-auto max-w-5xl px-4">
      <Link
        href="/gallery"
        className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-muted hover:text-ink mb-4 mt-2"
      >
        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M15 6l-6 6 6 6" />
        </svg>
        Back to Gallery
      </Link>

      <Banner kicker="Photos & videos" title={section.name} />

      <TypeFilter
        basePath={`/gallery/${slug}`}
        active={activeType}
        photoCount={totalPhotos}
        videoCount={totalVideos}
      />

      {items.length === 0 ? (
        <div className="border border-dashed border-line rounded-2xl p-5 text-center text-muted text-sm leading-relaxed">
          {activeType === "photo" ? "No photos in this category." : "No videos in this category."}
        </div>
      ) : (
        <MediaGrid
          items={items.map((m) => ({
            id: m.id,
            url: m.url,
            caption: m.caption,
            type: m.type,
          }))}
        />
      )}

      <div className="h-8" />
    </div>
  );
}
