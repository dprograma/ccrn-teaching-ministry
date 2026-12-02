import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { findTrack, formatRef } from "@/lib/content/curriculum";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

const TRACK_COLORS = ["#13294B", "#8C2F39", "#1E6B5B", "#6B3F8C"];

function parse(p: { n: string; week: string }) {
  const track = findTrack(Number(p.n));
  const wi = Number(p.week);
  const week = track?.w[wi];
  return { track, week, wi };
}

async function findDbWeek(trackId: string, weekId: string) {
  try {
    const track = await prisma.schoolTrackEntry.findFirst({
      where: { id: trackId, published: true },
      include: { weeks: { orderBy: { position: "asc" } } },
    });
    if (!track) return null;
    const weekIndex = track.weeks.findIndex((w) => w.id === weekId);
    if (weekIndex === -1) return null;
    const week = await prisma.schoolWeekEntry.findUnique({
      where: { id: weekId },
      include: { classes: { orderBy: { position: "asc" } } },
    });
    if (!week) return null;
    return { track, week, weekIndex };
  } catch {
    return null;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ n: string; week: string }>;
}): Promise<Metadata> {
  const p = await params;
  const { week } = parse(p);
  if (week) return { title: week.t };
  const dbResult = await findDbWeek(p.n, p.week);
  return { title: dbResult?.week.title ?? "Week" };
}

export default async function WeekPage({
  params,
}: {
  params: Promise<{ n: string; week: string }>;
}) {
  const p = await params;
  const { track, week, wi } = parse(p);

  if (!track || !week) {
    const dbResult = await findDbWeek(p.n, p.week);
    if (!dbResult) notFound();
    const { track: dbTrack, week: dbWeek, weekIndex } = dbResult;
    const prev = weekIndex > 0 ? dbTrack.weeks[weekIndex - 1] : null;
    const next = weekIndex < dbTrack.weeks.length - 1 ? dbTrack.weeks[weekIndex + 1] : null;

    return (
      <div className="mx-auto max-w-4xl px-4">
        <div className="mt-4 mb-1.5">
          <div className="text-[11px] font-bold tracking-[0.14em] uppercase text-gold">
            {dbTrack.name} · Week {weekIndex + 1} of {dbTrack.weeks.length}
          </div>
          <h1 className="text-[28px] leading-[1.12] mt-1.5 font-display font-semibold tracking-tight">
            {dbWeek.title}
          </h1>
        </div>

        {dbWeek.classes.length === 0 && (
          <p className="text-muted text-sm mt-4">
            Classes will appear here once the committee adds them from the admin area.
          </p>
        )}

        <div className="grid sm:grid-cols-2 gap-2.5 mt-4">
          {dbWeek.classes.map((cl, i) => (
            <div
              key={cl.id}
              className={`flex gap-3 items-start rounded-2xl p-3.5 px-4 border ${
                cl.truthThatSetsFree ? "border-claret bg-soft" : "border-line bg-card"
              }`}
            >
              <span className="w-7 h-7 rounded-lg border-2 border-line grid place-items-center text-[12.5px] font-bold text-muted shrink-0 mt-0.5">
                {i + 1}
              </span>
              <div>
                {cl.truthThatSetsFree && (
                  <div className="text-[10.5px] font-bold tracking-[0.12em] uppercase text-claret mb-0.5">
                    Truth That Sets Free
                  </div>
                )}
                <div className={`font-semibold text-[15.5px] leading-snug ${cl.truthThatSetsFree ? "text-claret" : ""}`}>
                  {cl.title}
                </div>
                <div className="font-display text-sm font-semibold text-gold mt-0.5">
                  {formatRef(cl.scripture)}
                </div>
                <div className="font-serif text-[15px] leading-snug text-muted mt-0.5">{cl.description}</div>
              </div>
            </div>
          ))}
        </div>

        <div className="flex gap-2.5 flex-wrap my-5">
          {prev && (
            <Link
              href={`/school/track/${dbTrack.id}/${prev.id}`}
              className="flex-1 min-w-[140px] text-center px-4 py-3 rounded-full bg-soft font-semibold text-sm"
            >
              ‹ {prev.title}
            </Link>
          )}
          {next && (
            <Link
              href={`/school/track/${dbTrack.id}/${next.id}`}
              className="flex-1 min-w-[140px] text-center px-4 py-3 rounded-full bg-soft font-semibold text-sm"
            >
              {next.title} ›
            </Link>
          )}
        </div>
      </div>
    );
  }

  const accent = TRACK_COLORS[(track.n - 1) % TRACK_COLORS.length];
  const prev = wi > 0 ? wi - 1 : null;
  const next = wi < track.weeks - 1 ? wi + 1 : null;

  return (
    <div className="mx-auto max-w-4xl px-4">
      <div className="mt-4 mb-1.5">
        <div className="text-[11px] font-bold tracking-[0.14em] uppercase" style={{ color: accent }}>
          {track.name} · Week {wi + 1} of {track.weeks}
        </div>
        <h1 className="text-[28px] leading-[1.12] mt-1.5 font-display font-semibold tracking-tight">
          {week.t}
        </h1>
      </div>

      <div className="flex gap-2.5 items-start border-l-[3px] border-claret bg-soft rounded-r-xl p-3 px-3.5 my-3.5 text-[14.5px] leading-snug">
        <b className="text-claret">Syllabus, not the full lesson.</b> The teaching is given live
        in the ministry&rsquo;s training sessions.
      </div>
      <p className="text-muted text-sm mt-2.5 mb-4">
        Seven classes this week.
      </p>

      <div className="grid sm:grid-cols-2 gap-2.5">
        {week.c.map((cl, i) => {
          const isTsf = cl[0].startsWith("TRUTH THAT SETS FREE");
          const title = isTsf ? cl[0].replace("TRUTH THAT SETS FREE: ", "") : cl[0];
          return (
            <div
              key={i}
              className={`flex gap-3 items-start rounded-2xl p-3.5 px-4 border ${
                isTsf ? "border-claret bg-soft" : "border-line bg-card"
              }`}
            >
              <span className="w-7 h-7 rounded-lg border-2 border-line grid place-items-center text-[12.5px] font-bold text-muted shrink-0 mt-0.5">
                {i + 1}
              </span>
              <div>
                {isTsf && (
                  <div className="text-[10.5px] font-bold tracking-[0.12em] uppercase text-claret mb-0.5">
                    Truth That Sets Free
                  </div>
                )}
                <div className={`font-semibold text-[15.5px] leading-snug ${isTsf ? "text-claret" : ""}`}>
                  {title}
                </div>
                <div className="font-display text-sm font-semibold text-gold mt-0.5">
                  {formatRef(cl[1])}
                </div>
                <div className="font-serif text-[15px] leading-snug text-muted mt-0.5">{cl[2]}</div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex gap-2.5 flex-wrap my-5">
        {prev !== null && (
          <Link
            href={`/school/track/${track.n}/${prev}`}
            className="flex-1 min-w-[140px] text-center px-4 py-3 rounded-full bg-soft font-semibold text-sm"
          >
            ‹ Week {prev + 1}
          </Link>
        )}
        {next !== null && (
          <Link
            href={`/school/track/${track.n}/${next}`}
            className="flex-1 min-w-[140px] text-center px-4 py-3 rounded-full bg-soft font-semibold text-sm"
          >
            Week {next + 1} ›
          </Link>
        )}
      </div>
    </div>
  );
}
