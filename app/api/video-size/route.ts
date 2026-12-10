import { NextRequest, NextResponse } from "next/server";
import {
  buildCompressedVideoUrl,
  measureRemoteMediaBytes,
  sanitizeQuality,
  sanitizeResolution,
} from "@/lib/video";

export async function GET(request: NextRequest) {
  const publicId = request.nextUrl.searchParams.get("publicId");
  const quality = sanitizeQuality(
    request.nextUrl.searchParams.get("quality")
  );
  const resolution = sanitizeResolution(
    request.nextUrl.searchParams.get("resolution")
  );

  if (!publicId || !/^[A-Za-z0-9_./-]+$/.test(publicId)) {
    return NextResponse.json(
      { error: "Invalid publicId" },
      { status: 400 }
    );
  }

  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  if (!cloudName) {
    return NextResponse.json(
      { error: "Cloudinary cloud name is missing" },
      { status: 500 }
    );
  }

  const url = buildCompressedVideoUrl(publicId, quality, resolution, cloudName);
  const bytes = await measureRemoteMediaBytes(url);

  if (bytes === null) {
    return NextResponse.json(
      { error: "Could not measure compressed video size" },
      { status: 502 }
    );
  }

  return NextResponse.json({ bytes, quality, resolution });
}
