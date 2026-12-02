import Link from "next/link";
import { prisma } from "@/lib/db";
import { deleteQaEntry } from "@/lib/actions/qa-entries";
import { DeleteButton } from "@/components/admin/delete-button";

export const dynamic = "force-dynamic";

export default async function AdminQaPage() {
  const entries = await prisma.qaEntry.findMany({ orderBy: [{ category: "asc" }, { position: "asc" }] });

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <h1 className="font-display text-2xl font-semibold">Q &amp; A</h1>
        <Link
          href="/admin/qa/new"
          className="px-4 py-2 rounded-full bg-navy text-white text-[13.5px] font-semibold"
        >
          + New Q&amp;A
        </Link>
      </div>
      <p className="text-muted text-sm mb-5 max-w-xl">
        Entries here join the matching category on the public page (by category name), or start a
        new category group at the bottom if the name doesn&rsquo;t match an existing one. The
        ministry&rsquo;s existing questions and categories stay exactly as they are.
      </p>

      {entries.length === 0 && <p className="text-muted text-sm">Nothing yet.</p>}

      <div className="space-y-2.5">
        {entries.map((e) => (
          <div
            key={e.id}
            className="flex items-center gap-3 bg-card border border-line rounded-xl p-3.5"
          >
            <div className="min-w-0 flex-1">
              <div className="font-semibold text-[15px] truncate">{e.question}</div>
              <div className="text-[12px] text-muted mt-0.5">
                {e.category} ·{" "}
                <span className={e.published ? "text-ok" : "text-claret"}>
                  {e.published ? "Published" : "Unpublished"}
                </span>
              </div>
            </div>
            <Link
              href={`/admin/qa/${e.id}`}
              className="px-3 py-1.5 rounded-full bg-soft text-[12.5px] font-semibold"
            >
              Edit
            </Link>
            <DeleteButton action={deleteQaEntry.bind(null, e.id)} />
          </div>
        ))}
      </div>
    </div>
  );
}
