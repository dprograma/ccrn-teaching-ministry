import Link from "next/link";
import { prisma } from "@/lib/db";
import { deleteTeacherModule } from "@/lib/actions/teacher-modules";
import { DeleteButton } from "@/components/admin/delete-button";

export const dynamic = "force-dynamic";

export default async function AdminTeacherModulesPage() {
  const modules = await prisma.teacherModule.findMany({ orderBy: { position: "asc" } });

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <h1 className="font-display text-2xl font-semibold">Teach the Teacher — Modules</h1>
        <Link
          href="/admin/teacher-modules/new"
          className="px-4 py-2 rounded-full bg-navy text-white text-[13.5px] font-semibold"
        >
          + New module
        </Link>
      </div>
      <p className="text-muted text-sm mb-5 max-w-xl">
        These modules are added after the ministry&rsquo;s nine existing modules on the public
        page — those stay exactly as they are.
      </p>

      {modules.length === 0 && <p className="text-muted text-sm">Nothing yet.</p>}

      <div className="space-y-2.5">
        {modules.map((m, i) => (
          <div
            key={m.id}
            className="flex items-center gap-3 bg-card border border-line rounded-xl p-3.5"
          >
            <div className="min-w-0 flex-1">
              <div className="font-semibold text-[15px] truncate">
                Module {10 + i} · {m.title}
              </div>
              <div className="text-[12px] text-muted mt-0.5">
                {m.level} ·{" "}
                <span className={m.published ? "text-ok" : "text-claret"}>
                  {m.published ? "Published" : "Unpublished"}
                </span>
              </div>
            </div>
            <Link
              href={`/admin/teacher-modules/${m.id}`}
              className="px-3 py-1.5 rounded-full bg-soft text-[12.5px] font-semibold"
            >
              Edit
            </Link>
            <DeleteButton action={deleteTeacherModule.bind(null, m.id)} />
          </div>
        ))}
      </div>
    </div>
  );
}
