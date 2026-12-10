import React, { useState, useEffect, useCallback } from "react";
import { getCldImageUrl, getCldVideoUrl } from "next-cloudinary";
import {
  Download,
  Clock,
  FileDown,
  FileUp,
  Trash2,
} from "lucide-react";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import { filesize } from "filesize";
import { Video } from "@/types";
import { buildCompressedVideoUrl } from "@/lib/video";
import axios from "axios";

dayjs.extend(relativeTime);

interface VideoCardProps {
  video: Video;
  onDownload: (url: string, title: string) => void;
}

const VideoCard: React.FC<VideoCardProps> = ({
  video,
  onDownload,
}) => {

  const [isHovered, setIsHovered] = useState(false);
  const [previewError, setPreviewError] = useState(false);
  const [selectedQuality, setSelectedQuality] = useState<string>(
    video.compressionQuality || "auto:good"
  );
  const [selectedResolution, setSelectedResolution] = useState<string>(
    video.targetResolution || "1080p"
  );
  const [measuredResult, setMeasuredResult] = useState<{
    key: string;
    bytes: number;
  } | null>(null);
  const [failedKey, setFailedKey] = useState<string | null>(null);

  const currentKey = `${selectedQuality}|${selectedResolution}`;
  const storedOriginal = Number(video.originalSize) || 0;
  const storedCompressed = Number(video.compressedSize) || 0;
  const isDefaultSelection =
    selectedQuality === (video.compressionQuality || "auto:good") &&
    selectedResolution === (video.targetResolution || "1080p");
  const needsMeasurement =
    !isDefaultSelection ||
    storedCompressed <= 0 ||
    storedCompressed >= storedOriginal;

  const isMeasuring =
    needsMeasurement &&
    measuredResult?.key !== currentKey &&
    failedKey !== currentKey;

  const activeCompressedSize =
    measuredResult?.key === currentKey
      ? measuredResult.bytes
      : storedCompressed;

  useEffect(() => {
    if (!needsMeasurement || measuredResult?.key === currentKey) return;
    let cancelled = false;

    axios
      .get<{ bytes: number }>("/api/video-size", {
        params: {
          publicId: video.publicId,
          quality: selectedQuality,
          resolution: selectedResolution,
        },
      })
      .then((res) => {
        if (!cancelled && typeof res.data?.bytes === "number") {
          setMeasuredResult({ key: currentKey, bytes: res.data.bytes });
        }
      })
      .catch(() => {
        if (!cancelled) {
          setFailedKey(currentKey);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [
    needsMeasurement,
    measuredResult?.key,
    currentKey,
    video.publicId,
    selectedQuality,
    selectedResolution,
  ]);

  const getThumbnailUrl = useCallback((publicId: string) => {
    return getCldImageUrl({
      src: publicId,
      width: 400,
      height: 225,
      crop: "fill",
      gravity: "auto",
      format: "jpg",
      quality: "auto",
      assetType: "video",
    });
  }, []);

  const getFullVideoUrl = useCallback(
    (publicId: string, quality: string, resolution: string) => {
      return buildCompressedVideoUrl(publicId, quality, resolution);
    },
    []
  );

  const getPreviewVideoUrl = useCallback(
    (publicId: string, quality: string) => {
      return getCldVideoUrl({
        src: publicId,
        width: 400,
        height: 225,
        quality,
        format: "mp4",
      });
    },
    []
  );

  const formatSize = useCallback((size: number) => {
    return filesize(size);
  }, []);

  const formatDuration = useCallback((seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.round(seconds % 60);

    return `${minutes}:${remainingSeconds
      .toString()
      .padStart(2, "0")}`;
  }, []);

  const compressionPercentage =
    storedOriginal > 0
      ? Math.max(
          0,
          Math.round((1 - activeCompressedSize / storedOriginal) * 100)
        )
      : 0;

  const handlePreviewError = () => {
    setPreviewError(true);
  };

  return (
    <div
      className="card bg-base-100/70 backdrop-blur-xl border border-base-content/10 shadow-[0_8px_30px_rgba(0,0,0,0.08)] hover:shadow-[0_14px_38px_rgba(0,0,0,0.12)] transition-all duration-300"
      onMouseEnter={() => {
        setPreviewError(false);
        setIsHovered(true);
      }}
      onMouseLeave={() => {
        setPreviewError(false);
        setIsHovered(false);
      }}
    >

      {/* VIDEO / THUMBNAIL */}
      <figure className="aspect-video relative">

        {isHovered ? (
          previewError ? (
            <div className="w-full h-full flex items-center justify-center bg-gray-200">
              <p className="text-red-500">
                Preview not available
              </p>
            </div>
          ) : (
            <video
              src={getPreviewVideoUrl(video.publicId, selectedQuality)}
              autoPlay
              muted
              className="w-full h-full object-cover"
              onError={handlePreviewError}
              onTimeUpdate={(e) => {
                if (e.currentTarget.currentTime >= 10) {
                  e.currentTarget.currentTime = 0;
                  e.currentTarget.play();
                }
              }}
            />
          )
        ) : (
          <img
            src={getThumbnailUrl(video.publicId)}
            alt={video.title}
            className="w-full h-full object-cover"
          />
        )}

        {/* DURATION */}
        <div className="absolute bottom-2 right-2 bg-base-100 bg-opacity-70 px-2 py-1 rounded-lg text-sm flex items-center">
          <Clock size={16} className="mr-1" />
          {formatDuration(Number(video.duration))}
        </div>
      </figure>

      {/* BODY */}
      <div className="card-body p-4">

        <h2 className="card-title text-lg font-bold">
          {video.title}
        </h2>

        <p className="text-sm text-base-content opacity-70 mb-4">
          {video.description}
        </p>

        <p className="text-sm text-base-content opacity-70 mb-4">
          Uploaded {dayjs(video.createdAt).fromNow()}
        </p>

        {/* FILE INFO */}
        <div className="grid grid-cols-2 gap-4 text-sm">

          <div className="flex items-center">
            <FileUp
              size={18}
              className="mr-2 text-primary"
            />

            <div>
              <div className="font-semibold">
                Original
              </div>

              <div>
                {formatSize(Number(video.originalSize))}
              </div>
            </div>
          </div>

          <div className="flex items-center">
            <FileDown
              size={18}
              className="mr-2 text-secondary"
            />

            <div>
              <div className="font-semibold">
                Compressed
              </div>

              <div>
                {isMeasuring ? (
                  <span className="text-base-content/60">Calculating...</span>
                ) : (
                  formatSize(activeCompressedSize)
                )}
              </div>
            </div>
          </div>
        </div>

        {/* COMPRESSION PROPERTY */}
        <div className="flex flex-wrap items-center justify-between gap-2 mt-3 pt-3 border-t border-base-300">
          <div className="flex flex-wrap items-center gap-1.5">
            <select
              aria-label="Target resolution"
              className="select select-bordered select-xs"
              value={selectedResolution}
              onChange={(e) => setSelectedResolution(e.target.value)}
            >
              <option value="original">Original</option>
              <option value="1080p">1080p</option>
              <option value="720p">720p</option>
              <option value="480p">480p</option>
            </select>
            <select
              aria-label="Compression quality"
              className="select select-bordered select-xs"
              value={selectedQuality}
              onChange={(e) => setSelectedQuality(e.target.value)}
            >
              <option value="auto:best">Best (auto:best)</option>
              <option value="auto:good">Balanced (auto:good)</option>
              <option value="auto:eco">Eco (auto:eco)</option>
              <option value="auto:low">Max Compress (auto:low)</option>
            </select>
          </div>
        </div>

        {/* FOOTER */}
        <div className="flex items-center justify-between mt-3">

          <div className="text-sm font-semibold">
            Compression:{" "}
            <span className="text-accent">
              {isMeasuring ? "..." : `${compressionPercentage}%`}
            </span>
          </div>

          <div className="flex items-center gap-2">

            {/* DOWNLOAD */}
            <button
              className="btn btn-primary btn-sm"
              onClick={() =>
                onDownload(
                  getFullVideoUrl(
                    video.publicId,
                    selectedQuality,
                    selectedResolution
                  ),
                  video.title
                )
              }
            >
              <Download size={16} />
            </button>

            {/* DELETE */}
            <button
              className="btn btn-error btn-sm"
              onClick={async () => {

                try {

                  await axios.delete(
                    `/api/videos/${video.id}`
                  );

                  window.location.reload();

                } catch (error) {

                  console.log(error);

                }

              }}
            >
              <Trash2 size={16} />
            </button>

          </div>
        </div>
      </div>
    </div>
  );
};

export default VideoCard;