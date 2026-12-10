import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { PrismaClient } from "@prisma/client";
import { v2 as cloudinary } from "cloudinary";
import {
  buildCompressedVideoUrl,
  measureRemoteMediaBytes,
  sanitizeQuality,
  sanitizeResolution,
} from "@/lib/video";

const prisma = new PrismaClient();

cloudinary.config({
  cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export async function GET() {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
    const apiKey = process.env.CLOUDINARY_API_KEY;
    const apiSecret = process.env.CLOUDINARY_API_SECRET;

    if (!cloudName || !apiKey || !apiSecret) {
      return NextResponse.json(
        { error: "Cloudinary credentials are not configured" },
        { status: 500 }
      );
    }

    const timestamp = Math.round(Date.now() / 1000);
    const folder = "video-uploads";
    const signature = cloudinary.utils.api_sign_request(
      { timestamp, folder },
      apiSecret
    );

    return NextResponse.json({
      signature,
      timestamp,
      apiKey,
      cloudName,
      folder,
    });
  } catch (error) {
    console.error("Failed to sign upload:", error);
    return NextResponse.json(
      { error: "Failed to initialize video upload" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();

    const {
      title,
      description,
      publicId,
      originalSize,
      compressedSize,
      duration,
      compressionQuality = "auto:good",
      targetResolution = "1080p",
    } = body;

    if (!title || !publicId) {
      return NextResponse.json(
        { error: "Title and publicId are required" },
        { status: 400 }
      );
    }

    const safeQuality = sanitizeQuality(compressionQuality);
    const safeResolution = sanitizeResolution(targetResolution);
    const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;

    let finalCompressedSize = Number(compressedSize ?? originalSize ?? 0);
    if (cloudName) {
      const compressedUrl = buildCompressedVideoUrl(
        String(publicId),
        safeQuality,
        safeResolution,
        cloudName
      );
      const measuredBytes = await measureRemoteMediaBytes(compressedUrl);
      if (measuredBytes !== null && measuredBytes > 0) {
        finalCompressedSize = measuredBytes;
      }
    }

    const video = await prisma.video.create({
      data: {
        title: String(title),
        description: description ? String(description) : "",
        publicId: String(publicId),
        originalSize: String(originalSize ?? "0"),
        compressedSize: String(finalCompressedSize),
        duration: Number(duration) || 0,
        compressionQuality: safeQuality,
        targetResolution: safeResolution,
      },
    });

    return NextResponse.json(video);
  } catch (error) {
    console.error("Upload video failed", error);

    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Upload video failed",
      },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
