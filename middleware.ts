import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
import { checkInstallationStatus } from "./lib/installation"

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Skip middleware for API routes, static files, and install pages
  if (
    pathname.startsWith("/api/") ||
    pathname.startsWith("/_next/") ||
    pathname.startsWith("/install") ||
    pathname.includes(".")
  ) {
    return NextResponse.next()
  }

  try {
    const isInstalled = await checkInstallationStatus()

    // If not installed, redirect to install page
    if (!isInstalled && pathname !== "/install") {
      return NextResponse.redirect(new URL("/install", request.url))
    }

    // If installed and trying to access install page, redirect to dashboard
    if (isInstalled && pathname === "/install") {
      return NextResponse.redirect(new URL("/dashboard", request.url))
    }

    return NextResponse.next()
  } catch (error) {
    // If there's an error checking installation, assume not installed
    if (pathname !== "/install") {
      return NextResponse.redirect(new URL("/install", request.url))
    }
    return NextResponse.next()
  }
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
}
