"use client";

import React, { useState } from "react";
import { Image as ImageIcon, Video as VideoIcon, ArrowRight } from "lucide-react";

type MediaTab = "image" | "video";

const IMAGE_PROFILES = [
  {
    id: "auto",
    label: "Auto Smart",
    originalLabel: "4.8 MB",
    originalDetail: "Original PNG",
    compressedLabel: "620 KB",
    compressedDetail: "WebP • Auto quality",
    savings: 87,
    barPercent: 13,
  },
  {
    id: "balanced",
    label: "Balanced (65%)",
    originalLabel: "4.8 MB",
    originalDetail: "Original PNG",
    compressedLabel: "410 KB",
    compressedDetail: "WebP • 65% quality",
    savings: 91,
    barPercent: 9,
  },
  {
    id: "avif",
    label: "Compact (40%)",
    originalLabel: "4.8 MB",
    originalDetail: "Original PNG",
    compressedLabel: "265 KB",
    compressedDetail: "AVIF • 40% quality",
    savings: 94,
    barPercent: 6,
  },
] as const;

const VIDEO_PROFILES = [
  {
    id: "auto:best",
    label: "Best",
    originalLabel: "64.0 MB",
    originalDetail: "1080p MP4",
    compressedLabel: "38.4 MB",
    compressedDetail: "1080p • auto:best",
    savings: 40,
    barPercent: 60,
  },
  {
    id: "auto:good",
    label: "Balanced",
    originalLabel: "64.0 MB",
    originalDetail: "1080p MP4",
    compressedLabel: "24.3 MB",
    compressedDetail: "1080p • auto:good",
    savings: 62,
    barPercent: 38,
  },
  {
    id: "auto:eco",
    label: "Eco",
    originalLabel: "64.0 MB",
    originalDetail: "1080p MP4",
    compressedLabel: "14.1 MB",
    compressedDetail: "720p • auto:eco",
    savings: 78,
    barPercent: 22,
  },
  {
    id: "auto:low",
    label: "Smallest",
    originalLabel: "64.0 MB",
    originalDetail: "1080p MP4",
    compressedLabel: "8.9 MB",
    compressedDetail: "480p • auto:low",
    savings: 86,
    barPercent: 14,
  },
] as const;

export default function CompressionShowcase() {
  const [activeTab, setActiveTab] = useState<MediaTab>("image");
  const [imageProfileIdx, setImageProfileIdx] = useState(0);
  const [videoProfileIdx, setVideoProfileIdx] = useState(2);

  const current =
    activeTab === "image"
      ? IMAGE_PROFILES[imageProfileIdx]
      : VIDEO_PROFILES[videoProfileIdx];

  return (
    <div className="glass-dark rounded-3xl p-5 sm:p-7 w-full transition-all duration-300">
      {/* Top Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-white/10">
        <div className="inline-flex rounded-xl bg-white/[0.04] border border-white/10 p-1">
          <button
            type="button"
            onClick={() => setActiveTab("image")}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all cursor-pointer ${
              activeTab === "image"
                ? "bg-white text-black shadow-xs"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            <ImageIcon className="w-4 h-4" />
            Image
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("video")}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all cursor-pointer ${
              activeTab === "video"
                ? "bg-white text-black shadow-xs"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            <VideoIcon className="w-4 h-4" />
            Video
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {activeTab === "image"
            ? IMAGE_PROFILES.map((profile, idx) => (
                <button
                  key={profile.id}
                  type="button"
                  onClick={() => setImageProfileIdx(idx)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer border ${
                    imageProfileIdx === idx
                      ? "bg-white text-black border-white"
                      : "bg-white/[0.04] border-white/10 text-zinc-400 hover:text-white hover:bg-white/[0.08]"
                  }`}
                >
                  {profile.label}
                </button>
              ))
            : VIDEO_PROFILES.map((profile, idx) => (
                <button
                  key={profile.id}
                  type="button"
                  onClick={() => setVideoProfileIdx(idx)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer border ${
                    videoProfileIdx === idx
                      ? "bg-white text-black border-white"
                      : "bg-white/[0.04] border-white/10 text-zinc-400 hover:text-white hover:bg-white/[0.08]"
                  }`}
                >
                  {profile.label}
                </button>
              ))}
        </div>
      </div>

      {/* Clean Before & After Size Comparison */}
      <div className="mt-6 grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] items-center gap-4">
        <div className="rounded-2xl bg-white/[0.03] border border-white/10 p-4 text-left">
          <div className="text-xs font-medium text-zinc-400">Original file</div>
          <div className="mt-1 text-2xl font-semibold text-white">
            {current.originalLabel}
          </div>
          <div className="mt-0.5 text-xs text-zinc-500">
            {current.originalDetail}
          </div>
        </div>

        <div className="hidden sm:flex items-center justify-center w-9 h-9 rounded-full bg-white/[0.05] border border-white/10 text-zinc-400">
          <ArrowRight className="w-4 h-4" />
        </div>

        <div className="rounded-2xl bg-emerald-500/[0.08] border border-emerald-400/25 p-4 text-left">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-emerald-300">
              Compressed
            </span>
            <span className="text-xs font-semibold text-emerald-300 bg-emerald-500/20 px-2.5 py-0.5 rounded-full">
              {current.savings}% smaller
            </span>
          </div>
          <div className="mt-1 text-2xl font-semibold text-white">
            {current.compressedLabel}
          </div>
          <div className="mt-0.5 text-xs text-zinc-300">
            {current.compressedDetail}
          </div>
        </div>
      </div>

      {/* Visual Size Ratio Bar */}
      <div className="mt-5 space-y-2">
        <div className="flex justify-between text-xs text-zinc-400">
          <span>Compressed footprint vs. original</span>
          <span className="font-medium text-zinc-200">
            {current.barPercent}% of original size
          </span>
        </div>
        <div className="h-2.5 w-full rounded-full bg-white/10 overflow-hidden">
          <div
            className="h-full rounded-full bg-emerald-400 transition-all duration-300"
            style={{ width: `${current.barPercent}%` }}
          />
        </div>
      </div>
    </div>
  );
}
