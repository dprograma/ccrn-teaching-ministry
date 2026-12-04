import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { Banner } from "@/components/ui/banner";
import { MediaGrid } from "./media-galleries";

export const metadata: Metadata = { title: "Gallery" };
export const dynamic = "force-dynamic";

const PREVIEW_COUNT = 6;

export default async function GalleryPage() {
  let sections: { slug: string; name: string; items: Awaited<ReturnType<typeof prisma.newsPhoto.findMany>> }[] = [];
  try {
    const [categories, media] = await Promise.all([
      prisma.galleryCategory.findMany({ orderBy: { position: "asc" } }),
      prisma.newsPhoto.findMany({ orderBy: { position: "asc" } }),
    ]);
    sections = [
      ...categories.map((c) => ({
        slug: c.slug,
        name: c.name,
        items: media.filter((m) => m.categoryId === c.id),
      })),
      { slug: "uncategorized", name: "More", items: media.filter((m) => !m.categoryId) },
    ].filter((s) => s.items.length > 0);
  } catch {
    // The gallery degrades gracefully if the database isn't connected yet.
  }

  return (
    <div className="mx-auto max-w-5xl px-4">
      <Banner
        kicker="Photos & videos"
        title="Gallery"
        emphasis="What we have done together, in pictures and in motion."
      />

      {sections.length === 0 ? (
        <div className="border border-dashed border-line rounded-2xl p-5 text-center text-muted text-sm leading-relaxed mt-3">
          Photographs and videos from our programmes will appear here once the committee adds them
          through the admin area.
        </div>
      ) : (
        <div className="mt-3 space-y-10">
          {sections.map((section) => (
            <div key={section.slug}>
              <div className="flex items-baseline justify-between mb-3">
                <h2 className="font-display text-xl font-semibold">{section.name}</h2>
                {section.items.length > PREVIEW_COUNT && (
                  <Link
                    href={`/gallery/${section.slug}`}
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

      <div className="h-8" />
    </div>
  );
}
