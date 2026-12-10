import { NextRequest, NextResponse } from "next/server";
import { v2 as cloudinary } from "cloudinary";
import { auth } from "@clerk/nextjs/server";
import type { StoredImage } from "@/types";

cloudinary.config({
  cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

interface CloudinaryResource {
  public_id: string;
  bytes: number;
  width: number;
  height: number;
  format: string;
  secure_url: string;
  created_at: string;
  context?: {
    custom?: {
      caption?: string;
      original_size?: string;
      compression_quality?: string;
      output_format?: string;
    };
  };
}

export async function GET() {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const result = (await cloudinary.api.resources({
      type: "upload",
      prefix: "next-cloudinary-uploads",
      resource_type: "image",
      max_results: 50,
      context: true,
      direction: "desc",
    })) as { resources?: CloudinaryResource[] };

    const images: StoredImage[] = (result.resources || []).map((res) => {
      const custom = res.context?.custom;
      const fallbackName = res.public_id.split("/").pop() || "Untitled Image";
      return {
        publicId: res.public_id,
        title: custom?.caption || fallbackName,
        originalSize: Number(custom?.original_size) || res.bytes,
        compressedSize: res.bytes,
        width: res.width,
        height: res.height,
        format: res.format,
        compressionQuality: custom?.compression_quality || "auto",
        outputFormat: custom?.output_format || res.format || "webp",
        secureUrl: res.secure_url,
        createdAt: res.created_at,
      };
    });

    return NextResponse.json(images);
  } catch (error) {
    console.error("Error fetching images:", error);
    return NextResponse.json(
      { error: "Error fetching images" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const publicId = request.nextUrl.searchParams.get("publicId");
    if (!publicId) {
      return NextResponse.json(
        { error: "Missing publicId" },
        { status: 400 }
      );
    }

    await cloudinary.uploader.destroy(publicId, {
      resource_type: "image",
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting image:", error);
    return NextResponse.json(
      { error: "Delete image failed" },
      { status: 500 }
    );
  }
}
