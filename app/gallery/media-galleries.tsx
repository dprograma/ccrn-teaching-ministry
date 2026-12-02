"use client";

import { useEffect, useMemo, useState } from "react";

type MediaItem = {
  id: string;
  url: string;
  caption: string | null;
};

function GridItem({ item, onOpen, kind }: { item: MediaItem; onOpen: () => void; kind: "photo" | "video" }) {
  return (
    <button
      onClick={onOpen}
      className="group relative rounded-xl overflow-hidden border border-line bg-card text-left transition-shadow duration-150 hover:shadow-md"
    >
      {kind === "video" ? (
        <video
          src={item.url}
          className="w-full aspect-square object-cover"
          muted
          playsInline
          preload="metadata"
        />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={item.url}
          alt={item.caption ?? ""}
          className="w-full aspect-square object-cover transition-transform duration-200 group-hover:scale-105"
        />
      )}
      {kind === "video" && (
        <span className="absolute inset-0 grid place-items-center bg-navy/10 transition-colors group-hover:bg-navy/20">
          <span className="w-10 h-10 rounded-full bg-white/90 grid place-items-center shadow">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="var(--navy)">
              <path d="M7 5l12 7-12 7z" />
            </svg>
          </span>
        </span>
      )}
      {item.caption && (
        <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-navy/80 to-transparent text-white text-[11px] px-2 pt-4 pb-1.5 truncate opacity-0 group-hover:opacity-100 transition-opacity">
          {item.caption}
        </span>
      )}
    </button>
  );
}

function Lightbox({
  items,
  kind,
  index,
  onClose,
  onNavigate,
}: {
  items: MediaItem[];
  kind: "photo" | "video";
  index: number;
  onClose: () => void;
  onNavigate: (i: number) => void;
}) {
  const item = items[index];

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") onNavigate((index + 1) % items.length);
      if (e.key === "ArrowLeft") onNavigate((index - 1 + items.length) % items.length);
    }
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [index, items.length, onClose, onNavigate]);

  if (!item) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-navy/80" onClick={onClose} aria-hidden="true" />
      <div className="relative max-w-3xl w-full">
        <button
          onClick={onClose}
          aria-label="Close"
          className="absolute -top-11 right-0 w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white grid place-items-center"
        >
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>

        {items.length > 1 && (
          <>
            <button
              onClick={() => onNavigate((index - 1 + items.length) % items.length)}
              aria-label="Previous"
              className="absolute left-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white grid place-items-center"
            >
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M15 6l-6 6 6 6" />
              </svg>
            </button>
            <button
              onClick={() => onNavigate((index + 1) % items.length)}
              aria-label="Next"
              className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white grid place-items-center"
            >
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 6l6 6-6 6" />
              </svg>
            </button>
          </>
        )}

        <div className="bg-card rounded-2xl overflow-hidden">
          {kind === "video" ? (
            <video src={item.url} controls autoPlay className="w-full max-h-[75vh]" />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={item.url} alt={item.caption ?? ""} className="w-full max-h-[75vh] object-contain bg-ink" />
          )}
          {item.caption && (
            <div className="px-4 py-3 text-[13.5px] text-ink border-t border-line">{item.caption}</div>
          )}
        </div>
      </div>
    </div>
  );
}

export function MediaGalleries({ photos, videos }: { photos: MediaItem[]; videos: MediaItem[] }) {
  const [tab, setTab] = useState<"photos" | "videos">(photos.length > 0 ? "photos" : "videos");
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const items = useMemo(() => (tab === "photos" ? photos : videos), [tab, photos, videos]);

  if (photos.length === 0 && videos.length === 0) {
    return (
      <div className="border border-dashed border-line rounded-2xl p-5 text-center text-muted text-sm leading-relaxed mt-3">
        Photographs and videos from our programmes will appear here once the committee adds them
        through the admin area.
      </div>
    );
  }

  return (
    <div className="mt-3">
      <div className="flex gap-2 mb-4">
        {photos.length > 0 && (
          <button
            onClick={() => setTab("photos")}
            className={`px-4 py-2 rounded-full text-[13px] font-semibold border transition-colors ${
              tab === "photos" ? "bg-navy text-white border-navy" : "bg-card border-line text-ink hover:bg-soft"
            }`}
          >
            Photos ({photos.length})
          </button>
        )}
        {videos.length > 0 && (
          <button
            onClick={() => setTab("videos")}
            className={`px-4 py-2 rounded-full text-[13px] font-semibold border transition-colors ${
              tab === "videos" ? "bg-navy text-white border-navy" : "bg-card border-line text-ink hover:bg-soft"
            }`}
          >
            Videos ({videos.length})
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
        {items.map((item, i) => (
          <GridItem
            key={item.id}
            item={item}
            kind={tab === "photos" ? "photo" : "video"}
            onOpen={() => setOpenIndex(i)}
          />
        ))}
      </div>

      {openIndex !== null && (
        <Lightbox
          items={items}
          kind={tab === "photos" ? "photo" : "video"}
          index={openIndex}
          onClose={() => setOpenIndex(null)}
          onNavigate={setOpenIndex}
        />
      )}
    </div>
  );
}
