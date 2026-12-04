import { prisma } from "@/lib/db";
import { deleteGalleryMedia } from "@/lib/actions/gallery";
import { DeleteButton } from "@/components/admin/delete-button";
import { GalleryUploadForm } from "./gallery-upload-form";
import { CategoryForm } from "./category-form";
import { CategoryRow } from "./category-row";
import { MoveCategorySelect } from "./move-category-select";

export const dynamic = "force-dynamic";

export default async function AdminGalleryPage() {
  const [categories, media] = await Promise.all([
    prisma.galleryCategory.findMany({ orderBy: { position: "asc" } }),
    prisma.newsPhoto.findMany({ orderBy: { position: "asc" } }),
  ]);

  const countByCategory = new Map<string, number>();
  for (const m of media) {
    if (m.categoryId) countByCategory.set(m.categoryId, (countByCategory.get(m.categoryId) ?? 0) + 1);
  }

  const groups = [
    ...categories.map((c) => ({
      id: c.id,
      name: c.name,
      items: media.filter((m) => m.categoryId === c.id),
    })),
    { id: null, name: "Uncategorized", items: media.filter((m) => !m.categoryId) },
  ].filter((g) => g.items.length > 0 || g.id !== null);

  return (
    <div>
      <h1 className="font-display text-2xl font-semibold mb-1">Gallery</h1>
      <p className="text-muted text-sm mb-5 max-w-xl">
        Photos and videos added here appear on the public Gallery page, grouped into the
        categories below.
      </p>

      <h2 className="font-display text-lg font-semibold mb-2">Categories</h2>
      <div className="space-y-2 mb-3">
        {categories.map((c) => (
          <CategoryRow key={c.id} category={c} count={countByCategory.get(c.id) ?? 0} />
        ))}
        {categories.length === 0 && (
          <p className="text-muted text-sm">No categories yet — add one below.</p>
        )}
      </div>
      <div className="mb-6">
        <CategoryForm />
      </div>

      <h2 className="font-display text-lg font-semibold mb-2">Upload</h2>
      <GalleryUploadForm categories={categories} />

      {media.length === 0 && <p className="text-muted text-sm">Nothing yet.</p>}

      <div className="space-y-7">
        {groups.map((group) => (
          <div key={group.id ?? "uncategorized"}>
            <h3 className="text-[11.5px] font-bold tracking-[0.1em] uppercase text-muted mb-2">
              {group.name} ({group.items.length})
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {group.items.map((m) => (
                <div key={m.id} className="border border-line rounded-xl overflow-hidden bg-card">
                  <div className="relative">
                    {m.type === "VIDEO" ? (
                      <video src={m.url} className="w-full aspect-square object-cover" muted playsInline />
                    ) : (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={m.url} alt={m.caption ?? ""} className="w-full aspect-square object-cover" />
                    )}
                    {m.type === "VIDEO" && (
                      <span className="absolute top-1.5 left-1.5 text-[10px] font-bold tracking-[0.08em] uppercase px-2 py-0.5 rounded-full bg-navy/80 text-white">
                        Video
                      </span>
                    )}
                  </div>
                  <div className="p-2 space-y-1.5">
                    <span className="block text-[11.5px] text-muted truncate">{m.caption ?? "—"}</span>
                    <MoveCategorySelect mediaId={m.id} categoryId={m.categoryId} categories={categories} />
                    <div className="flex justify-end">
                      <DeleteButton action={deleteGalleryMedia.bind(null, m.id)} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
