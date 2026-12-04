"use client";

import { useActionState, useState } from "react";
import { uploadToCloudinary } from "@/lib/cloudinary-client";
import { saveRechargeEntry } from "@/lib/actions/recharge-room";

export function RechargeForm({
  entry,
}: {
  entry?: {
    id: string;
    title: string;
    language: string;
    section: string;
    description: string;
    audioUrl: string | null;
    published: boolean;
    isDefault: boolean;
  };
}) {
  const [state, formAction, pending] = useActionState(saveRechargeEntry, undefined);
  const [audioUrl, setAudioUrl] = useState(entry?.audioUrl ?? "");
  const [publicId, setPublicId] = useState("");
  const [uploading, setUploading] = useState(false);
  const [uploadPct, setUploadPct] = useState(0);
  const [uploadError, setUploadError] = useState<string | null>(null);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);
    setUploading(true);
    setUploadPct(0);
    try {
      const result = await uploadToCloudinary(file, "recharge-room", setUploadPct);
      setAudioUrl(result.url);
      setPublicId(result.publicId);
    } catch (err) {
      setUploadError((err as Error).message || "Could not upload the recording.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <form action={formAction} className="space-y-5 max-w-xl">
      {entry && <input type="hidden" name="id" value={entry.id} />}
      <input type="hidden" name="audioUrl" value={audioUrl} />
      <input type="hidden" name="publicId" value={publicId} />

      <div>
        <label className="block text-[13px] font-semibold mb-1.5">Title</label>
        <input
          name="title"
          required
          defaultValue={entry?.title}
          className="w-full p-3 rounded-xl border border-line bg-card"
        />
      </div>

      <div className="grid sm:grid-cols-2 gap-5">
        <div>
          <label className="block text-[13px] font-semibold mb-1.5">Section</label>
          <select
            name="section"
            defaultValue={entry?.section ?? "STUDY"}
            className="w-full p-3 rounded-xl border border-line bg-card"
          >
            <option value="STUDY">For study and quiet time</option>
            <option value="WORSHIP">For worship and praise</option>
          </select>
        </div>
        <div>
          <label className="block text-[13px] font-semibold mb-1.5">Category</label>
          <select
            name="language"
            defaultValue={entry?.language ?? "ENGLISH"}
            className="w-full p-3 rounded-xl border border-line bg-card"
          >
            <option value="LATIN">Latin</option>
            <option value="YORUBA">Yoruba</option>
            <option value="IGBO">Igbo</option>
            <option value="HAUSA">Hausa</option>
            <option value="ENGLISH">English</option>
          </select>
        </div>
      </div>

      <div>
        <label className="block text-[13px] font-semibold mb-1.5">
          Description <span className="text-muted font-normal">(one line — what it is, or which truth it carries)</span>
        </label>
        <input
          name="description"
          required
          defaultValue={entry?.description}
          className="w-full p-3 rounded-xl border border-line bg-card"
        />
      </div>

      <div className="border border-line rounded-xl p-4 space-y-2">
        <label className="block text-[13px] font-semibold mb-1.5">
          Upload recording{" "}
          <span className="text-muted font-normal">
            (musical/audio files only — only the ministry&rsquo;s own copyrighted-free material)
          </span>
        </label>
        {audioUrl && !uploading && (
          <div className="mb-2">
            <audio controls src={audioUrl} className="w-full mb-1.5" />
            <p className="text-[12.5px] text-ok font-semibold">
              Recording uploaded ✓ — this is not saved yet. Fill in the details below and click
              Save to publish it.
            </p>
          </div>
        )}
        {uploading && (
          <div className="text-[13px] text-muted mb-2">Uploading… {Math.round(uploadPct)}%</div>
        )}
        <input
          type="file"
          accept="audio/*"
          onChange={handleFileChange}
          disabled={uploading}
          className="block w-full text-[13px] text-ink file:mr-3 file:px-4 file:py-2.5 file:rounded-full file:border-0 file:bg-navy file:text-white file:font-semibold file:text-[13px] file:cursor-pointer hover:file:bg-navy/90 cursor-pointer disabled:opacity-60"
        />
        {uploadError && <p className="text-claret text-[12.5px] mt-1">{uploadError}</p>}
      </div>

      <label className="flex items-center gap-2.5">
        <input type="checkbox" name="published" defaultChecked={entry?.published ?? false} />
        <span className="text-[13.5px] font-semibold">Published (visible on the Recharge Room page)</span>
      </label>

      <label className="flex items-start gap-2.5 bg-soft border border-line rounded-xl p-3.5">
        <input
          type="checkbox"
          name="isDefault"
          defaultChecked={entry?.isDefault ?? false}
          className="mt-0.5"
        />
        <span className="text-[13.5px] font-semibold leading-snug">
          Set as the site&rsquo;s background song{" "}
          <span className="block text-muted font-normal text-[12.5px] mt-0.5">
            Plays automatically, on a loop, across the whole site (not the admin area). Only one
            entry can be the background song at a time — checking this unchecks any other. Must
            also be published.
          </span>
        </span>
      </label>

      {state?.error && <p className="text-claret text-sm">{state.error}</p>}

      <button
        type="submit"
        disabled={pending || uploading}
        className="px-5 py-3 rounded-full bg-navy text-white font-semibold text-[14.5px] disabled:opacity-60"
      >
        {uploading ? "Uploading…" : pending ? "Saving…" : "Save"}
      </button>
    </form>
  );
}
