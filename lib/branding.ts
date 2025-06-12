import { prisma } from "./db"
import { writeFile, mkdir } from "fs/promises"
import { existsSync } from "fs"
import path from "path"
import sharp from "sharp"

export interface BrandingSettings {
  logoPath?: string
  faviconPath?: string
  primaryColor?: string
  secondaryColor?: string
}

export async function getBranding(): Promise<BrandingSettings> {
  try {
    const branding = await prisma.branding.findFirst()
    return branding || {}
  } catch (error) {
    console.error("Error fetching branding:", error)
    return {}
  }
}

export async function updateBranding(data: BrandingSettings): Promise<BrandingSettings> {
  try {
    const branding = await prisma.branding.upsert({
      where: { id: 1 },
      update: data,
      create: {
        ...data,
        id: 1,
      },
    })
    return branding
  } catch (error) {
    console.error("Error updating branding:", error)
    throw error
  }
}

export async function uploadLogo(file: File): Promise<string> {
  try {
    // Ensure directory exists
    const uploadDir = "/docker-data/scancore/uploads/branding"
    if (!existsSync(uploadDir)) {
      await mkdir(uploadDir, { recursive: true })
    }

    // Generate unique filename
    const filename = `logo-${Date.now()}${path.extname(file.name)}`
    const filepath = path.join(uploadDir, filename)

    // Read file as buffer
    const buffer = Buffer.from(await file.arrayBuffer())

    // Optimize and resize image
    const optimizedBuffer = await sharp(buffer).resize(200, 200, { fit: "inside", withoutEnlargement: true }).toBuffer()

    // Write file
    await writeFile(filepath, optimizedBuffer)

    // Return relative path
    return `/uploads/branding/${filename}`
  } catch (error) {
    console.error("Error uploading logo:", error)
    throw error
  }
}

export async function uploadFavicon(file: File): Promise<string> {
  try {
    // Ensure directory exists
    const uploadDir = "/docker-data/scancore/uploads/branding"
    if (!existsSync(uploadDir)) {
      await mkdir(uploadDir, { recursive: true })
    }

    // Generate unique filename
    const filename = `favicon-${Date.now()}${path.extname(file.name)}`
    const filepath = path.join(uploadDir, filename)

    // Read file as buffer
    const buffer = Buffer.from(await file.arrayBuffer())

    // Optimize and resize image for favicon
    const optimizedBuffer = await sharp(buffer).resize(32, 32).toBuffer()

    // Write file
    await writeFile(filepath, optimizedBuffer)

    // Return relative path
    return `/uploads/branding/${filename}`
  } catch (error) {
    console.error("Error uploading favicon:", error)
    throw error
  }
}
