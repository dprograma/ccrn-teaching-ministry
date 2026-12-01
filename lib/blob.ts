import { del } from "@vercel/blob";

/**
 * Deletion helper for Vercel Blob. Uploads themselves go straight from the
 * browser to Blob storage (see /api/recharge-upload, /api/news-upload, and
 * the client-side `upload()` calls in the admin forms) rather than through
 * a server action — that avoids the Server Action body-size limit, which a
 * real audio recording or video clip would otherwise exceed.
 */
export async function deleteBlob(url: string) {
  await del(url);
}
