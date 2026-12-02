import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { Banner } from "@/components/ui/banner";
import { MediaGalleries } from "./media-galleries";

export const metadata: Metadata = { title: "Gallery" };
export const dynamic = "force-dynamic";

export default async function GalleryPage() {
  let media: Awaited<ReturnType<typeof prisma.newsPhoto.findMany>> = [];
  try {
    media = await prisma.newsPhoto.findMany({ orderBy: { position: "asc" } });
  } catch {
    // The gallery degrades gracefully if the database isn't connected yet.
  }

  const photos = media.filter((m) => m.type === "PHOTO");
  const videos = media.filter((m) => m.type === "VIDEO");

  return (
    <div className="mx-auto max-w-5xl px-4">
      <Banner
        kicker="Photos & videos"
        title="Gallery"
        emphasis="What we have done together, in pictures and in motion."
      />

      <MediaGalleries photos={photos} videos={videos} />

      <div className="h-8" />
    </div>
  );
}
