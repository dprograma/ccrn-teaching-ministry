import { prisma } from "@/lib/db";
import { addNewsPhoto, deleteNewsPhoto } from "@/lib/actions/news-photos";

export const dynamic = "force-dynamic";

export default async function AdminNewsPage() {
  const media = await prisma.newsPhoto.findMany({ orderBy: { position: "asc" } });

  return (
    <div>
      <h1 className="font-display text-2xl font-semibold mb-5">News photos & videos</h1>

      <form action={addNewsPhoto} className="border border-line rounded-xl p-4 mb-6 max-w-md space-y-3">
        <div>
          <label className="block text-[13px] font-semibold mb-1.5">Photo or video</label>
          <input
            type="file"
            name="photo"
            accept="image/*,video/*"
            required
            className="w-full text-sm"
          />
          <p className="text-[12px] text-muted mt-1">
            The type is detected automatically from what you choose.
          </p>
        </div>
        <div>
          <label className="block text-[13px] font-semibold mb-1.5">
            Caption <span className="text-muted font-normal">(optional)</span>
          </label>
          <input name="caption" className="w-full p-3 rounded-xl border border-line bg-card" />
        </div>
        <button
          type="submit"
          className="px-4 py-2 rounded-full bg-navy text-white text-[13.5px] font-semibold"
        >
          Upload
        </button>
      </form>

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
              <form
                action={async () => {
                  "use server";
                  await deleteNewsPhoto(m.id);
                }}
              >
                <button className="text-[11.5px] font-semibold text-claret">Delete</button>
              </form>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
