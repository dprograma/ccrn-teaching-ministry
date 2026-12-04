import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { Banner } from "@/components/ui/banner";
import { MediaGrid } from "./media-galleries";
import { TypeFilter } from "./type-filter";

export const metadata: Metadata = { title: "Gallery" };
export const dynamic = "force-dynamic";

const PREVIEW_COUNT = 6;

type MediaRow = Awaited<ReturnType<typeof prisma.newsPhoto.findMany>>[number];

export default async function GalleryPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string }>;
}) {
  const { type } = await searchParams;
  const activeType = type === "photo" || type === "video" ? type : undefined;

  let categories: Awaited<ReturnType<typeof prisma.galleryCategory.findMany>> = [];
  let allMedia: MediaRow[] = [];
  try {
    [categories, allMedia] = await Promise.all([
      prisma.galleryCategory.findMany({ orderBy: { position: "asc" } }),
      prisma.newsPhoto.findMany({ orderBy: { position: "asc" } }),
    ]);
  } catch {
    // The gallery degrades gracefully if the database isn't connected yet.
  }

  const totalPhotos = allMedia.filter((m) => m.type === "PHOTO").length;
  const totalVideos = allMedia.filter((m) => m.type === "VIDEO").length;

  const media = allMedia.filter((m) => {
    if (activeType === "photo") return m.type === "PHOTO";
    if (activeType === "video") return m.type === "VIDEO";
    return true;
  });

  const sections = [
    ...categories.map((c) => ({
      slug: c.slug,
      name: c.name,
      items: media.filter((m) => m.categoryId === c.id),
    })),
    { slug: "uncategorized", name: "More", items: media.filter((m) => !m.categoryId) },
  ].filter((s) => s.items.length > 0);

  const typeQuery = activeType ? `?type=${activeType}` : "";

  return (
    <div className="mx-auto max-w-5xl px-4">
      <Banner
        kicker="Photos & videos"
        title="Gallery"
        emphasis="What we have done together, in pictures and in motion."
      />

      {totalPhotos === 0 && totalVideos === 0 ? (
        <div className="border border-dashed border-line rounded-2xl p-5 text-center text-muted text-sm leading-relaxed mt-3">
          Photographs and videos from our programmes will appear here once the committee adds them
          through the admin area.
        </div>
      ) : (
        <>
          <TypeFilter
            basePath="/gallery"
            active={activeType}
            photoCount={totalPhotos}
            videoCount={totalVideos}
          />

          {sections.length === 0 ? (
            <div className="border border-dashed border-line rounded-2xl p-5 text-center text-muted text-sm leading-relaxed">
              {activeType === "photo" ? "No photos yet." : "No videos yet."}
            </div>
          ) : (
            <div className="space-y-10">
              {sections.map((section) => (
                <div key={section.slug}>
                  <div className="flex items-baseline justify-between mb-3">
                    <h2 className="font-display text-xl font-semibold">{section.name}</h2>
                    {section.items.length > PREVIEW_COUNT && (
                      <Link
                        href={`/gallery/${section.slug}${typeQuery}`}
                        className="text-[13px] font-semibold text-gold hover:underline whitespace-nowrap"
                      >
                        View more →
                      </Link>
                    )}
                  </div>
                  <MediaGrid
                    items={section.items.slice(0, PREVIEW_COUNT).map((m) => ({
                      id: m.id,
                      url: m.url,
                      caption: m.caption,
                      type: m.type,
                    }))}
                  />
                </div>
              ))}
            </div>
          )}
        </>
      )}

      <div className="h-8" />
    </div>
  );
}
