import { type NextRequest, NextResponse } from "next/server"
import { getCurrentUser } from "@/lib/auth"
import { getLogs, clearLogs, log } from "@/lib/logger"

export async function GET(request: NextRequest) {
  try {
    const currentUser = await getCurrentUser()
    if (!currentUser || currentUser.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const page = Number.parseInt(searchParams.get("page") || "1")
    const limit = Number.parseInt(searchParams.get("limit") || "20")
    const level = searchParams.get("level") || undefined

    const offset = (page - 1) * limit
    const { logs, total } = await getLogs(limit, offset, level as any)

    return NextResponse.json({ logs, total })
  } catch (error) {
    console.error("Error fetching logs:", error)
    return NextResponse.json({ error: "Failed to fetch logs" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const currentUser = await getCurrentUser()
    if (!currentUser || currentUser.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const result = await clearLogs()

    if (result.success) {
      await log("info", "System logs cleared", { user: currentUser.username })
    }

    return NextResponse.json(result)
  } catch (error) {
    console.error("Error clearing logs:", error)
    return NextResponse.json({ error: "Failed to clear logs" }, { status: 500 })
  }
}
