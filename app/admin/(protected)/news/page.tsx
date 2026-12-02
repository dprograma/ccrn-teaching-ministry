import Link from "next/link";
import { prisma } from "@/lib/db";
import { deleteNewsItem } from "@/lib/actions/news-items";
import { DeleteButton } from "@/components/admin/delete-button";

export const dynamic = "force-dynamic";

export default async function AdminNewsPage() {
  const items = await prisma.newsItem.findMany({ orderBy: { position: "asc" } });

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <h1 className="font-display text-2xl font-semibold">News</h1>
        <Link
          href="/admin/news/new"
          className="px-4 py-2 rounded-full bg-navy text-white text-[13.5px] font-semibold"
        >
          + New announcement
        </Link>
      </div>
      <p className="text-muted text-sm mb-5 max-w-xl">
        These announcements are added after the ministry&rsquo;s existing ones on the public News
        page — those stay exactly as they are. Photos and videos are managed separately, from the
        Gallery page.
      </p>

      {items.length === 0 && <p className="text-muted text-sm">Nothing yet.</p>}

      <div className="space-y-2.5">
        {items.map((n) => (
          <div
            key={n.id}
            className="flex items-center gap-3 bg-card border border-line rounded-xl p-3.5"
          >
            <div className="min-w-0 flex-1">
              <div className="font-semibold text-[15px] truncate">{n.title}</div>
              <div className="text-[12px] text-muted mt-0.5">
                {n.kicker} · {n.metaText} ·{" "}
                <span className={n.published ? "text-ok" : "text-claret"}>
                  {n.published ? "Published" : "Unpublished"}
                </span>
              </div>
            </div>
            <Link
              href={`/admin/news/${n.id}`}
              className="px-3 py-1.5 rounded-full bg-soft text-[12.5px] font-semibold"
            >
              Edit
            </Link>
            <DeleteButton action={deleteNewsItem.bind(null, n.id)} />
          </div>
        ))}
      </div>
    </div>
  );
}
