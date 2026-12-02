import type { Metadata } from "next";
import { QA } from "@/lib/content/curriculum";
import { QaSearch, type DisplayQaItem } from "./qa-search";
import { prisma } from "@/lib/db";

export const metadata: Metadata = { title: "Questions & Answers" };
export const dynamic = "force-dynamic";

export default async function QaPage() {
  let dbEntries: Awaited<ReturnType<typeof prisma.qaEntry.findMany>> = [];
  try {
    dbEntries = await prisma.qaEntry.findMany({
      where: { published: true },
      orderBy: [{ category: "asc" }, { position: "asc" }],
    });
  } catch {
    // Degrade gracefully — the static Q&A below still renders.
  }

  const items: DisplayQaItem[] = [
    ...QA.items.map((q) => ({ id: q.id, cat: q.cat, n: q.n, q: q.q, a: q.a, p: q.p })),
    ...dbEntries.map((e, i) => ({
      id: e.id,
      cat: e.category,
      n: QA.items.length + 1 + i,
      q: e.question,
      a: e.answer,
      p: e.explanation.split("\n").filter(Boolean),
    })),
  ];

  return (
    <div className="mx-auto max-w-4xl px-4">
      <p className="text-muted text-sm my-4 max-w-2xl">
        {QA.intro} Every answer is numbered, so a teacher can simply say &ldquo;Question{" "}
        {items.length}&rdquo; and everyone turns to the same page.
      </p>
      <QaSearch items={items} />
      <div className="h-8" />
    </div>
  );
}
