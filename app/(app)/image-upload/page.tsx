"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import { toast, Toaster } from "react-hot-toast";
import { filesize } from "filesize";
import { UploadCloud, Image as ImageIcon } from "lucide-react";
import AuthPromptModal from "@/components/AuthPromptModal";

type CompressionPreset = "auto" | "85" | "65" | "40" | "custom";
type ImageFormat = "webp" | "avif" | "jpg" | "png";

export default function ImageUploadPage() {
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [compressionPreset, setCompressionPreset] =
    useState<CompressionPreset>("auto");
  const [customQuality, setCustomQuality] = useState<number>(75);
  const [outputFormat, setOutputFormat] = useState<ImageFormat>("webp");
  const [isUploading, setIsUploading] = useState(false);
  const [showAuthPrompt, setShowAuthPrompt] = useState(false);

  const { isLoaded, isSignedIn } = useUser();
  const router = useRouter();

  const activeQuality =
    compressionPreset === "auto"
      ? "auto"
      : compressionPreset === "custom"
      ? String(customQuality)
      : compressionPreset;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0] || null;
    setFile(selected);
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    if (selected) {
      setPreviewUrl(URL.createObjectURL(selected));
      if (!title.trim()) {
        setTitle(selected.name.replace(/\.[^/.]+$/, ""));
      }
    } else {
      setPreviewUrl(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoaded && !isSignedIn) {
      setShowAuthPrompt(true);
      return;
    }
    if (!file) {
      toast.error("Please select an image file");
      return;
    }

    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("title", title);
      formData.append("quality", activeQuality);
      formData.append("format", outputFormat);
      formData.append("applyOnUpload", "true");

      const response = await fetch("/api/image-upload", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || "Failed to upload image");
      }

      toast.success("Image uploaded & compressed!");
      router.push("/home");
    } catch (error) {
      console.error(error);
      toast.error(
        error instanceof Error ? error.message : "Failed to upload image"
      );
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="container mx-auto p-4 max-w-2xl">
      <Toaster position="top-right" />
      <h1 className="text-3xl font-bold mb-2 flex items-center gap-2">
        <ImageIcon className="w-7 h-7 text-primary" />
        Upload &amp; Compress Image
      </h1>
      <p className="text-base-content/70 mb-6">
        Store your image in OptiVault with your chosen compression quality and
        format.
      </p>

      <form
        onSubmit={handleSubmit}
        className="space-y-5 card bg-base-100/70 backdrop-blur-xl shadow-lg border border-base-content/10 p-6"
      >
        <div>
          <label className="label">
            <span className="label-text font-semibold">Image Title</span>
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Enter a title for this image"
            className="input input-bordered w-full"
            required
          />
        </div>

        {/* Compression Settings */}
        <div className="bg-base-200/70 backdrop-blur-md border border-base-content/10 p-4 rounded-xl space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-semibold flex items-center gap-2">
              <ImageIcon className="w-4 h-4 text-primary" />
              Image Compression Properties
            </span>
            <span className="badge badge-primary badge-outline">
              Quality: {activeQuality === "auto" ? "Auto" : `${activeQuality}%`}
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            {(
              [
                { key: "auto", label: "Auto (Smart)" },
                { key: "85", label: "High (85%)" },
                { key: "65", label: "Balanced (65%)" },
                { key: "40", label: "Max Compress (40%)" },
                { key: "custom", label: "Custom" },
              ] as const
            ).map((preset) => (
              <button
                key={preset.key}
                type="button"
                onClick={() => setCompressionPreset(preset.key)}
                className={`btn btn-sm ${
                  compressionPreset === preset.key
                    ? "btn-primary"
                    : "btn-ghost bg-base-100"
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>

          {compressionPreset === "custom" && (
            <div>
              <input
                type="range"
                min={10}
                max={100}
                value={customQuality}
                onChange={(e) => setCustomQuality(Number(e.target.value))}
                className="range range-primary range-sm"
              />
              <div className="flex justify-between text-xs px-1 text-base-content/70">
                <span>10% (Smallest)</span>
                <span>50%</span>
                <span>100% (Best)</span>
              </div>
            </div>
          )}

          <div>
            <label className="label">
              <span className="label-text font-medium">Output Format</span>
            </label>
            <select
              className="select select-bordered w-full"
              value={outputFormat}
              onChange={(e) => setOutputFormat(e.target.value as ImageFormat)}
            >
              <option value="webp">WebP (Recommended)</option>
              <option value="avif">AVIF (Smallest)</option>
              <option value="jpg">JPEG</option>
              <option value="png">PNG (Lossless)</option>
            </select>
          </div>
        </div>

        <div>
          <label className="label">
            <span className="label-text font-semibold">Image File</span>
          </label>
          <input
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="file-input file-input-bordered file-input-primary w-full"
            required
          />
          {file && (
            <div className="mt-2 flex flex-wrap gap-2 text-sm">
              <span className="badge badge-ghost">
                Original Size: {filesize(file.size)}
              </span>
              <span className="badge badge-primary badge-outline">
                Quality: {activeQuality === "auto" ? "Auto" : `${activeQuality}%`}
              </span>
              <span className="badge badge-secondary badge-outline">
                {outputFormat.toUpperCase()}
              </span>
            </div>
          )}
        </div>

        {previewUrl && (
          <div className="rounded-xl overflow-hidden bg-base-200 p-3 flex justify-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={previewUrl}
              alt="Selected preview"
              className="max-h-64 rounded-lg object-contain"
            />
          </div>
        )}

        <button
          type="submit"
          className="btn btn-primary w-full"
          disabled={isUploading}
          onClick={(e) => {
            if (isLoaded && !isSignedIn) {
              e.preventDefault();
              setShowAuthPrompt(true);
            }
          }}
        >
          <UploadCloud className="w-5 h-5 mr-2" />
          {isUploading
            ? "Uploading & Compressing..."
            : "Upload & Save to Vault"}
        </button>
      </form>

      <AuthPromptModal
        open={showAuthPrompt}
        onClose={() => setShowAuthPrompt(false)}
        title="Sign up to upload images"
        description="Create a free OptiVault account to upload and compress your images. Already have an account? Sign in below."
      />
    </div>
  );
}
