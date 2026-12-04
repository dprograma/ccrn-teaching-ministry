"use client";

import { useActionState, useState } from "react";
import { upload } from "@vercel/blob/client";
import { addGalleryMedia } from "@/lib/actions/gallery";

const MAX_FILES = 20;
const MAX_IMAGE_BYTES = 15 * 1024 * 1024; // 15 MB per photo
const MAX_VIDEO_BYTES = 200 * 1024 * 1024; // 200 MB per video

type UploadedItem = { url: string; mediaType: "PHOTO" | "VIDEO" };

export function GalleryUploadForm({ categories }: { categories: { id: string; name: string }[] }) {
  const [state, formAction, pending] = useActionState(addGalleryMedia, undefined);
  const [items, setItems] = useState<UploadedItem[]>([]);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState<{ done: number; total: number; pct: number } | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  async function handleFilesChange(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    setUploadError(null);
    setItems([]);

    if (files.length > MAX_FILES) {
      setUploadError(`Please choose at most ${MAX_FILES} files at a time (you chose ${files.length}).`);
      e.target.value = "";
      return;
    }
    for (const file of files) {
      const isVideo = file.type.startsWith("video/");
      const limit = isVideo ? MAX_VIDEO_BYTES : MAX_IMAGE_BYTES;
      if (file.size > limit) {
        setUploadError(
          `"${file.name}" is too large (${(file.size / 1024 / 1024).toFixed(1)} MB). ${
            isVideo ? "Videos" : "Photos"
          } must be under ${Math.round(limit / 1024 / 1024)} MB.`,
        );
        e.target.value = "";
        return;
      }
    }

    setUploading(true);
    setProgress({ done: 0, total: files.length, pct: 0 });
    const uploaded: UploadedItem[] = [];
    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const result = await upload(file.name, file, {
          access: "public",
          handleUploadUrl: "/api/gallery-upload",
          onUploadProgress: ({ percentage }) =>
            setProgress({ done: i, total: files.length, pct: percentage }),
        });
        uploaded.push({ url: result.url, mediaType: file.type.startsWith("video/") ? "VIDEO" : "PHOTO" });
        setProgress({ done: i + 1, total: files.length, pct: 0 });
      }
      setItems(uploaded);
    } catch (err) {
      setUploadError((err as Error).message || "Could not upload one of the files.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <form action={formAction} className="border border-line rounded-xl p-4 mb-6 space-y-3">
      <input type="hidden" name="items" value={JSON.stringify(items)} />

      <div>
        <label className="block text-[13px] font-semibold mb-1.5">Photos or videos</label>
        {uploading && progress && (
          <div className="text-[13px] text-muted mb-1.5">
            Uploading file {progress.done + 1} of {progress.total}… {Math.round(progress.pct)}%
          </div>
        )}
        {items.length > 0 && !uploading && (
          <div className="text-[13px] text-ok font-semibold mb-1.5">
            {items.length} file{items.length === 1 ? "" : "s"} uploaded ✓ — not saved yet. Click
            &ldquo;Add to gallery&rdquo; below to publish {items.length === 1 ? "it" : "them"}.
          </div>
        )}
        <input
          type="file"
          accept="image/*,video/*"
          multiple
          onChange={handleFilesChange}
          disabled={uploading}
          className="block w-full text-[13px] text-ink file:mr-3 file:px-4 file:py-2.5 file:rounded-full file:border-0 file:bg-navy file:text-white file:font-semibold file:text-[13px] file:cursor-pointer hover:file:bg-navy/90 cursor-pointer disabled:opacity-60"
        />
        <p className="text-[12px] text-muted mt-1">
          Select up to {MAX_FILES} files at once — photos up to {MAX_IMAGE_BYTES / 1024 / 1024} MB,
          videos up to {MAX_VIDEO_BYTES / 1024 / 1024} MB each. Type is detected automatically.
        </p>
        {uploadError && <p className="text-claret text-[12.5px] mt-1">{uploadError}</p>}
      </div>

      <div className="grid sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-[13px] font-semibold mb-1.5">
            Category <span className="text-muted font-normal">(optional)</span>
          </label>
          <select
            name="categoryId"
            defaultValue=""
            className="w-full p-3 rounded-xl border border-line bg-card"
          >
            <option value="">Uncategorized</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-[13px] font-semibold mb-1.5">
            Caption <span className="text-muted font-normal">(optional, applied to all)</span>
          </label>
          <input name="caption" className="w-full p-3 rounded-xl border border-line bg-card" />
        </div>
      </div>

      {state?.error && <p className="text-claret text-sm">{state.error}</p>}

      <button
        type="submit"
        disabled={pending || uploading || items.length === 0}
        className="px-4 py-2.5 rounded-full bg-navy text-white text-[13.5px] font-semibold disabled:opacity-60"
      >
        {uploading ? "Uploading…" : pending ? "Saving…" : "Add to gallery"}
      </button>
    </form>
  );
}
