import { prisma } from "./db"
import { log } from "./logger"

export interface VersionInfo {
  version: string
  description?: string
  releaseDate: Date
  isActive: boolean
}

export async function getCurrentVersion(): Promise<string> {
  try {
    const activeVersion = await prisma.version.findFirst({
      where: { isActive: true },
      orderBy: { createdAt: "desc" },
    })
    return activeVersion?.version || "1.0.0"
  } catch (error) {
    console.error("Error getting current version:", error)
    return "1.0.0"
  }
}

export async function getAllVersions(): Promise<VersionInfo[]> {
  try {
    const versions = await prisma.version.findMany({
      orderBy: { releaseDate: "desc" },
    })
    return versions.map((v) => ({
      version: v.version,
      description: v.description || undefined,
      releaseDate: v.releaseDate,
      isActive: v.isActive,
    }))
  } catch (error) {
    console.error("Error getting versions:", error)
    return []
  }
}

export async function createVersion(data: {
  version: string
  description?: string
  makeActive?: boolean
}): Promise<{ success: boolean; error?: string }> {
  try {
    // If making this version active, deactivate all others
    if (data.makeActive) {
      await prisma.version.updateMany({
        data: { isActive: false },
      })
    }

    await prisma.version.create({
      data: {
        version: data.version,
        description: data.description,
        releaseDate: new Date(),
        isActive: data.makeActive || false,
      },
    })

    await log("info", `Version ${data.version} created`, {
      version: data.version,
      active: data.makeActive,
    })

    return { success: true }
  } catch (error) {
    console.error("Error creating version:", error)
    await log("error", `Failed to create version ${data.version}`, {
      error: String(error),
    })
    return { success: false, error: "Failed to create version" }
  }
}

export async function activateVersion(version: string): Promise<{ success: boolean; error?: string }> {
  try {
    // Deactivate all versions
    await prisma.version.updateMany({
      data: { isActive: false },
    })

    // Activate the specified version
    const result = await prisma.version.updateMany({
      where: { version },
      data: { isActive: true },
    })

    if (result.count === 0) {
      return { success: false, error: "Version not found" }
    }

    await log("info", `Version ${version} activated`, { version })

    return { success: true }
  } catch (error) {
    console.error("Error activating version:", error)
    await log("error", `Failed to activate version ${version}`, {
      error: String(error),
    })
    return { success: false, error: "Failed to activate version" }
  }
}

export async function getVersionHistory(): Promise<{
  current: string
  versions: VersionInfo[]
  totalVersions: number
}> {
  try {
    const [current, versions] = await Promise.all([getCurrentVersion(), getAllVersions()])

    return {
      current,
      versions,
      totalVersions: versions.length,
    }
  } catch (error) {
    console.error("Error getting version history:", error)
    return {
      current: "1.0.0",
      versions: [],
      totalVersions: 0,
    }
  }
}
