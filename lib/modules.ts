import { prisma } from "./db"
import { existsSync, readdirSync } from "fs"
import { readFile } from "fs/promises"
import path from "path"
import { log } from "./logger"

export interface ModuleInfo {
  name: string
  displayName: string
  version: string
  description?: string
  author?: string
  homepage?: string
  config?: Record<string, any>
}

export async function getModules() {
  try {
    return await prisma.module.findMany({
      orderBy: { name: "asc" },
    })
  } catch (error) {
    console.error("Error fetching modules:", error)
    return []
  }
}

export async function getModule(name: string) {
  try {
    return await prisma.module.findUnique({
      where: { name },
    })
  } catch (error) {
    console.error(`Error fetching module ${name}:`, error)
    return null
  }
}

export async function enableModule(name: string) {
  try {
    const module = await prisma.module.update({
      where: { name },
      data: { enabled: true },
    })

    await log("info", `Module ${name} enabled`, { module })
    return { success: true, module }
  } catch (error) {
    console.error(`Error enabling module ${name}:`, error)
    await log("error", `Failed to enable module ${name}`, { error: String(error) })
    return { success: false, error: "Failed to enable module" }
  }
}

export async function disableModule(name: string) {
  try {
    const module = await prisma.module.update({
      where: { name },
      data: { enabled: false },
    })

    await log("info", `Module ${name} disabled`, { module })
    return { success: true, module }
  } catch (error) {
    console.error(`Error disabling module ${name}:`, error)
    await log("error", `Failed to disable module ${name}`, { error: String(error) })
    return { success: false, error: "Failed to disable module" }
  }
}

export async function scanForModules() {
  try {
    const modulesDir = "/docker-data/scancore/modules"
    if (!existsSync(modulesDir)) {
      return { success: false, error: "Modules directory does not exist" }
    }

    const moduleDirectories = readdirSync(modulesDir, { withFileTypes: true })
      .filter((dirent) => dirent.isDirectory())
      .map((dirent) => dirent.name)

    const discoveredModules: ModuleInfo[] = []

    for (const moduleDir of moduleDirectories) {
      const manifestPath = path.join(modulesDir, moduleDir, "manifest.json")

      if (existsSync(manifestPath)) {
        try {
          const manifestContent = await readFile(manifestPath, "utf-8")
          const manifest = JSON.parse(manifestContent)

          if (manifest.name && manifest.displayName && manifest.version) {
            discoveredModules.push({
              name: manifest.name,
              displayName: manifest.displayName,
              version: manifest.version,
              description: manifest.description,
              author: manifest.author,
              homepage: manifest.homepage,
              config: manifest.config,
            })
          }
        } catch (error) {
          console.error(`Error reading manifest for module ${moduleDir}:`, error)
        }
      }
    }

    // Update database with discovered modules
    for (const moduleInfo of discoveredModules) {
      await prisma.module.upsert({
        where: { name: moduleInfo.name },
        update: {
          displayName: moduleInfo.displayName,
          version: moduleInfo.version,
          description: moduleInfo.description,
          author: moduleInfo.author,
          homepage: moduleInfo.homepage,
          config: moduleInfo.config,
        },
        create: {
          name: moduleInfo.name,
          displayName: moduleInfo.displayName,
          version: moduleInfo.version,
          description: moduleInfo.description,
          author: moduleInfo.author,
          homepage: moduleInfo.homepage,
          config: moduleInfo.config,
          enabled: false,
        },
      })
    }

    await log("info", `Scanned for modules, found ${discoveredModules.length}`, {
      modules: discoveredModules.map((m) => m.name),
    })
    return { success: true, modules: discoveredModules }
  } catch (error) {
    console.error("Error scanning for modules:", error)
    await log("error", "Failed to scan for modules", { error: String(error) })
    return { success: false, error: "Failed to scan for modules" }
  }
}
