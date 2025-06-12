"use server"

import { initializeDatabase } from "@/lib/database-init"
import { writeFile } from "fs/promises"

export async function installCMS(formData: FormData) {
  try {
    // Get form data
    const siteName = formData.get("siteName") as string
    const adminUsername = formData.get("adminUsername") as string
    const adminEmail = formData.get("adminEmail") as string
    const adminPassword = formData.get("adminPassword") as string

    // Initialize the database
    const dbResult = await initializeDatabase()

    if (!dbResult.success) {
      return {
        success: false,
        error: `Database initialization failed: ${dbResult.error}`,
      }
    }

    // Create installation config file
    const installConfig = {
      siteName,
      adminUsername,
      adminEmail,
      installedAt: new Date().toISOString(),
      version: "1.0.0",
    }

    // Write installation config to docker-data folder
    await writeFile("/docker-data/scancore/config/installed.json", JSON.stringify(installConfig, null, 2))

    return {
      success: true,
      message: "ScanCore CMS has been successfully installed!",
    }
  } catch (error) {
    console.error("Installation error:", error)
    return {
      success: false,
      error: error instanceof Error ? error.message : "Installation failed",
    }
  }
}
