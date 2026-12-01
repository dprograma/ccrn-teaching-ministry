import type { Metadata } from "next";
import { SITE } from "@/lib/content/curriculum";
import { prisma } from "@/lib/db";
import { Banner } from "@/components/ui/banner";
import { NewsGalleries } from "./news-galleries";

export const metadata: Metadata = { title: "News" };
export const dynamic = "force-dynamic";

export default async function NewsPage() {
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
        kicker="News · Events · Announcements"
        title="The Vineyard"
        emphasis="What is coming up in the ministry, and what we have done together."
      />

      <div className="grid sm:grid-cols-2 gap-4 mb-4">
        {SITE.news.map((n) => (
          <div key={n.t} className="bg-card border border-line rounded-2xl p-[17px]">
            <div className="flex items-center gap-2 mb-1.5 flex-wrap">
              <span
                className={`text-[10.5px] font-bold tracking-[0.11em] uppercase px-2.5 py-1 rounded-full bg-soft ${
                  n.tag === "soon" ? "text-claret" : "text-gold"
                }`}
              >
                {n.k}
              </span>
              <span className="text-[12.5px] text-muted font-semibold">{n.d}</span>
            </div>
            <h3 className="text-[19px] mb-1.5 leading-tight font-display font-semibold">{n.t}</h3>
            <p className="font-serif text-base leading-relaxed m-0">{n.b}</p>
          </div>
        ))}
      </div>

      <h2 className="text-[11.5px] font-bold tracking-[0.14em] uppercase text-muted mt-7 mb-2.5 pb-1.5 border-b border-line">
        Photos & videos
      </h2>
      <NewsGalleries photos={photos} videos={videos} />

      <div className="h-8" />
    </div>
  );
}
