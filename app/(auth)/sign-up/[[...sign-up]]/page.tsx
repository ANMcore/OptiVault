import { SignUp } from "@clerk/nextjs";
import Link from "next/link";
import { ArrowLeft, Layers } from "lucide-react";

export default function Page() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-[#f2f6fd] to-[#ebf1fa] text-slate-900 flex flex-col items-center justify-center p-4 relative overflow-hidden">
      <div className="pointer-events-none fixed -top-32 -left-24 w-96 h-96 rounded-full bg-sky-200/35 blur-3xl" />
      <div className="pointer-events-none fixed -bottom-32 -right-24 w-96 h-96 rounded-full bg-indigo-200/25 blur-3xl" />

      <div className="relative z-10 mb-6 flex flex-col items-center gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/70 backdrop-blur-md border border-white/90 text-sm text-slate-600 hover:text-slate-900 shadow-2xs transition-all"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to home
        </Link>
        <div className="flex items-center gap-2 font-semibold text-xl text-slate-900">
          <div className="w-8 h-8 rounded-lg bg-slate-900 text-white flex items-center justify-center shadow-xs">
            <Layers className="w-4 h-4" />
          </div>
          <span>OptiVault</span>
        </div>
      </div>

      <div className="relative z-10">
        <SignUp />
      </div>
    </div>
  );
}
