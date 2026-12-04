export type CloudinaryUploadResult = {
  url: string;
  publicId: string;
  resourceType: "image" | "video";
};

/**
 * Uploads a file straight from the browser to Cloudinary, signed by our own
 * /api/cloudinary-sign route — the file bytes never pass through our
 * server, so there is no Server Action body-size limit to run into with a
 * real video or audio recording.
 */
export async function uploadToCloudinary(
  file: File,
  folder: "gallery" | "recharge-room",
  onProgress?: (percentage: number) => void,
): Promise<CloudinaryUploadResult> {
  const signRes = await fetch("/api/cloudinary-sign", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ folder }),
  });
  if (!signRes.ok) {
    const body = await signRes.json().catch(() => null);
    throw new Error(body?.error || "Could not prepare the upload.");
  }
  const { signature, timestamp, apiKey, cloudName } = (await signRes.json()) as {
    signature: string;
    timestamp: number;
    apiKey: string;
    cloudName: string;
    folder: string;
  };

  const formData = new FormData();
  formData.append("file", file);
  formData.append("api_key", apiKey);
  formData.append("timestamp", String(timestamp));
  formData.append("signature", signature);
  formData.append("folder", folder);

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", `https://api.cloudinary.com/v1_1/${cloudName}/auto/upload`);
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable && onProgress) onProgress((e.loaded / e.total) * 100);
    };
    xhr.onload = () => {
      try {
        const data = JSON.parse(xhr.responseText);
        if (xhr.status >= 200 && xhr.status < 300) {
          resolve({ url: data.secure_url, publicId: data.public_id, resourceType: data.resource_type });
        } else {
          reject(new Error(data?.error?.message || "Upload to Cloudinary failed."));
        }
      } catch {
        reject(new Error("Upload to Cloudinary failed."));
      }
    };
    xhr.onerror = () => reject(new Error("Upload to Cloudinary failed (network error)."));
    xhr.send(formData);
  });
}
