import { Resend } from "resend";

/**
 * Resend's own shared sandbox sender — usable without a verified domain, but
 * deliverable only to the email address on the Resend account itself. Kept
 * only as a fallback until RESEND_FROM_EMAIL is set to a verified address.
 */
const SANDBOX_FROM = "onboarding@resend.dev";

function isConfigured(key?: string) {
  return !!key && key !== "PLACEHOLDER";
}

export function emailConfigured() {
  return isConfigured(process.env.RESEND_API_KEY);
}

export async function sendEmail(opts: { to: string; subject: string; text: string }) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!isConfigured(apiKey)) {
    return { sent: false as const, reason: "Email sending isn't configured yet." };
  }

  const from = process.env.RESEND_FROM_EMAIL || SANDBOX_FROM;
  const resend = new Resend(apiKey);
  const { error } = await resend.emails.send({
    from,
    to: opts.to,
    subject: opts.subject,
    text: opts.text,
  });

  if (error) {
    return { sent: false as const, reason: error.message };
  }
  return { sent: true as const };
}
