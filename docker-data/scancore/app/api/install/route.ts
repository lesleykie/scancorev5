import { type NextRequest, NextResponse } from "next/server"
import { installCMS, checkInstallationStatus } from "@/lib/installation"

export async function POST(request: NextRequest) {
  try {
    // Check if already installed
    const isInstalled = await checkInstallationStatus()
    if (isInstalled) {
      return NextResponse.json({
        success: false,
        error: "CMS is already installed",
      })
    }

    const data = await request.json()
    const result = await installCMS(data)

    if (result.success) {
      return NextResponse.json({
        success: true,
        message: "ScanCore CMS installed successfully! Redirecting to login...",
      })
    } else {
      return NextResponse.json({
        success: false,
        error: result.error,
      })
    }
  } catch (error) {
    console.error("Installation API error:", error)
    return NextResponse.json({
      success: false,
      error: "Installation failed. Please try again.",
    })
  }
}
