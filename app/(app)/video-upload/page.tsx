"use client";
import React, { useState } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import { toast, Toaster } from "react-hot-toast";
import { filesize } from "filesize";
import { Video as VideoIcon, UploadCloud } from "lucide-react";
import AuthPromptModal from "@/components/AuthPromptModal";

const QUALITY_OPTIONS = [
  {
    value: "auto:best",
    label: "Best Quality (auto:best)",
    hint: "Minimal visual loss, ~30% smaller",
  },
  {
    value: "auto:good",
    label: "Balanced (auto:good)",
    hint: "Recommended for most videos, ~50% smaller",
  },
  {
    value: "auto:eco",
    label: "High Compression (auto:eco)",
    hint: "Smaller file size for fast streaming",
  },
  {
    value: "auto:low",
    label: "Maximum Compression (auto:low)",
    hint: "Smallest possible file size",
  },
];

const RESOLUTION_OPTIONS = [
  { value: "original", label: "Original Resolution" },
  { value: "1080p", label: "1080p (Full HD)" },
  { value: "720p", label: "720p (HD)" },
  { value: "480p", label: "480p (SD - Smallest)" },
];

function extractErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as
      | { error?: string | { message?: string }; message?: string }
      | undefined;
    if (typeof data?.error === "string") return data.error;
    if (typeof data?.error?.message === "string") return data.error.message;
    if (typeof data?.message === "string") return data.message;
    if (error.message) return error.message;
  }
  if (error instanceof Error) return error.message;
  return "Something went wrong";
}

function VideoUpload() {
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [compressionQuality, setCompressionQuality] = useState("auto:good");
  const [targetResolution, setTargetResolution] = useState("1080p");
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [showAuthPrompt, setShowAuthPrompt] = useState(false);

  const { isLoaded, isSignedIn } = useUser();
  const router = useRouter();
  // max file size of 70 mb
  const MAX_FILE_SIZE = 70 * 1024 * 1024;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (isLoaded && !isSignedIn) {
      setShowAuthPrompt(true);
      return;
    }

    if (!file) {
      toast.error("Please select a video file");
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      toast.error("File size exceeds 70 MB limit");
      return;
    }

    setIsUploading(true);
    setUploadProgress(0);

    try {
      // Request signed upload parameters from server
      const signRes = await axios.get<{
        signature: string;
        timestamp: number;
        apiKey: string;
        cloudName: string;
        folder: string;
      }>("/api/video-upload");

      const { signature, timestamp, apiKey, cloudName, folder } = signRes.data;

      const formData = new FormData();
      formData.append("file", file);
      formData.append("api_key", apiKey);
      formData.append("timestamp", String(timestamp));
      formData.append("signature", signature);
      formData.append("folder", folder);

      // Direct signed upload to Cloudinary
      const uploadResponse = await axios.post(
        `https://api.cloudinary.com/v1_1/${cloudName}/video/upload`,
        formData,
        {
          onUploadProgress: (progressEvent) => {
            if (progressEvent.total) {
              const pct = Math.round(
                (progressEvent.loaded * 100) / progressEvent.total
              );
              setUploadProgress(pct);
            }
          },
        }
      );

      const uploadedVideo = uploadResponse.data;

      // Save metadata + compression properties
      await axios.post("/api/video-upload", {
        title,
        description,
        publicId: uploadedVideo.public_id,
        originalSize: String(file.size),
        compressedSize: String(uploadedVideo.bytes ?? file.size),
        duration: Number(uploadedVideo.duration) || 0,
        compressionQuality,
        targetResolution,
      });

      toast.success("Video uploaded with compression settings!");
      router.push("/home");
    } catch (error) {
      console.error("Video upload error:", error);
      toast.error(extractErrorMessage(error));
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="container mx-auto p-4 max-w-2xl">
      <Toaster position="top-right" />
      <h1 className="text-3xl font-bold mb-2">Upload &amp; Compress Video</h1>
      <p className="text-base-content/70 mb-6">
        Configure video compression quality and target resolution before
        uploading.
      </p>

      <form
        onSubmit={handleSubmit}
        className="space-y-5 card bg-base-100/70 backdrop-blur-xl shadow-lg border border-base-content/10 p-6"
      >
        <div>
          <label className="label">
            <span className="label-text font-semibold">Title</span>
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Enter a video title"
            className="input input-bordered w-full"
            required
          />
        </div>

        <div>
          <label className="label">
            <span className="label-text font-semibold">Description</span>
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Optional description..."
            className="textarea textarea-bordered w-full"
          />
        </div>

        {/* Compression Property Controls */}
        <div className="bg-base-200/70 backdrop-blur-md border border-base-content/10 p-4 rounded-xl space-y-4">
          <div className="font-semibold flex items-center gap-2">
            <VideoIcon className="w-4 h-4 text-primary" />
            Video Compression Properties
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label">
                <span className="label-text font-medium">
                  Compression Quality
                </span>
              </label>
              <select
                className="select select-bordered w-full"
                value={compressionQuality}
                onChange={(e) => setCompressionQuality(e.target.value)}
              >
                {QUALITY_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <p className="text-xs text-base-content/60 mt-1">
                {
                  QUALITY_OPTIONS.find((q) => q.value === compressionQuality)
                    ?.hint
                }
              </p>
            </div>

            <div>
              <label className="label">
                <span className="label-text font-medium">
                  Target Resolution
                </span>
              </label>
              <select
                className="select select-bordered w-full"
                value={targetResolution}
                onChange={(e) => setTargetResolution(e.target.value)}
              >
                {RESOLUTION_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div>
          <label className="label">
            <span className="label-text font-semibold">
              Video File (Max 70 MB)
            </span>
          </label>
          <input
            type="file"
            accept="video/*"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            className="file-input file-input-bordered file-input-primary w-full"
            required
          />
          {file && (
            <div className="mt-2 text-sm text-base-content/80 flex flex-wrap items-center gap-2">
              <span className="badge badge-ghost">
                Original Size: {filesize(file.size)}
              </span>
              <span className="badge badge-primary badge-outline">
                {compressionQuality}
              </span>
              <span className="badge badge-secondary badge-outline">
                {targetResolution}
              </span>
            </div>
          )}
        </div>

        {isUploading && (
          <div className="space-y-1">
            <div className="flex justify-between text-xs text-base-content/70">
              <span>Uploading to Cloudinary...</span>
              <span>{uploadProgress}%</span>
            </div>
            <progress
              className="progress progress-primary w-full"
              value={uploadProgress}
              max={100}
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
            ? `Uploading (${uploadProgress}%)...`
            : "Upload Video"}
        </button>
      </form>

      <AuthPromptModal
        open={showAuthPrompt}
        onClose={() => setShowAuthPrompt(false)}
        title="Sign up to upload videos"
        description="Create a free OptiVault account to upload, compress, and store videos. Already have an account? Sign in below."
      />
    </div>
  );
}

export default VideoUpload;
