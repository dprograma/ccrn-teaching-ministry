import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { signCloudinaryUpload, cloudinaryConfigured } from "@/lib/cloudinary";

const ALLOWED_FOLDERS = ["gallery", "recharge-room"] as const;

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Not authorized." }, { status: 401 });
  }

  if (!cloudinaryConfigured()) {
    return NextResponse.json({ error: "Cloudinary isn't configured yet." }, { status: 400 });
  }

  const body = await request.json().catch(() => null);
  const folder = body?.folder;
  if (!ALLOWED_FOLDERS.includes(folder)) {
    return NextResponse.json({ error: "Invalid upload folder." }, { status: 400 });
  }

  const timestamp = Math.round(Date.now() / 1000);
  const signed = signCloudinaryUpload({ folder, timestamp });
  return NextResponse.json(signed);
}
