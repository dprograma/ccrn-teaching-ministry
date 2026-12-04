import Link from "next/link";

export function TypeFilter({
  basePath,
  active,
  photoCount,
  videoCount,
}: {
  basePath: string;
  active?: "photo" | "video";
  photoCount: number;
  videoCount: number;
}) {
  if (photoCount === 0 || videoCount === 0) return null;

  const pillClass = (isActive: boolean) =>
    `px-4 py-2 rounded-full text-[13px] font-semibold border transition-colors ${
      isActive ? "bg-navy text-white border-navy" : "bg-card border-line text-ink hover:bg-soft"
    }`;

  return (
    <div className="flex gap-2 mb-4 flex-wrap">
      <Link href={basePath} className={pillClass(!active)}>
        All
      </Link>
      <Link href={`${basePath}?type=photo`} className={pillClass(active === "photo")}>
        Photos ({photoCount})
      </Link>
      <Link href={`${basePath}?type=video`} className={pillClass(active === "video")}>
        Videos ({videoCount})
      </Link>
    </div>
  );
}
