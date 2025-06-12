import { NextResponse } from "next/server"
import { getCurrentUser } from "@/lib/auth"
import { getSystemInfo } from "@/lib/logger"

export async function GET() {
  try {
    const currentUser = await getCurrentUser()
    if (!currentUser || currentUser.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const systemInfo = await getSystemInfo()
    return NextResponse.json(systemInfo)
  } catch (error) {
    console.error("Error fetching system info:", error)
    return NextResponse.json({ error: "Failed to fetch system information" }, { status: 500 })
  }
}
