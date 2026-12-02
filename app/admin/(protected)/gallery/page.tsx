import { prisma } from "@/lib/db";
import { deleteGalleryMedia } from "@/lib/actions/gallery";
import { DeleteButton } from "@/components/admin/delete-button";
import { GalleryUploadForm } from "./gallery-upload-form";

export const dynamic = "force-dynamic";

export default async function AdminGalleryPage() {
  const media = await prisma.newsPhoto.findMany({ orderBy: { position: "asc" } });

  return (
    <div>
      <h1 className="font-display text-2xl font-semibold mb-5">Gallery</h1>
      <p className="text-muted text-sm mb-5 max-w-xl">
        Photos and videos added here appear on the public Gallery page.
      </p>

      <GalleryUploadForm />

      {media.length === 0 && <p className="text-muted text-sm">Nothing yet.</p>}

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {media.map((m) => (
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
            <div className="p-2 flex items-center justify-between gap-2">
              <span className="text-[11.5px] text-muted truncate">{m.caption ?? "—"}</span>
              <DeleteButton action={deleteGalleryMedia.bind(null, m.id)} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
