import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

const isAuthRoute = createRouteMatcher(["/sign-in(.*)", "/sign-up(.*)"]);

const isPublicPageRoute = createRouteMatcher([
  "/",
  "/home",
  "/image-upload",
  "/video-upload",
  "/social-share",
  "/sign-in(.*)",
  "/sign-up(.*)",
]);

export default clerkMiddleware(async (auth, req) => {
  const { userId } = await auth();
  const currentUrl = new URL(req.url);
  const isApiRequest = currentUrl.pathname.startsWith("/api");

  // If user is already logged in and visits sign-in or sign-up, send to dashboard
  if (userId && isAuthRoute(req)) {
    return NextResponse.redirect(new URL("/home", req.url));
  }

  // Require authentication for API routes
  if (!userId && isApiRequest) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Redirect unknown protected pages to sign-in
  if (!userId && !isPublicPageRoute(req)) {
    return NextResponse.redirect(new URL("/sign-in", req.url));
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/((?!.*\\..*|_next).*)", "/", "/(api|trpc)(.*)"],
};
