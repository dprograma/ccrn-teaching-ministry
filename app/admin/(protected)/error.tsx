"use client";

export default function AdminError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="max-w-md">
      <h1 className="font-display text-2xl font-semibold mb-2">Something went wrong</h1>
      <p className="text-muted text-sm mb-5 leading-relaxed">
        {error.message || "An unexpected error occurred."}
      </p>
      <button
        onClick={() => reset()}
        className="px-4 py-2 rounded-full bg-navy text-white text-[13.5px] font-semibold"
      >
        Try again
      </button>
    </div>
  );
}
