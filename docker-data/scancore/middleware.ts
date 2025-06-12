import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
import { checkInstallationStatus } from "./lib/installation"

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Skip middleware for static files and API routes
  if (pathname.startsWith("/_next") || pathname.startsWith("/api") || pathname.includes(".")) {
    return NextResponse.next()
  }

  try {
    const isInstalled = await checkInstallationStatus()

    // If not installed, redirect to installer (except if already on install page)
    if (!isInstalled && pathname !== "/install") {
      return NextResponse.redirect(new URL("/install", request.url))
    }

    // If installed and trying to access install page, redirect to home
    if (isInstalled && pathname === "/install") {
      return NextResponse.redirect(new URL("/", request.url))
    }
  } catch (error) {
    // If there's an error checking installation status, assume not installed
    if (pathname !== "/install") {
      return NextResponse.redirect(new URL("/install", request.url))
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
}
