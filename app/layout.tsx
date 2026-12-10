import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ClerkProvider } from "@clerk/nextjs";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "OptiVault — Smart Video & Image Storage & Compression",
  description:
    "Store, compress, and optimize images and videos with adaptive quality, WebP/AVIF conversion, and social media resizing.",
};

const clerkLocalization = {
  signIn: {
    start: {
      title: "Sign in to OptiVault",
      titleCombined: "Sign in to OptiVault",
      subtitle: "Welcome back! Please sign in to continue",
      subtitleCombined: "Welcome back! Please sign in to continue",
    },
  },
  signUp: {
    start: {
      title: "Create your OptiVault account",
      titleCombined: "Create your OptiVault account",
      subtitle: "Welcome! Please fill in the details to get started.",
      subtitleCombined: "Welcome! Please fill in the details to get started.",
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider localization={clerkLocalization}>
      <html lang="en">
        <body className={inter.className}>{children}</body>
      </html>
    </ClerkProvider>
  );
}
