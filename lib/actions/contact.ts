"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import { sendEmail } from "@/lib/email";
import type { ActionState } from "@/lib/action-state";
import type { ContactPriority } from "@prisma/client";

async function requireAdmin() {
  const session = await auth();
  if (!session?.user) redirect("/admin/login");
  return session.user;
}

const PRIORITIES: ContactPriority[] = ["LOW", "NORMAL", "HIGH"];

export type ContactFormState = { error?: string; success?: boolean };

export async function submitContactMessage(
  _prevState: ContactFormState,
  formData: FormData,
): Promise<ContactFormState> {
  const name = (formData.get("name") as string)?.trim();
  if (!name) return { error: "Please tell us your name." };
  const title = (formData.get("title") as string)?.trim();
  if (!title) return { error: "Please give your message a title." };
  const email = (formData.get("email") as string)?.trim();
  if (!email) return { error: "Please provide an email address so we can reply." };
  const priorityRaw = (formData.get("priority") as string) || "NORMAL";
  const priority = PRIORITIES.includes(priorityRaw as ContactPriority)
    ? (priorityRaw as ContactPriority)
    : "NORMAL";
  const content = (formData.get("content") as string)?.trim();
  if (!content) return { error: "Please write your message." };

  const message = await prisma.contactMessage.create({
    data: { name, title, email, priority, content },
  });

  const settings = await prisma.contactSettings.findUnique({ where: { id: "default" } });
  if (settings?.adminNotifyEmail) {
    await sendEmail({
      to: settings.adminNotifyEmail,
      subject: `New contact message: ${title}`,
      text: [
        `From: ${name} <${email}>`,
        `Priority: ${priority}`,
        "",
        content,
        "",
        `— reply from the admin Contact inbox: /admin/contact/${message.id}`,
      ].join("\n"),
    });
  }

  return { success: true };
}

export async function saveContactSettings(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();

  const clean = (v: FormDataEntryValue | null) => {
    const s = (v as string)?.trim();
    return s ? s : null;
  };

  await prisma.contactSettings.upsert({
    where: { id: "default" },
    create: {
      id: "default",
      publicEmail: clean(formData.get("publicEmail")),
      whatsappNumber: clean(formData.get("whatsappNumber")),
      phoneNumber: clean(formData.get("phoneNumber")),
      adminNotifyEmail: clean(formData.get("adminNotifyEmail")),
    },
    update: {
      publicEmail: clean(formData.get("publicEmail")),
      whatsappNumber: clean(formData.get("whatsappNumber")),
      phoneNumber: clean(formData.get("phoneNumber")),
      adminNotifyEmail: clean(formData.get("adminNotifyEmail")),
    },
  });

  revalidatePath("/admin/contact");
  revalidatePath("/contact");
  redirect("/admin/contact");
}

export async function replyToMessage(
  id: string,
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireAdmin();

  const replyContent = (formData.get("replyContent") as string)?.trim();
  if (!replyContent) return { error: "Please write a reply." };

  const message = await prisma.contactMessage.findUnique({ where: { id } });
  if (!message) return { error: "Message not found." };

  const result = await sendEmail({
    to: message.email,
    subject: `Re: ${message.title}`,
    text: replyContent,
  });
  if (!result.sent) {
    return { error: `Couldn't send the reply: ${result.reason}` };
  }

  await prisma.contactMessage.update({
    where: { id },
    data: {
      replyContent,
      status: "REPLIED",
      repliedAt: new Date(),
      repliedById: user.id,
    },
  });

  revalidatePath(`/admin/contact/${id}`);
  revalidatePath("/admin/contact");
  return undefined;
}

export async function deleteContactMessage(
  id: string,
  _prevState: ActionState,
  _formData: FormData,
): Promise<ActionState> {
  await requireAdmin();
  await prisma.contactMessage.delete({ where: { id } });
  revalidatePath("/admin/contact");
  return undefined;
}
