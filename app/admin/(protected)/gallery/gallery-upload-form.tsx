"use client";

import { useActionState, useState } from "react";
import { upload } from "@vercel/blob/client";
import { addGalleryMedia } from "@/lib/actions/gallery";

export function GalleryUploadForm() {
  const [state, formAction, pending] = useActionState(addGalleryMedia, undefined);
  const [url, setUrl] = useState("");
  const [mediaType, setMediaType] = useState<"PHOTO" | "VIDEO" | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadPct, setUploadPct] = useState(0);
  const [uploadError, setUploadError] = useState<string | null>(null);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);
    setUploading(true);
    setUploadPct(0);
    setUrl("");
    setMediaType(null);
    try {
      const result = await upload(file.name, file, {
        access: "public",
        handleUploadUrl: "/api/gallery-upload",
        onUploadProgress: ({ percentage }) => setUploadPct(percentage),
      });
      setUrl(result.url);
      setMediaType(file.type.startsWith("video/") ? "VIDEO" : "PHOTO");
    } catch (err) {
      setUploadError((err as Error).message || "Could not upload the file.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <form action={formAction} className="border border-line rounded-xl p-4 mb-6 max-w-md space-y-3">
      <input type="hidden" name="url" value={url} />
      <input type="hidden" name="mediaType" value={mediaType ?? ""} />

      <div>
        <label className="block text-[13px] font-semibold mb-1.5">Photo or video</label>
        {uploading && (
          <div className="text-[13px] text-muted mb-1.5">Uploading… {Math.round(uploadPct)}%</div>
        )}
        {url && !uploading && (
          <div className="text-[13px] text-ok font-semibold mb-1.5">
            {mediaType === "VIDEO" ? "Video" : "Photo"} uploaded ✓ — not saved yet. Click
            &ldquo;Add to gallery&rdquo; below to publish it.
          </div>
        )}
        <input
          type="file"
          accept="image/*,video/*"
          onChange={handleFileChange}
          disabled={uploading}
          className="w-full text-sm"
        />
        <p className="text-[12px] text-muted mt-1">
          The type is detected automatically from what you choose.
        </p>
        {uploadError && <p className="text-claret text-[12.5px] mt-1">{uploadError}</p>}
      </div>
      <div>
        <label className="block text-[13px] font-semibold mb-1.5">
          Caption <span className="text-muted font-normal">(optional)</span>
        </label>
        <input name="caption" className="w-full p-3 rounded-xl border border-line bg-card" />
      </div>
      {state?.error && <p className="text-claret text-sm">{state.error}</p>}
      <button
        type="submit"
        disabled={pending || uploading}
        className="px-4 py-2 rounded-full bg-navy text-white text-[13.5px] font-semibold disabled:opacity-60"
      >
        {uploading ? "Uploading…" : pending ? "Saving…" : "Add to gallery"}
      </button>
    </form>
  );
}
