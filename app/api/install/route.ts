import { type NextRequest, NextResponse } from "next/server"
import { checkInstallationStatus, installCMS } from "@/lib/installation"

export async function GET() {
  try {
    const isInstalled = await checkInstallationStatus()
    return NextResponse.json({ installed: isInstalled })
  } catch (error) {
    console.error("Check installation error:", error)
    return NextResponse.json({ installed: false })
  }
}

export async function POST(request: NextRequest) {
  try {
    // Check if already installed
    const isInstalled = await checkInstallationStatus()
    if (isInstalled) {
      return NextResponse.json({ error: "CMS is already installed" }, { status: 400 })
    }

    const data = await request.json()
    const { siteName, adminUsername, adminEmail, adminPassword } = data

    if (!siteName || !adminUsername || !adminEmail || !adminPassword) {
      return NextResponse.json({ error: "All fields are required" }, { status: 400 })
    }

    const result = await installCMS({
      siteName,
      adminUsername,
      adminEmail,
      adminPassword,
    })

    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: 500 })
    }

    return NextResponse.json({
      success: true,
      message: "ScanCore CMS has been successfully installed!",
    })
  } catch (error) {
    console.error("Installation error:", error)
    return NextResponse.json({ error: "Installation failed" }, { status: 500 })
  }
}
