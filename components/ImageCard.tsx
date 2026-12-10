import React, { useState } from "react";
import { CldImage, getCldImageUrl } from "next-cloudinary";
import { Download, FileDown, FileUp, Trash2 } from "lucide-react";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import { filesize } from "filesize";
import axios from "axios";
import type { StoredImage } from "@/types";

dayjs.extend(relativeTime);

interface ImageCardProps {
  image: StoredImage;
  onDelete: (publicId: string) => void;
}

export default function ImageCard({ image, onDelete }: ImageCardProps) {
  const [selectedQuality, setSelectedQuality] = useState<string>(
    image.compressionQuality || "auto"
  );
  const [selectedFormat, setSelectedFormat] = useState<string>(
    image.outputFormat || "webp"
  );
  const [isDeleting, setIsDeleting] = useState(false);

  const compressionPercentage =
    image.originalSize > 0
      ? Math.max(
          0,
          Math.round((1 - image.compressedSize / image.originalSize) * 100)
        )
      : 0;

  const handleDownload = async () => {
    const qualityVal =
      selectedQuality === "auto" ? "auto" : Number(selectedQuality);
    const url = getCldImageUrl({
      src: image.publicId,
      width: image.width || undefined,
      height: image.height || undefined,
      quality: qualityVal,
      format: selectedFormat,
    });

    try {
      const response = await fetch(url);
      const blob = await response.blob();
      const objectUrl = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = objectUrl;
      link.download = `${image.title.replace(/\s+/g, "_").toLowerCase()}.${selectedFormat}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(objectUrl);
    } catch (error) {
      console.error("Failed to download image:", error);
    }
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await axios.delete("/api/images", {
        params: { publicId: image.publicId },
      });
      onDelete(image.publicId);
    } catch (error) {
      console.error("Failed to delete image:", error);
      setIsDeleting(false);
    }
  };

  return (
    <div className="card bg-base-100/70 backdrop-blur-xl border border-base-content/10 shadow-[0_8px_30px_rgba(0,0,0,0.08)] hover:shadow-[0_14px_38px_rgba(0,0,0,0.12)] transition-all duration-300">
      <figure className="aspect-video relative bg-base-200 overflow-hidden">
        <CldImage
          src={image.publicId}
          width={600}
          height={340}
          crop="fill"
          gravity="auto"
          alt={image.title}
          className="w-full h-full object-cover"
        />
        <div className="absolute bottom-2 right-2 bg-base-100/80 backdrop-blur-xs px-2 py-1 rounded-lg text-xs font-medium">
          {image.width} × {image.height} • {image.format.toUpperCase()}
        </div>
      </figure>

      <div className="card-body p-4">
        <h2 className="card-title text-lg font-bold truncate" title={image.title}>
          {image.title}
        </h2>

        <p className="text-sm text-base-content opacity-70 mb-2">
          Uploaded {dayjs(image.createdAt).fromNow()}
        </p>

        <div className="grid grid-cols-2 gap-4 text-sm">
          <div className="flex items-center">
            <FileUp size={18} className="mr-2 text-primary" />
            <div>
              <div className="font-semibold">Original</div>
              <div>{filesize(image.originalSize)}</div>
            </div>
          </div>

          <div className="flex items-center">
            <FileDown size={18} className="mr-2 text-secondary" />
            <div>
              <div className="font-semibold">Stored</div>
              <div>{filesize(image.compressedSize)}</div>
            </div>
          </div>
        </div>

        {/* Compression Export Controls */}
        <div className="flex flex-wrap items-center gap-2 mt-3 pt-3 border-t border-base-300">
          <select
            aria-label="Image quality"
            className="select select-bordered select-xs"
            value={selectedQuality}
            onChange={(e) => setSelectedQuality(e.target.value)}
          >
            <option value="auto">Auto Quality</option>
            <option value="85">High (85%)</option>
            <option value="65">Balanced (65%)</option>
            <option value="40">Compact (40%)</option>
          </select>

          <select
            aria-label="Image format"
            className="select select-bordered select-xs"
            value={selectedFormat}
            onChange={(e) => setSelectedFormat(e.target.value)}
          >
            <option value="webp">WebP</option>
            <option value="avif">AVIF</option>
            <option value="jpg">JPEG</option>
            <option value="png">PNG</option>
          </select>
        </div>

        <div className="flex items-center justify-between mt-3">
          <div className="text-sm font-semibold">
            Saved:{" "}
            <span className="text-accent">{compressionPercentage}%</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={handleDownload}
              title="Download compressed image"
            >
              <Download size={16} />
            </button>

            <button
              type="button"
              className="btn btn-error btn-sm"
              disabled={isDeleting}
              onClick={handleDelete}
              title="Delete image"
            >
              <Trash2 size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
