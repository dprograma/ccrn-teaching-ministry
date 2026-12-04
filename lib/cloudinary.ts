import { v2 as cloudinary } from "cloudinary";

function isConfigured(v?: string) {
  return !!v && v !== "PLACEHOLDER";
}

export function cloudinaryConfigured() {
  return (
    isConfigured(process.env.CLOUDINARY_CLOUD_NAME) &&
    isConfigured(process.env.CLOUDINARY_API_KEY) &&
    isConfigured(process.env.CLOUDINARY_API_SECRET)
  );
}

/**
 * Signs an upload request so the browser can upload a file directly to
 * Cloudinary (bypassing our Server Action body-size limit, same reasoning
 * as the former direct-to-Blob uploads) without ever exposing the API
 * secret to the client.
 */
export function signCloudinaryUpload(params: { folder: string; timestamp: number }) {
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  if (!cloudinaryConfigured() || !apiSecret) {
    throw new Error("Cloudinary isn't configured yet.");
  }
  const signature = cloudinary.utils.api_sign_request(params, apiSecret);
  return {
    signature,
    timestamp: params.timestamp,
    apiKey: process.env.CLOUDINARY_API_KEY!,
    cloudName: process.env.CLOUDINARY_CLOUD_NAME!,
    folder: params.folder,
  };
}

/** Cloudinary files audio under the "video" resource type — there is no separate "audio" type. */
export async function destroyCloudinaryAsset(publicId: string, resourceType: "image" | "video") {
  if (!cloudinaryConfigured()) return;
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
  await cloudinary.uploader.destroy(publicId, { resource_type: resourceType });
}
