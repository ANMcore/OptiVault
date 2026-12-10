import Link from "next/link";
import { auth } from "@clerk/nextjs/server";
import CompressionShowcase from "@/components/CompressionShowcase";
import {
  Layers,
  HardDrive,
  Image as ImageIcon,
  Video as VideoIcon,
  Share2,
  ArrowRight,
  Check,
} from "lucide-react";

export default async function LandingPage() {
  const { userId } = await auth();

  return (
    <div className="min-h-screen bg-black text-white flex flex-col relative overflow-x-hidden">
      {/* Subtle Neutral Depth Sheen for Pure Black Glass Refraction */}
      <div className="pointer-events-none fixed -top-40 left-1/4 w-[520px] h-[520px] rounded-full bg-white/[0.03] blur-3xl" />
      <div className="pointer-events-none fixed bottom-0 right-1/4 w-[420px] h-[420px] rounded-full bg-zinc-400/[0.04] blur-3xl" />

      {/* Sticky Pure Black Glass Header */}
      <header className="sticky top-0 z-30 bg-black/80 backdrop-blur-xl border-b border-white/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-white text-black flex items-center justify-center">
              <Layers className="w-4 h-4" />
            </div>
            <span className="font-semibold text-lg tracking-tight text-white">
              OptiVault
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-zinc-400">
            <a
              href="#solutions"
              className="hover:text-white transition-colors"
            >
              Solutions
            </a>
            <a
              href="#performance"
              className="hover:text-white transition-colors"
            >
              Performance
            </a>
            <a
              href="#workflow"
              className="hover:text-white transition-colors"
            >
              Workflow
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            {userId ? (
              <Link
                href="/home"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white text-black text-sm font-medium hover:bg-zinc-200 transition-all"
              >
                Open vault
                <ArrowRight className="w-4 h-4" />
              </Link>
            ) : (
              <>
                <Link
                  href="/sign-in"
                  className="px-3.5 py-2 rounded-xl text-sm font-medium text-zinc-300 hover:text-white hover:bg-white/[0.07] transition-all"
                >
                  Sign in
                </Link>
                <Link
                  href="/home"
                  className="px-4 py-2 rounded-xl bg-white text-black text-sm font-medium hover:bg-zinc-200 transition-all"
                >
                  Get started
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="relative z-10 grow">
        {/* Editorial Split Hero Section */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-14 pb-20 sm:pt-20 sm:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center px-3.5 py-1 rounded-full bg-white/[0.06] backdrop-blur-md border border-white/10 text-xs font-medium text-zinc-300">
                Media Storage &amp; Compression Platform
              </div>

              <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-white leading-[1.12]">
                Store, compress, and deliver media{" "}
                <span className="text-emerald-400">built for speed.</span>
              </h1>

              <p className="text-base sm:text-lg text-zinc-400 leading-relaxed max-w-xl">
                Keep all your images and HD videos in one cloud vault. Reduce
                file weights without losing visual sharpness and export assets
                ready for any screen or social feed.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                {userId ? (
                  <Link
                    href="/home"
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white text-black text-sm font-medium hover:bg-zinc-200 transition-all"
                  >
                    Go to your vault
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                ) : (
                  <>
                    <Link
                      href="/home"
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white text-black text-sm font-medium hover:bg-zinc-200 transition-all"
                    >
                      Get started free
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                    <Link
                      href="/sign-in"
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white/[0.06] backdrop-blur-md border border-white/10 text-zinc-200 text-sm font-medium hover:bg-white/[0.12] transition-all"
                    >
                      Sign in
                    </Link>
                  </>
                )}
              </div>

              {/* Compact Proof Strip */}
              <div className="pt-5 border-t border-white/10 grid grid-cols-3 gap-4 max-w-md">
                <div>
                  <div className="text-xl font-bold text-white">85%</div>
                  <div className="text-xs text-zinc-500">Avg. size saved</div>
                </div>
                <div>
                  <div className="text-xl font-bold text-white">
                    WebP / AVIF
                  </div>
                  <div className="text-xs text-zinc-500">Modern formats</div>
                </div>
                <div>
                  <div className="text-xl font-bold text-white">
                    1080p–480p
                  </div>
                  <div className="text-xs text-zinc-500">Video scaling</div>
                </div>
              </div>
            </div>

            {/* Right Interactive Product Preview */}
            <div className="lg:col-span-6">
              <CompressionShowcase />
            </div>
          </div>
        </section>

        {/* Solutions Grid */}
        <section
          id="solutions"
          className="bg-zinc-950/70 border-y border-white/10 py-20"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold uppercase tracking-wider text-emerald-400 mb-2">
                  Core Capabilities
                </p>
                <h2 className="text-2xl sm:text-3xl font-bold text-white">
                  Everything you need to manage and optimize media
                </h2>
              </div>
              <Link
                href="/home"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-300 hover:text-white transition-colors"
              >
                Explore workspace
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Solution 1: Cloud Vault */}
              <div className="glass-dark rounded-2xl p-7 flex flex-col justify-between transition-all duration-300">
                <div>
                  <div className="w-11 h-11 rounded-xl bg-white/[0.06] border border-white/10 text-white flex items-center justify-center mb-5">
                    <HardDrive className="w-5 h-5" />
                  </div>
                  <h3 className="text-xl font-semibold text-white mb-2">
                    Cloud Media Vault
                  </h3>
                  <p className="text-sm text-zinc-400 leading-relaxed mb-5">
                    Organize both images and videos in a unified dashboard with
                    instant hover previews, size analytics, and one-click
                    downloads.
                  </p>
                  <ul className="space-y-2 text-sm text-zinc-300 mb-6">
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                      Filter seamlessly across All, Images, and Videos
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                      Real-time original vs. compressed size tracking
                    </li>
                  </ul>
                </div>
                <Link
                  href="/home"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-white hover:text-emerald-400 transition-colors"
                >
                  Open Media Vault
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

              {/* Solution 2: Image Compression */}
              <div className="glass-dark rounded-2xl p-7 flex flex-col justify-between transition-all duration-300">
                <div>
                  <div className="w-11 h-11 rounded-xl bg-white/[0.06] border border-white/10 text-white flex items-center justify-center mb-5">
                    <ImageIcon className="w-5 h-5" />
                  </div>
                  <h3 className="text-xl font-semibold text-white mb-2">
                    Image Compression &amp; Format Studio
                  </h3>
                  <p className="text-sm text-zinc-400 leading-relaxed mb-5">
                    Upload images with precision quality presets or a custom
                    10–100% slider, and convert cleanly to modern web formats.
                  </p>
                  <ul className="space-y-2 text-sm text-zinc-300 mb-6">
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                      Export to WebP, AVIF, JPEG, or lossless PNG
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                      Live byte savings calculated before download
                    </li>
                  </ul>
                </div>
                <Link
                  href="/image-upload"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-white hover:text-emerald-400 transition-colors"
                >
                  Try Image Compressor
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

              {/* Solution 3: Video Compression */}
              <div className="glass-dark rounded-2xl p-7 flex flex-col justify-between transition-all duration-300">
                <div>
                  <div className="w-11 h-11 rounded-xl bg-white/[0.06] border border-white/10 text-white flex items-center justify-center mb-5">
                    <VideoIcon className="w-5 h-5" />
                  </div>
                  <h3 className="text-xl font-semibold text-white mb-2">
                    Adaptive Video Transcoding
                  </h3>
                  <p className="text-sm text-zinc-400 leading-relaxed mb-5">
                    Upload videos up to 70 MB and switch compression profiles
                    and resolution tiers dynamically with zero quality guesswork.
                  </p>
                  <ul className="space-y-2 text-sm text-zinc-300 mb-6">
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                      4 quality modes: Best, Good, Eco, and Low
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                      Scale on demand to Original, 1080p, 720p, or 480p
                    </li>
                  </ul>
                </div>
                <Link
                  href="/video-upload"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-white hover:text-emerald-400 transition-colors"
                >
                  Open Video Studio
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

              {/* Solution 4: Social Resizing */}
              <div className="glass-dark rounded-2xl p-7 flex flex-col justify-between transition-all duration-300">
                <div>
                  <div className="w-11 h-11 rounded-xl bg-white/[0.06] border border-white/10 text-white flex items-center justify-center mb-5">
                    <Share2 className="w-5 h-5" />
                  </div>
                  <h3 className="text-xl font-semibold text-white mb-2">
                    Social Media Resizer
                  </h3>
                  <p className="text-sm text-zinc-400 leading-relaxed mb-5">
                    Automatically reframe images for every major social channel
                    with subject-aware gravity while compressing output size.
                  </p>
                  <ul className="space-y-2 text-sm text-zinc-300 mb-6">
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                      Instagram (1:1, 4:5), X/Twitter (16:9, 3:1), Facebook
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                      Original aspect ratio mode for pure compression
                    </li>
                  </ul>
                </div>
                <Link
                  href="/social-share"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-white hover:text-emerald-400 transition-colors"
                >
                  Open Social Creator
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Performance Metrics Strip */}
        <section
          id="performance"
          className="max-w-6xl mx-auto px-4 sm:px-6 pt-16 pb-6"
        >
          <div className="glass-dark rounded-3xl p-8 grid grid-cols-2 lg:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-3xl font-bold text-white">Up to 90%</div>
              <div className="mt-1 text-sm text-zinc-400">
                Image compression ratio
              </div>
            </div>
            <div>
              <div className="text-3xl font-bold text-white">70 MB</div>
              <div className="mt-1 text-sm text-zinc-400">
                Max video upload size
              </div>
            </div>
            <div>
              <div className="text-3xl font-bold text-white">4 Tiers</div>
              <div className="mt-1 text-sm text-zinc-400">
                Adaptive video presets
              </div>
            </div>
            <div>
              <div className="text-3xl font-bold text-white">1-Click</div>
              <div className="mt-1 text-sm text-zinc-400">
                Optimized format download
              </div>
            </div>
          </div>
        </section>

        {/* 3-Step Workflow Section */}
        <section
          id="workflow"
          className="max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-20"
        >
          <div className="text-center max-w-2xl mx-auto mb-12">
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-400 mb-2">
              Workflow
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-white">
              How OptiVault works
            </h2>
            <p className="mt-2 text-zinc-400">
              Preview the workspace layout freely and sign up only when you are
              ready to upload.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="glass-dark rounded-2xl p-6 transition-all duration-300">
              <div className="text-2xl font-bold text-emerald-400 mb-3">01</div>
              <h3 className="font-semibold text-white mb-1.5">
                Explore the workspace
              </h3>
              <p className="text-sm text-zinc-400 leading-relaxed">
                Open the Media Vault, Image Upload, or Video Upload pages to
                inspect every compression option upfront.
              </p>
            </div>

            <div className="glass-dark rounded-2xl p-6 transition-all duration-300">
              <div className="text-2xl font-bold text-emerald-400 mb-3">02</div>
              <h3 className="font-semibold text-white mb-1.5">
                Sign up or sign in to upload
              </h3>
              <p className="text-sm text-zinc-400 leading-relaxed">
                When you&apos;re ready to upload a file, create a free account
                or sign in with an existing one in seconds.
              </p>
            </div>

            <div className="glass-dark rounded-2xl p-6 transition-all duration-300">
              <div className="text-2xl font-bold text-emerald-400 mb-3">03</div>
              <h3 className="font-semibold text-white mb-1.5">
                Store &amp; download anytime
              </h3>
              <p className="text-sm text-zinc-400 leading-relaxed">
                Track compressed sizes in your private vault and export assets
                in your preferred resolution or format.
              </p>
            </div>
          </div>
        </section>

        {/* Conversion CTA Card */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-20">
          <div className="glass-dark rounded-3xl p-8 sm:p-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="max-w-xl">
              <h2 className="text-2xl sm:text-3xl font-bold text-white">
                Ready to lighten your media workflow?
              </h2>
              <p className="mt-2 text-zinc-400">
                Jump into the workspace now, or sign in to manage your stored
                videos and images.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              {userId ? (
                <Link
                  href="/home"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white text-black text-sm font-medium hover:bg-zinc-200 transition-all"
                >
                  Open vault
                  <ArrowRight className="w-4 h-4" />
                </Link>
              ) : (
                <>
                  <Link
                    href="/sign-up"
                    className="px-6 py-3 rounded-xl bg-white text-black text-sm font-medium hover:bg-zinc-200 transition-all"
                  >
                    Create free account
                  </Link>
                  <Link
                    href="/sign-in"
                    className="px-6 py-3 rounded-xl bg-white/[0.06] backdrop-blur-md border border-white/10 text-zinc-200 text-sm font-medium hover:bg-white/[0.12] transition-all"
                  >
                    Sign in
                  </Link>
                </>
              )}
            </div>
          </div>
        </section>
      </main>

      {/* Multi-Column Pure Black Glass Footer */}
      <footer className="relative z-10 border-t border-white/10 bg-black/90 backdrop-blur-xl py-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 grid grid-cols-1 sm:grid-cols-3 gap-8 text-sm">
          <div className="space-y-2">
            <div className="flex items-center gap-2 font-semibold text-white text-base">
              <div className="w-7 h-7 rounded-lg bg-white text-black flex items-center justify-center">
                <Layers className="w-3.5 h-3.5" />
              </div>
              <span>OptiVault</span>
            </div>
            <p className="text-zinc-500 max-w-xs leading-relaxed">
              Cloud media storage and adaptive compression for images and
              videos.
            </p>
          </div>

          <div className="space-y-2">
            <div className="font-semibold text-white">Workspace</div>
            <ul className="space-y-1.5 text-zinc-400">
              <li>
                <Link href="/home" className="hover:text-white transition-colors">
                  Media Vault
                </Link>
              </li>
              <li>
                <Link
                  href="/image-upload"
                  className="hover:text-white transition-colors"
                >
                  Image Upload &amp; Compress
                </Link>
              </li>
              <li>
                <Link
                  href="/video-upload"
                  className="hover:text-white transition-colors"
                >
                  Video Upload &amp; Compress
                </Link>
              </li>
              <li>
                <Link
                  href="/social-share"
                  className="hover:text-white transition-colors"
                >
                  Social Media Creator
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-2">
            <div className="font-semibold text-white">Account</div>
            <ul className="space-y-1.5 text-zinc-400">
              <li>
                <Link
                  href="/sign-up"
                  className="hover:text-white transition-colors"
                >
                  Sign up
                </Link>
              </li>
              <li>
                <Link
                  href="/sign-in"
                  className="hover:text-white transition-colors"
                >
                  Sign in
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </footer>
    </div>
  );
}
