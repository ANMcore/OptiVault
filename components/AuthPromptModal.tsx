"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Lock, UserPlus, LogIn, X } from "lucide-react";

interface AuthPromptModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  description?: string;
}

export default function AuthPromptModal({
  open,
  onClose,
  title = "Create an account to upload",
  description = "Sign up first to upload, compress, and save your media to OptiVault. Already have an account? Sign in instead.",
}: AuthPromptModalProps) {
  const pathname = usePathname();
  const redirectQuery = pathname
    ? `?redirect_url=${encodeURIComponent(pathname)}`
    : "";

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="card bg-base-100/85 backdrop-blur-xl border border-base-content/15 shadow-2xl w-full max-w-md p-6 relative">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="btn btn-ghost btn-sm btn-circle absolute top-3 right-3"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex flex-col items-center text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
            <Lock className="w-6 h-6" />
          </div>

          <h2 className="text-xl font-bold">{title}</h2>
          <p className="text-sm text-base-content/70 leading-relaxed">
            {description}
          </p>
        </div>

        <div className="mt-6 space-y-3">
          <Link
            href={`/sign-up${redirectQuery}`}
            className="btn btn-primary w-full"
          >
            <UserPlus className="w-4 h-4 mr-1.5" />
            Sign up (Create new account)
          </Link>

          <div className="divider text-xs text-base-content/60 my-1">
            Already have an account?
          </div>

          <Link
            href={`/sign-in${redirectQuery}`}
            className="btn btn-outline w-full"
          >
            <LogIn className="w-4 h-4 mr-1.5" />
            Sign in
          </Link>
        </div>
      </div>
    </div>
  );
}
