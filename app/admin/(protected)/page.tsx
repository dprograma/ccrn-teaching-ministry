import Link from "next/link";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

async function counts() {
  try {
    const [pastTalks, selah, photos, teachers, upcomingTalks, teacherModules, qaEntries, schoolTracks, newsItems, contactMessages] = await Promise.all([
      prisma.teaching.count(),
      prisma.selahEntry.count(),
      prisma.newsPhoto.count(),
      prisma.teacher.count(),
      prisma.talkAssignment.count(),
      prisma.teacherModule.count(),
      prisma.qaEntry.count(),
      prisma.schoolTrackEntry.count(),
      prisma.newsItem.count(),
      prisma.contactMessage.count({ where: { status: "NEW" } }),
    ]);
    return { pastTalks, selah, photos, teachers, upcomingTalks, teacherModules, qaEntries, schoolTracks, newsItems, contactMessages, ok: true as const };
  } catch {
    return {
      pastTalks: 0,
      selah: 0,
      photos: 0,
      teachers: 0,
      upcomingTalks: 0,
      teacherModules: 0,
      qaEntries: 0,
      schoolTracks: 0,
      newsItems: 0,
      contactMessages: 0,
      ok: false as const,
    };
  }
}

export default async function AdminDashboard() {
  const c = await counts();

  const tiles = [
    { href: "/admin/past-talks", label: "Past Talks", count: c.pastTalks },
    { href: "/admin/upcoming-talks", label: "Upcoming Talks", count: c.upcomingTalks },
    { href: "/admin/teachers", label: "Teach the Teacher roster", count: c.teachers },
    { href: "/admin/teacher-modules", label: "Teach the Teacher modules", count: c.teacherModules },
    { href: "/admin/qa", label: "Q & A entries", count: c.qaEntries },
    { href: "/admin/school-tracks", label: "School of the Word tracks", count: c.schoolTracks },
    { href: "/admin/recharge-room", label: "Recharge Room entries", count: c.selah },
    { href: "/admin/gallery", label: "Gallery media", count: c.photos },
    { href: "/admin/news", label: "News announcements", count: c.newsItems },
    { href: "/admin/contact", label: "New contact messages", count: c.contactMessages },
  ];

  return (
    <div>
      <h1 className="font-display text-2xl font-semibold mb-1">Dashboard</h1>
      <p className="text-muted text-sm mb-6">What the committee can publish from here.</p>

      {!c.ok && (
        <div className="border border-dashed border-claret/50 bg-soft rounded-xl p-4 text-sm text-claret mb-6">
          The database isn&rsquo;t connected yet — counts below are placeholders.
        </div>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {tiles.map((t) => (
          <Link
            key={t.href}
            href={t.href}
            className="bg-card border border-line rounded-2xl p-4 hover:border-gold"
          >
            <div className="font-display text-2xl font-semibold">{t.count}</div>
            <div className="text-[12.5px] text-muted mt-0.5">{t.label}</div>
          </Link>
        ))}
      </div>
    </div>
  );
}
