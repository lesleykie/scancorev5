import { prisma } from "./db"
import { hashPassword } from "./auth"
import { writeFile, mkdir } from "fs/promises"
import { existsSync } from "fs"
import { log } from "./logger"

export interface InstallationData {
  siteName: string
  adminUsername: string
  adminEmail: string
  adminPassword: string
  defaultLanguage: string
}

export async function checkInstallationStatus(): Promise<boolean> {
  try {
    const setting = await prisma.setting.findUnique({
      where: { key: "installation_complete" },
    })
    return setting?.value === "true"
  } catch {
    return false
  }
}

export async function installCMS(data: InstallationData): Promise<{ success: boolean; error?: string }> {
  try {
    // Create necessary directories
    const dirs = [
      "/docker-data/scancore/config",
      "/docker-data/scancore/uploads",
      "/docker-data/scancore/modules",
      "/docker-data/scancore/uploads/branding",
    ]

    for (const dir of dirs) {
      if (!existsSync(dir)) {
        await mkdir(dir, { recursive: true })
      }
    }

    // Hash admin password
    const hashedPassword = await hashPassword(data.adminPassword)

    // Create admin user
    await prisma.user.create({
      data: {
        username: data.adminUsername,
        email: data.adminEmail,
        password: hashedPassword,
        role: "admin",
        firstName: "Admin",
        lastName: "User",
        language: data.defaultLanguage || "en",
      },
    })

    // Create default settings
    const defaultSettings = [
      { key: "site_name", value: data.siteName, category: "general" },
      { key: "installation_complete", value: "true", category: "system" },
      { key: "version", value: "1.0.0", category: "system" },
      { key: "upload_max_size", value: "10485760", type: "number", category: "uploads" }, // 10MB
      { key: "allowed_file_types", value: "jpg,jpeg,png,gif,pdf,doc,docx", category: "uploads" },
      { key: "default_language", value: data.defaultLanguage || "en", category: "languages" },
    ]

    for (const setting of defaultSettings) {
      await prisma.setting.create({
        data: setting,
      })
    }

    // Create default languages
    const defaultLanguages = [
      { code: "en", name: "English", isDefault: data.defaultLanguage === "en" || !data.defaultLanguage },
      { code: "es", name: "Español", isDefault: data.defaultLanguage === "es" },
      { code: "fr", name: "Français", isDefault: data.defaultLanguage === "fr" },
      { code: "de", name: "Deutsch", isDefault: data.defaultLanguage === "de" },
    ]

    for (const language of defaultLanguages) {
      await prisma.language.create({
        data: language,
      })
    }

    // Create default branding
    await prisma.branding.create({
      data: {
        id: 1,
        primaryColor: "#3b82f6",
        secondaryColor: "#1e40af",
      },
    })

    // Create installation config file
    const installConfig = {
      siteName: data.siteName,
      adminUsername: data.adminUsername,
      adminEmail: data.adminEmail,
      installedAt: new Date().toISOString(),
      version: "1.0.0",
      defaultLanguage: data.defaultLanguage || "en",
    }

    await writeFile("/docker-data/scancore/config/installed.json", JSON.stringify(installConfig, null, 2))

    // Log installation
    await log("info", "CMS installation completed", { admin: data.adminUsername, siteName: data.siteName })

    return { success: true }
  } catch (error) {
    console.error("Installation error:", error)
    return {
      success: false,
      error: error instanceof Error ? error.message : "Installation failed",
    }
  }
}
