import { getCldVideoUrl } from "next-cloudinary";

export const VIDEO_RESOLUTION_MAP: Record<
  string,
  { width?: number; height?: number }
> = {
  "1080p": { width: 1920, height: 1080 },
  "720p": { width: 1280, height: 720 },
  "480p": { width: 854, height: 480 },
  original: {},
};

const VALID_QUALITIES = new Set([
  "auto",
  "auto:best",
  "auto:good",
  "auto:eco",
  "auto:low",
]);

export function sanitizeQuality(quality?: string | null): string {
  if (quality && VALID_QUALITIES.has(quality)) return quality;
  return "auto:good";
}

export function sanitizeResolution(resolution?: string | null): string {
  if (resolution && resolution in VIDEO_RESOLUTION_MAP) return resolution;
  return "1080p";
}

export function buildCompressedVideoUrl(
  publicId: string,
  quality: string,
  resolution: string,
  cloudName?: string
): string {
  const safeQuality = sanitizeQuality(quality);
  const safeRes = sanitizeResolution(resolution);
  const dims = VIDEO_RESOLUTION_MAP[safeRes];

  return getCldVideoUrl(
    {
      src: publicId,
      ...(dims.width && dims.height
        ? { width: dims.width, height: dims.height, crop: "limit" }
        : {}),
      quality: safeQuality,
      format: "mp4",
    },
    cloudName ? { cloud: { cloudName } } : undefined
  );
}

export async function measureRemoteMediaBytes(
  url: string
): Promise<number | null> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 25000);

  try {
    const res = await fetch(url, {
      headers: { Range: "bytes=0-0" },
      signal: controller.signal,
    });

    const contentRange = res.headers.get("content-range");
    if (contentRange) {
      const total = Number(contentRange.split("/")[1]);
      if (Number.isFinite(total) && total > 0) {
        await res.body?.cancel().catch(() => {});
        return total;
      }
    }

    if (res.ok && res.body) {
      const reader = res.body.getReader();
      let total = 0;
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        total += value.byteLength;
      }
      return total > 0 ? total : null;
    }

    return null;
  } catch (err) {
    console.error("Failed to measure remote media bytes:", err);
    return null;
  } finally {
    clearTimeout(timeout);
  }
}
