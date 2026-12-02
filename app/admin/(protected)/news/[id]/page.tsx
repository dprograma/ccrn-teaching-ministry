import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { NewsForm } from "../news-form";

export default async function EditNewsItemPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const item = await prisma.newsItem.findUnique({ where: { id } });
  if (!item) notFound();

  return (
    <div>
      <h1 className="font-display text-2xl font-semibold mb-5">Edit announcement</h1>
      <NewsForm item={item} />
    </div>
  );
}
