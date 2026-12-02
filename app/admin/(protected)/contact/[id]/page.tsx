import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { ReplyForm } from "./reply-form";

const PRIORITY_LABEL: Record<string, string> = { LOW: "Low", NORMAL: "Normal", HIGH: "High" };

export default async function ContactMessagePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const message = await prisma.contactMessage.findUnique({
    where: { id },
    include: { repliedBy: true },
  });
  if (!message) notFound();

  return (
    <div className="max-w-2xl">
      <Link href="/admin/contact" className="text-[13px] text-muted font-semibold">
        ← Back to Contact
      </Link>

      <h1 className="font-display text-2xl font-semibold mt-3 mb-1">{message.title}</h1>
      <p className="text-[13px] text-muted mb-5">
        {message.name} &lt;{message.email}&gt; · {PRIORITY_LABEL[message.priority]} ·{" "}
        {message.createdAt.toLocaleString()}
      </p>

      <div className="bg-card border border-line rounded-2xl p-[18px] mb-6 whitespace-pre-wrap font-serif text-base leading-relaxed">
        {message.content}
      </div>

      {message.status === "REPLIED" ? (
        <div>
          <h2 className="font-display text-lg font-semibold mb-2">
            Reply sent {message.repliedAt?.toLocaleString()}
            {message.repliedBy && ` by ${message.repliedBy.name}`}
          </h2>
          <div className="bg-soft border border-line rounded-2xl p-[18px] whitespace-pre-wrap text-[14.5px] leading-relaxed">
            {message.replyContent}
          </div>
        </div>
      ) : (
        <ReplyForm id={message.id} />
      )}
    </div>
  );
}
