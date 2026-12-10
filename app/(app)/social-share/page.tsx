"use client"

import React, { useState, useEffect, useRef, useMemo } from "react";
import { useUser } from "@clerk/nextjs";
import { CldImage, getCldImageUrl } from "next-cloudinary";
import { filesize } from "filesize";
import { Download, FileDown, FileUp, Image as ImageIcon } from "lucide-react";
import AuthPromptModal from "@/components/AuthPromptModal";

const socialFormats = {
  "Original (Keep Aspect Ratio)": { width: 0, height: 0, aspectRatio: "" },
  "Instagram Square (1:1)": { width: 1080, height: 1080, aspectRatio: "1:1" },
  "Instagram Portrait (4:5)": { width: 1080, height: 1350, aspectRatio: "4:5" },
  "Twitter Post (16:9)": { width: 1200, height: 675, aspectRatio: "16:9" },
  "Twitter Header (3:1)": { width: 1500, height: 500, aspectRatio: "3:1" },
  "Facebook Cover (205:78)": { width: 820, height: 312, aspectRatio: "205:78" },
};

type SocialFormat = keyof typeof socialFormats;
type CompressionPreset = "auto" | "85" | "65" | "40" | "custom";
type ImageFormat = "auto" | "webp" | "avif" | "jpg" | "png";

export default function SocialShare() {
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [imageDimensions, setImageDimensions] = useState<{
    width: number;
    height: number;
  }>({ width: 1080, height: 1080 });
  const [selectedFormat, setSelectedFormat] = useState<SocialFormat>(
    "Original (Keep Aspect Ratio)"
  );
  const [compressionPreset, setCompressionPreset] =
    useState<CompressionPreset>("auto");
  const [customQuality, setCustomQuality] = useState<number>(75);
  const [outputFormat, setOutputFormat] = useState<ImageFormat>("webp");

  const [originalSize, setOriginalSize] = useState<number | null>(null);
  const [measuredResult, setMeasuredResult] = useState<{
    url: string;
    size: number;
  } | null>(null);

  const [isUploading, setIsUploading] = useState(false);
  const [isTransforming, setIsTransforming] = useState(false);
  const [showAuthPrompt, setShowAuthPrompt] = useState(false);
  const { isLoaded, isSignedIn } = useUser();
  const imageRef = useRef<HTMLImageElement>(null);

  const activeQuality: string | number =
    compressionPreset === "auto"
      ? "auto"
      : compressionPreset === "custom"
      ? customQuality
      : Number(compressionPreset);

  const isOriginalAspect = selectedFormat === "Original (Keep Aspect Ratio)";
  const targetWidth = isOriginalAspect
    ? imageDimensions.width
    : socialFormats[selectedFormat].width;
  const targetHeight = isOriginalAspect
    ? imageDimensions.height
    : socialFormats[selectedFormat].height;

  const transformedUrl = useMemo(() => {
    if (!uploadedImage) return null;
    return getCldImageUrl({
      src: uploadedImage,
      width: targetWidth,
      height: targetHeight,
      crop: isOriginalAspect ? "scale" : "fill",
      ...(isOriginalAspect
        ? {}
        : {
            aspectRatio: socialFormats[selectedFormat].aspectRatio,
            gravity: "auto",
          }),
      quality: activeQuality,
      format: outputFormat,
    });
  }, [
    uploadedImage,
    targetWidth,
    targetHeight,
    isOriginalAspect,
    selectedFormat,
    activeQuality,
    outputFormat,
  ]);

  const isMeasuring = Boolean(
    transformedUrl && measuredResult?.url !== transformedUrl
  );
  const compressedSize =
    transformedUrl && measuredResult?.url === transformedUrl
      ? measuredResult.size
      : null;

  useEffect(() => {
    if (!transformedUrl) return;
    let cancelled = false;

    fetch(transformedUrl)
      .then((res) => res.blob())
      .then((blob) => {
        if (!cancelled) {
          setMeasuredResult({ url: transformedUrl, size: blob.size });
        }
      })
      .catch((err) => {
        console.error("Failed to measure compressed image size:", err);
      });

    return () => {
      cancelled = true;
    };
  }, [transformedUrl]);

  const handleFileUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    if (isLoaded && !isSignedIn) {
      event.target.value = "";
      setShowAuthPrompt(true);
      return;
    }

    const file = event.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    setOriginalSize(file.size);
    setMeasuredResult(null);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await fetch("/api/image-upload", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) throw new Error("Failed to upload image");

      const data = await response.json();
      setUploadedImage(data.publicId);
      if (data.width && data.height) {
        setImageDimensions({ width: data.width, height: data.height });
      }
      setIsTransforming(true);
    } catch (error) {
      console.log(error);
      alert("Failed to upload image");
    } finally {
      setIsUploading(false);
    }
  };

  const handleDownload = () => {
    const downloadUrl = transformedUrl || imageRef.current?.src;
    if (!downloadUrl) return;

    const ext = outputFormat === "auto" ? "webp" : outputFormat;

    fetch(downloadUrl)
      .then((response) => response.blob())
      .then((blob) => {
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `${selectedFormat
          .replace(/\s+/g, "_")
          .replace(/[():]/g, "")
          .toLowerCase()}_q${activeQuality}.${ext}`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
      });
  };

  const compressionSavings =
    originalSize && compressedSize
      ? Math.round((1 - compressedSize / originalSize) * 100)
      : null;

  return (
    <div className="container mx-auto p-4 max-w-4xl">
      <h1 className="text-3xl font-bold mb-2 text-center">
        Image Compression &amp; Social Media Creator
      </h1>
      <p className="text-center text-base-content/70 mb-6">
        Compress images with smart quality &amp; format controls, or resize for
        social platforms.
      </p>

      <div className="card bg-base-100/70 backdrop-blur-xl shadow-lg border border-base-content/10">
        <div className="card-body">
          <h2 className="card-title mb-2">Upload an Image</h2>
          <div className="form-control">
            <label className="label">
              <span className="label-text">Choose an image file</span>
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={handleFileUpload}
              className="file-input file-input-bordered file-input-primary w-full"
            />
          </div>

          {isUploading && (
            <div className="mt-4">
              <progress className="progress progress-primary w-full"></progress>
            </div>
          )}

          {uploadedImage && (
            <div className="mt-6 space-y-6">
              {/* Format & Compression Controls */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="form-control">
                  <label className="label">
                    <span className="label-text font-semibold">
                      Aspect Ratio / Social Format
                    </span>
                  </label>
                  <select
                    className="select select-bordered w-full"
                    value={selectedFormat}
                    onChange={(e) => {
                      setIsTransforming(true);
                      setSelectedFormat(e.target.value as SocialFormat);
                    }}
                  >
                    {Object.keys(socialFormats).map((format) => (
                      <option key={format} value={format}>
                        {format}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-control">
                  <label className="label">
                    <span className="label-text font-semibold">
                      Output Format
                    </span>
                  </label>
                  <select
                    className="select select-bordered w-full"
                    value={outputFormat}
                    onChange={(e) => {
                      setIsTransforming(true);
                      setOutputFormat(e.target.value as ImageFormat);
                    }}
                  >
                    <option value="webp">WebP (Recommended)</option>
                    <option value="avif">AVIF (Smallest)</option>
                    <option value="jpg">JPEG</option>
                    <option value="png">PNG (Lossless)</option>
                    <option value="auto">Auto (Best for browser)</option>
                  </select>
                </div>
              </div>

              {/* Compression Quality Controls */}
              <div className="bg-base-200 p-4 rounded-xl space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold flex items-center gap-2">
                    <ImageIcon className="w-4 h-4 text-primary" />
                    Compression Quality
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
                      onClick={() => {
                        setIsTransforming(true);
                        setCompressionPreset(preset.key);
                      }}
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
                  <div className="pt-2">
                    <input
                      type="range"
                      min={10}
                      max={100}
                      value={customQuality}
                      onChange={(e) => {
                        setIsTransforming(true);
                        setCustomQuality(Number(e.target.value));
                      }}
                      className="range range-primary range-sm"
                    />
                    <div className="flex justify-between text-xs px-1 text-base-content/70">
                      <span>10% (Smallest)</span>
                      <span>50%</span>
                      <span>100% (Best)</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Compression Stats */}
              {originalSize !== null && (
                <div className="stats stats-vertical sm:stats-horizontal shadow w-full bg-base-200">
                  <div className="stat">
                    <div className="stat-figure text-primary">
                      <FileUp className="w-6 h-6" />
                    </div>
                    <div className="stat-title">Original Size</div>
                    <div className="stat-value text-xl">
                      {filesize(originalSize)}
                    </div>
                  </div>

                  <div className="stat">
                    <div className="stat-figure text-secondary">
                      <FileDown className="w-6 h-6" />
                    </div>
                    <div className="stat-title">Compressed Size</div>
                    <div className="stat-value text-xl">
                      {isMeasuring || compressedSize === null
                        ? "Calculating..."
                        : filesize(compressedSize)}
                    </div>
                  </div>

                  <div className="stat">
                    <div className="stat-title">Space Saved</div>
                    <div
                      className={`stat-value text-xl ${
                        compressionSavings !== null && compressionSavings > 0
                          ? "text-success"
                          : ""
                      }`}
                    >
                      {isMeasuring || compressionSavings === null
                        ? "..."
                        : `${compressionSavings}%`}
                    </div>
                  </div>
                </div>
              )}

              {/* Preview */}
              <div className="relative">
                <h3 className="text-lg font-semibold mb-2">Preview:</h3>
                <div className="flex justify-center relative min-h-[200px] bg-base-200 rounded-xl p-4">
                  {isTransforming && (
                    <div className="absolute inset-0 flex items-center justify-center bg-base-100/60 z-10 rounded-xl">
                      <span className="loading loading-spinner loading-lg"></span>
                    </div>
                  )}
                  <CldImage
                    width={targetWidth}
                    height={targetHeight}
                    src={uploadedImage}
                    sizes="100vw"
                    alt="compressed image preview"
                    crop={isOriginalAspect ? "scale" : "fill"}
                    aspectRatio={
                      isOriginalAspect
                        ? undefined
                        : socialFormats[selectedFormat].aspectRatio
                    }
                    gravity={isOriginalAspect ? undefined : "auto"}
                    quality={activeQuality}
                    format={outputFormat}
                    ref={imageRef}
                    onLoad={() => setIsTransforming(false)}
                    className="max-h-[480px] w-auto object-contain rounded-lg"
                  />
                </div>
              </div>

              <div className="card-actions justify-end">
                <button className="btn btn-primary" onClick={handleDownload}>
                  <Download className="w-4 h-4 mr-1" />
                  Download Compressed ({outputFormat.toUpperCase()})
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <AuthPromptModal
        open={showAuthPrompt}
        onClose={() => setShowAuthPrompt(false)}
        title="Sign up to upload & resize images"
        description="Create a free OptiVault account to upload and format images for social platforms. Already have an account? Sign in below."
      />
    </div>
  );
}
