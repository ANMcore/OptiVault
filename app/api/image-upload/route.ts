import { NextRequest, NextResponse } from "next/server";
import { v2 as cloudinary } from "cloudinary";
import { auth } from "@clerk/nextjs/server";

cloudinary.config({
  cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

interface CloudinaryUploadResult {
  public_id: string;
  bytes?: number;
  width?: number;
  height?: number;
  format?: string;
  secure_url?: string;
  [key: string]: unknown;
}

function sanitizeContextValue(val: string): string {
  return val.replace(/[|=]/g, " ").trim().slice(0, 120);
}

export async function POST(request: NextRequest) {
  const { userId } = await auth();

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    const title = formData.get("title") as string | null;
    const quality = formData.get("quality") as string | null;
    const format = formData.get("format") as string | null;
    const applyOnUpload = formData.get("applyOnUpload") === "true";

    if (!file) {
      return NextResponse.json({ error: "File not found" }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const safeTitle = sanitizeContextValue(
      title && title.trim() ? title : file.name.replace(/\.[^/.]+$/, "")
    );
    const contextPairs = [
      `caption=${safeTitle || "Untitled Image"}`,
      `original_size=${file.size}`,
      `compression_quality=${sanitizeContextValue(quality || "auto")}`,
      `output_format=${sanitizeContextValue(format || "webp")}`,
    ];

    const uploadOptions: Record<string, unknown> = {
      folder: "next-cloudinary-uploads",
      context: contextPairs.join("|"),
    };

    if (applyOnUpload) {
      if (quality && quality !== "auto") {
        uploadOptions.quality = quality;
      } else if (quality === "auto") {
        uploadOptions.quality = "auto";
      }
      if (format && format !== "auto") {
        uploadOptions.format = format;
      }
    }

    const result = await new Promise<CloudinaryUploadResult>(
      (resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
          uploadOptions,
          (error, uploadResult) => {
            if (error) reject(error);
            else resolve(uploadResult as CloudinaryUploadResult);
          }
        );
        uploadStream.end(buffer);
      }
    );

    return NextResponse.json(
      {
        publicId: result.public_id,
        title: safeTitle,
        originalSize: file.size,
        compressedSize: result.bytes,
        width: result.width,
        height: result.height,
        format: result.format,
        compressionQuality: quality || "auto",
        outputFormat: format || result.format || "webp",
        secureUrl: result.secure_url,
      },
      { status: 200 }
    );
  } catch (error) {
    console.log("Upload image failed", error);
    return NextResponse.json({ error: "Upload image failed" }, { status: 500 });
  }
}
