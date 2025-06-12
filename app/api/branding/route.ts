import { type NextRequest, NextResponse } from "next/server"
import { getCurrentUser } from "@/lib/auth"
import { getBranding, updateBranding, uploadLogo, uploadFavicon } from "@/lib/branding"
import { log } from "@/lib/logger"

export async function GET() {
  try {
    const branding = await getBranding()
    return NextResponse.json({ branding })
  } catch (error) {
    console.error("Error fetching branding:", error)
    return NextResponse.json({ error: "Failed to fetch branding" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const currentUser = await getCurrentUser()
    if (!currentUser || currentUser.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const formData = await request.formData()

    const data: Record<string, any> = {}

    // Handle logo upload
    const logoFile = formData.get("logo") as File | null
    if (logoFile && logoFile.size > 0) {
      const logoPath = await uploadLogo(logoFile)
      data.logoPath = logoPath
    }

    // Handle favicon upload
    const faviconFile = formData.get("favicon") as File | null
    if (faviconFile && faviconFile.size > 0) {
      const faviconPath = await uploadFavicon(faviconFile)
      data.faviconPath = faviconPath
    }

    // Handle color settings
    const primaryColor = formData.get("primaryColor") as string
    if (primaryColor) {
      data.primaryColor = primaryColor
    }

    const secondaryColor = formData.get("secondaryColor") as string
    if (secondaryColor) {
      data.secondaryColor = secondaryColor
    }

    const branding = await updateBranding(data)

    await log("info", "Branding settings updated", {
      user: currentUser.username,
      changes: Object.keys(data),
    })

    return NextResponse.json({ success: true, branding })
  } catch (error) {
    console.error("Error updating branding:", error)
    await log("error", "Failed to update branding settings", { error: String(error) })
    return NextResponse.json({ error: "Failed to update branding" }, { status: 500 })
  }
}
