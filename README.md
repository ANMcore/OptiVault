
<div align="center">

# ⚡ OptiVault

### Store Smart. Compress Better. Deliver Faster.

**A Cloud-Based Media Storage, Compression & Optimization Platform**

[![Next.js](https://img.shields.io/badge/Next.js-15-black?logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Cloudinary](https://img.shields.io/badge/Cloudinary-Media%20Optimization-3448C5?logo=cloudinary)](https://cloudinary.com/)
[![Prisma](https://img.shields.io/badge/Prisma-ORM-2D3748?logo=prisma)](https://www.prisma.io/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Database-4169E1?logo=postgresql)](https://www.postgresql.org/)

</div>

---

## 🚀 Overview

**OptiVault** is a full-stack cloud-based media management and optimization platform designed to simplify how users store, compress, resize, and deliver images and videos.

It combines adaptive compression, intelligent media transformations, secure cloud storage, and social media optimization into a unified workspace.

Whether it's reducing image sizes without significant quality loss, transcoding HD videos, or preparing images for different social media platforms, OptiVault provides an efficient solution for managing digital media.

## ✨ Key Features

### 🖼️ Image Vault & Compressor
- Upload and securely store images in the cloud.
- Multiple compression presets: Auto, 85%, 65%, and 40%.
- Custom compression quality slider (10–100%).
- Convert images into WebP, AVIF, JPEG, and PNG.
- Compare original and compressed file sizes.
- View compression percentage and storage savings.
- Download optimized images.

### 🎬 Video Vault & Transcoding
- Direct video uploads up to 70 MB.
- Adaptive video compression with four quality tiers:
  - `auto:best`
  - `auto:good`
  - `auto:eco`
  - `auto:low`
- Resolution scaling: Original, 1080p, 720p, and 480p.
- Dynamic video size measurement.
- Video previews and optimized downloads.
- Cloudinary-powered video transformations.

### 📱 Social Media Creator
- Optimize images for Instagram, X (Twitter), and Facebook.
- Automatic subject-aware cropping using Cloudinary gravity.
- Platform-specific aspect ratios.
- Original aspect ratio support.
- Live compression and file-size comparison.

### 🔐 Authentication & Media Vault
- Secure authentication using Clerk.
- Protected media upload and management operations.
- Centralized dashboard for images and videos.
- Separate Images and Videos views.
- Delete stored media with synchronized cloud cleanup.
- Guest-friendly workspace preview.

---

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| Next.js 15 | Full-stack framework |
| React 19 | Frontend UI |
| TypeScript | Type safety |
| Tailwind CSS v4 | Styling |
| DaisyUI v5 | UI components |
| Clerk | Authentication |
| Cloudinary | Media storage, compression and transcoding |
| Prisma ORM | Database management |
| PostgreSQL | Database |
| Axios | HTTP requests and upload progress |

---

## 🏗️ System Architecture

```mermaid
flowchart TD
    A[Next.js Frontend] --> B[Clerk Authentication]
    B --> C[Next.js API Routes]

    C --> D[Image Upload API]
    C --> E[Video Upload API]
    C --> F[Media Management API]

    D --> G[Cloudinary]
    E --> G
    F --> G

    E --> H[Video Optimization Logic]
    H --> G

    C --> I[Prisma ORM]
    I --> J[(PostgreSQL)]

    G --> K[Optimized Media CDN]
    K --> A
```

## 📂 Project Structure

```text
optivault/
│
├── app/
│   ├── (app)/
│   │   ├── home/
│   │   │   └── page.tsx
│   │   ├── image-upload/
│   │   │   └── page.tsx
│   │   ├── video-upload/
│   │   │   └── page.tsx
│   │   ├── social-share/
│   │   │   └── page.tsx
│   │   └── layout.tsx
│   │
│   ├── (auth)/
│   │   ├── sign-in/
│   │   │   └── [[...sign-in]]/
│   │   │       └── page.tsx
│   │   └── sign-up/
│   │       └── [[...sign-up]]/
│   │           └── page.tsx
│   │
│   ├── api/
│   │   ├── image-upload/
│   │   │   └── route.ts
│   │   ├── images/
│   │   │   └── route.ts
│   │   ├── video-upload/
│   │   │   └── route.ts
│   │   ├── video-size/
│   │   │   └── route.ts
│   │   └── videos/
│   │       └── route.ts
│   │
│   ├── layout.tsx
│   ├── page.tsx
│   └── globals.css
│
├── components/
│   ├── AuthPromptModal.tsx
│   ├── CompressionShowcase.tsx
│   ├── ImageCard.tsx
│   └── VideoCard.tsx
│
├── lib/
│   └── video.ts
│
├── prisma/
│   ├── migrations/
│   └── schema.prisma
│
├── types/
│   └── index.ts
│
├── middleware.ts
├── next.config.ts
├── package.json
├── package-lock.json
└── tsconfig.json
```

---

## ⚙️ How It Works

### 1. Image Compression Pipeline

1. User uploads an image.
2. Selects compression quality and output format.
3. The image is processed through Cloudinary transformations.
4. Optimized media is stored in Cloudinary.
5. Original and compressed sizes are compared.
6. User can preview and download the optimized image.

### 2. Video Upload & Compression Pipeline

OptiVault uses a signed direct-upload mechanism to avoid sending large video payloads through the Next.js server.

**Step 1 — Generate Signature**

The authenticated client requests an upload signature from the backend.

The server generates a timestamp and computes an HMAC-SHA1 signature using Cloudinary credentials.

**Step 2 — Direct Upload**

The browser uploads the video directly to Cloudinary using the signed parameters.

Axios tracks upload progress in real time.

**Step 3 — Persist Metadata**

After uploading, the client sends the returned media information to the backend.

Prisma stores video metadata, compression settings, and file-size information in PostgreSQL.

### 3. Adaptive Video Optimization

Cloudinary transformations are generated dynamically using:

- Resolution limits (`c_limit`).
- Adaptive quality (`q_auto`).
- MP4 output (`f_mp4`).
- Multiple quality tiers.

Smaller videos are not unnecessarily upscaled.

### 4. Smart Video Size Measurement

OptiVault uses HTTP Range Requests to measure optimized video sizes efficiently.

- Requests a minimal byte range instead of downloading the entire video.
- Reads total content size from the `Content-Range` header when available.
- Streams and counts response chunks when an initial transformation is not yet cached.
- Avoids buffering the complete video in server memory.

---

## 📍 Application Routes

| Route | Description |
|---|---|
| `/` | Landing page |
| `/home` | Media Vault dashboard |
| `/image-upload` | Image compression studio |
| `/video-upload` | Video upload and transcoding |
| `/social-share` | Social media optimization |
| `/sign-in` | User login |
| `/sign-up` | User registration |

---

## 💻 Getting Started

### Prerequisites

Make sure you have:

- Node.js
- npm
- PostgreSQL database
- Cloudinary account
- Clerk account

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd optivault
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env.local` file in the root directory.

```env
DATABASE_URL="your_postgresql_connection_string"

NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY="your_clerk_publishable_key"
CLERK_SECRET_KEY="your_clerk_secret_key"

NEXT_PUBLIC_CLERK_SIGN_IN_URL="/sign-in"
NEXT_PUBLIC_CLERK_SIGN_IN_FALLBACK_REDIRECT_URL="/"
NEXT_PUBLIC_CLERK_SIGN_UP_FALLBACK_REDIRECT_URL="/"

CLOUDINARY_CLOUD_NAME="your_cloudinary_cloud_name"
CLOUDINARY_API_KEY="your_cloudinary_api_key"
CLOUDINARY_API_SECRET="your_cloudinary_api_secret"
```

**Important:** Never commit your `.env` or `.env.local` files to GitHub.

Check your source code for any additional environment variables required by your configuration.

### 4. Generate Prisma Client

```bash
npx prisma generate
```

Apply database migrations if required:

```bash
npx prisma migrate deploy
```

### 5. Start Development Server

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

---

## ☁️ Deployment

OptiVault is deployed using **Vercel**.

Deployment steps:

1. Push the repository to GitHub.
2. Import the repository into Vercel.
3. Select Next.js as the framework.
4. Configure production environment variables.
5. Use the following build command:

```bash
npx prisma generate && npm run build
```

6. Deploy the application.

Ensure that your production database, Clerk credentials, and Cloudinary credentials are correctly configured.

---

## 🔒 Security

- Clerk authentication protects private media operations.
- API routes verify authenticated users.
- Signed direct uploads prevent exposing Cloudinary API secrets.
- Database operations use Prisma ORM.
- Environment variables keep sensitive credentials outside source control.
- Cloudinary handles media storage and delivery.

---

## 🔮 Future Enhancements

Potential improvements for future versions:

- Batch image and video compression.
- Advanced compression analytics.
- Shareable media links.
- Storage usage tracking and quotas.
- More social media export presets.
- Background processing for larger video files.
- Team workspaces and collaborative media management.

---

## 🤝 Contributing

Contributions, suggestions, and bug reports are welcome!

For major changes, please open an issue before submitting a pull request.

---

## 📄 License

A license has not yet been specified. Add a `LICENSE` file before distributing the project under an open-source license.

---

<div align="center">

### ⚡ OptiVault

**Your Media. Optimized.**

Built with ❤️ using Next.js, Cloudinary, and Prisma.

</div>
