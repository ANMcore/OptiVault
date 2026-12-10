"use client";
import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import axios from "axios";
import { useUser } from "@clerk/nextjs";
import VideoCard from "@/components/VideoCard";
import ImageCard from "@/components/ImageCard";
import type { Video, StoredImage } from "@/types";
import { ImagePlus, Video as VideoIcon, Lock } from "lucide-react";

type MediaFilter = "all" | "videos" | "images";

function Home() {
  const { isLoaded, isSignedIn } = useUser();
  const [videos, setVideos] = useState<Video[]>([]);
  const [images, setImages] = useState<StoredImage[]>([]);
  const [activeTab, setActiveTab] = useState<MediaFilter>("all");
  const [fetchedForSession, setFetchedForSession] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isLoaded || !isSignedIn) return;
    let cancelled = false;

    const loadMedia = async () => {
      const [videosRes, imagesRes] = await Promise.allSettled([
        axios.get("/api/videos"),
        axios.get("/api/images"),
      ]);

      if (cancelled) return;

      let bothFailed = true;
      if (
        videosRes.status === "fulfilled" &&
        Array.isArray(videosRes.value.data)
      ) {
        setVideos(videosRes.value.data);
        bothFailed = false;
      }
      if (
        imagesRes.status === "fulfilled" &&
        Array.isArray(imagesRes.value.data)
      ) {
        setImages(imagesRes.value.data);
        bothFailed = false;
      }

      if (bothFailed) {
        setError("Failed to fetch media from vault");
      }
      setFetchedForSession(true);
    };

    loadMedia();
    return () => {
      cancelled = true;
    };
  }, [isLoaded, isSignedIn]);

  const handleDownload = useCallback((url: string, title: string) => {
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `${title}.mp4`);
    link.setAttribute("target", "_blank");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }, []);

  const handleImageDelete = useCallback((publicId: string) => {
    setImages((prev) => prev.filter((img) => img.publicId !== publicId));
  }, []);

  const loading = !isLoaded || (Boolean(isSignedIn) && !fetchedForSession);

  if (loading) {
    return (
      <div className="container mx-auto p-4 flex items-center justify-center min-h-[300px]">
        <span className="loading loading-spinner loading-lg"></span>
      </div>
    );
  }

  if (error && videos.length === 0 && images.length === 0) {
    return <div className="container mx-auto p-4 text-error">{error}</div>;
  }

  const showVideos = activeTab === "all" || activeTab === "videos";
  const showImages = activeTab === "all" || activeTab === "images";

  return (
    <div className="container mx-auto p-4 space-y-6">
      {/* Header + Quick Upload Actions */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Media Vault</h1>
          <p className="text-sm text-base-content/70">
            Store, compress, and download your videos and images.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link href="/image-upload" className="btn btn-primary btn-sm">
            <ImagePlus className="w-4 h-4 mr-1" />
            Upload Image
          </Link>
          <Link href="/video-upload" className="btn btn-secondary btn-sm">
            <VideoIcon className="w-4 h-4 mr-1" />
            Upload Video
          </Link>
        </div>
      </div>

      {/* Filter Tabs */}
      <div
        role="tablist"
        className="tabs tabs-boxed w-fit bg-base-100/65 backdrop-blur-md border border-base-content/10"
      >
        <button
          type="button"
          role="tab"
          onClick={() => setActiveTab("all")}
          className={`tab ${activeTab === "all" ? "tab-active" : ""}`}
        >
          All ({videos.length + images.length})
        </button>
        <button
          type="button"
          role="tab"
          onClick={() => setActiveTab("images")}
          className={`tab ${activeTab === "images" ? "tab-active" : ""}`}
        >
          Images ({images.length})
        </button>
        <button
          type="button"
          role="tab"
          onClick={() => setActiveTab("videos")}
          className={`tab ${activeTab === "videos" ? "tab-active" : ""}`}
        >
          Videos ({videos.length})
        </button>
      </div>

      {!isSignedIn ? (
        <div className="rounded-2xl border border-base-content/10 bg-base-100/65 backdrop-blur-xl shadow-sm p-10 text-center space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mx-auto">
            <Lock className="w-6 h-6" />
          </div>
          <div className="space-y-1 max-w-md mx-auto">
            <h2 className="text-lg font-semibold">
              Your personal media vault is empty
            </h2>
            <p className="text-sm text-base-content/70">
              Explore the Image Upload, Video Upload, or Social Share layouts
              from the sidebar — or sign up to upload and view your stored
              media.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <Link href="/sign-up" className="btn btn-primary btn-sm">
              Sign up free
            </Link>
            <Link href="/sign-in" className="btn btn-outline btn-sm">
              Already have an account? Sign in
            </Link>
          </div>
        </div>
      ) : (
        <>
          {/* Images Section */}
          {showImages && (
            <section className="space-y-3">
              <h2 className="text-xl font-semibold">Images</h2>
              {images.length === 0 ? (
                <div className="rounded-2xl border border-base-content/10 bg-base-100/60 backdrop-blur-md p-8 text-center text-base-content/70">
                  No images uploaded yet.{" "}
                  <Link href="/image-upload" className="link link-primary">
                    Upload your first image
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {images.map((image) => (
                    <ImageCard
                      key={image.publicId}
                      image={image}
                      onDelete={handleImageDelete}
                    />
                  ))}
                </div>
              )}
            </section>
          )}

          {/* Videos Section */}
          {showVideos && (
            <section className="space-y-3">
              <h2 className="text-xl font-semibold">Videos</h2>
              {videos.length === 0 ? (
                <div className="rounded-2xl border border-base-content/10 bg-base-100/60 backdrop-blur-md p-8 text-center text-base-content/70">
                  No videos uploaded yet.{" "}
                  <Link href="/video-upload" className="link link-primary">
                    Upload your first video
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {videos.map((video) => (
                    <VideoCard
                      key={video.id}
                      video={video}
                      onDownload={handleDownload}
                    />
                  ))}
                </div>
              )}
            </section>
          )}
        </>
      )}
    </div>
  );
}

export default Home;
