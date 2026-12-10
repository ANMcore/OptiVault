"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useClerk, useUser } from "@clerk/nextjs";
import {
  LogOutIcon,
  MenuIcon,
  LayoutDashboardIcon,
  Share2Icon,
  UploadIcon,
  ImagePlusIcon,
  Layers,
} from "lucide-react";

const sidebarItems = [
  { href: "/home", icon: LayoutDashboardIcon, label: "Vault Home" },
  { href: "/image-upload", icon: ImagePlusIcon, label: "Image Upload" },
  { href: "/video-upload", icon: UploadIcon, label: "Video Upload" },
  { href: "/social-share", icon: Share2Icon, label: "Social Share" },
];

export default function AppLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const { signOut } = useClerk();
  const { user, isLoaded } = useUser();

  const handleLogoClick = () => {
    router.push("/");
  };

  const handleSignOut = async () => {
    await signOut();
  };

  return (
    <div className="drawer lg:drawer-open">
      <input
        id="sidebar-drawer"
        type="checkbox"
        className="drawer-toggle"
        checked={sidebarOpen}
        onChange={() => setSidebarOpen(!sidebarOpen)}
      />
      <div className="drawer-content flex flex-col relative min-h-screen bg-base-200/40">
        {/* Subtle Ambient Background Washes */}
        <div className="pointer-events-none fixed top-0 left-1/4 w-96 h-96 rounded-full bg-primary/10 blur-3xl" />
        <div className="pointer-events-none fixed bottom-0 right-1/4 w-96 h-96 rounded-full bg-secondary/10 blur-3xl" />

        {/* Frosted Navbar */}
        <header className="sticky top-0 z-20 w-full bg-base-100/70 backdrop-blur-xl border-b border-base-content/10">
          <div className="navbar max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex-none lg:hidden">
              <label
                htmlFor="sidebar-drawer"
                className="btn btn-square btn-ghost drawer-button"
              >
                <MenuIcon />
              </label>
            </div>
            <div className="flex-1">
              <Link href="/" onClick={handleLogoClick}>
                <div className="btn btn-ghost normal-case text-2xl font-bold tracking-tight cursor-pointer flex items-center gap-2">
                  <Layers className="w-6 h-6 text-primary" />
                  <span>OptiVault</span>
                </div>
              </Link>
            </div>
            <div className="flex-none flex items-center space-x-3">
              {isLoaded && !user && (
                <>
                  <Link href="/sign-in" className="btn btn-ghost btn-sm">
                    Sign in
                  </Link>
                  <Link href="/sign-up" className="btn btn-primary btn-sm">
                    Sign up
                  </Link>
                </>
              )}
              {user && (
                <>
                  <div className="avatar">
                    <div className="w-8 h-8 rounded-full">
                      <img
                        src={user.imageUrl}
                        alt={
                          user.username || user.emailAddresses[0].emailAddress
                        }
                      />
                    </div>
                  </div>
                  <span className="text-sm truncate max-w-xs lg:max-w-md">
                    {user.username || user.emailAddresses[0].emailAddress}
                  </span>
                  <button
                    onClick={handleSignOut}
                    className="btn btn-ghost btn-circle"
                  >
                    <LogOutIcon className="h-6 w-6" />
                  </button>
                </>
              )}
            </div>
          </div>
        </header>
        {/* Page content */}
        <main className="grow">
          <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 my-8">
            {children}
          </div>
        </main>
      </div>
      <div className="drawer-side z-30">
        <label htmlFor="sidebar-drawer" className="drawer-overlay"></label>
        <aside className="bg-base-100/75 backdrop-blur-xl border-r border-base-content/10 w-64 h-full flex flex-col">
          <div className="flex items-center justify-center py-4 gap-2">
            <Layers className="w-8 h-8 text-primary" />
            <span className="font-bold text-xl">OptiVault</span>
          </div>
          <ul className="menu p-4 w-full text-base-content grow">
            {sidebarItems.map((item) => (
              <li key={item.href} className="mb-2">
                <Link
                  href={item.href}
                  className={`flex items-center space-x-4 px-4 py-2 rounded-lg ${
                    pathname === item.href
                      ? "bg-primary text-white"
                      : "hover:bg-base-300"
                  }`}
                  onClick={() => setSidebarOpen(false)}
                >
                  <item.icon className="w-6 h-6" />
                  <span>{item.label}</span>
                </Link>
              </li>
            ))}
          </ul>
          {isLoaded && !user && (
            <div className="p-4 space-y-2 border-t border-base-300">
              <Link
                href="/sign-up"
                className="btn btn-primary btn-sm w-full"
                onClick={() => setSidebarOpen(false)}
              >
                Sign Up
              </Link>
              <Link
                href="/sign-in"
                className="btn btn-outline btn-sm w-full"
                onClick={() => setSidebarOpen(false)}
              >
                Sign In
              </Link>
            </div>
          )}
          {user && (
            <div className="p-4">
              <button
                onClick={handleSignOut}
                className="btn btn-outline btn-error w-full"
              >
                <LogOutIcon className="mr-2 h-5 w-5" />
                Sign Out
              </button>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
