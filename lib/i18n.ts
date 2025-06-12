import { prisma } from "./db"
import { cookies } from "next/headers"
import { getCurrentUser } from "./auth"

export interface Translation {
  [key: string]: string
}

export interface Translations {
  [namespace: string]: Translation
}

export async function getLanguages() {
  try {
    return await prisma.language.findMany({
      orderBy: [{ isDefault: "desc" }, { name: "asc" }],
    })
  } catch (error) {
    console.error("Error fetching languages:", error)
    return []
  }
}

export async function getDefaultLanguage() {
  try {
    const defaultLanguage = await prisma.language.findFirst({
      where: { isDefault: true },
    })
    return defaultLanguage?.code || "en"
  } catch (error) {
    console.error("Error fetching default language:", error)
    return "en"
  }
}

export async function getCurrentLanguage() {
  try {
    // First check user preference if logged in
    const user = await getCurrentUser()
    if (user?.language) {
      return user.language
    }

    // Then check cookie
    const cookieStore = cookies()
    const langCookie = cookieStore.get("language")?.value

    if (langCookie) {
      return langCookie
    }

    // Fall back to default language
    return await getDefaultLanguage()
  } catch (error) {
    console.error("Error getting current language:", error)
    return "en"
  }
}

export async function getTranslations(language: string, namespace = "common") {
  try {
    const translations = await prisma.translation.findMany({
      where: {
        language,
        namespace,
      },
    })

    const result: Translation = {}
    for (const translation of translations) {
      result[translation.key] = translation.value
    }

    return result
  } catch (error) {
    console.error(`Error fetching translations for ${language}/${namespace}:`, error)
    return {}
  }
}

export async function getAllTranslations(language: string) {
  try {
    const translations = await prisma.translation.findMany({
      where: {
        language,
      },
    })

    const result: Translations = {}
    for (const translation of translations) {
      if (!result[translation.namespace]) {
        result[translation.namespace] = {}
      }
      result[translation.namespace][translation.key] = translation.value
    }

    return result
  } catch (error) {
    console.error(`Error fetching all translations for ${language}:`, error)
    return {}
  }
}

export async function translate(key: string, language?: string, namespace = "common", defaultValue?: string) {
  try {
    const lang = language || (await getCurrentLanguage())
    const translation = await prisma.translation.findFirst({
      where: {
        key,
        language: lang,
        namespace,
      },
    })

    if (translation) {
      return translation.value
    }

    // If not found in requested language, try default language
    if (lang !== "en") {
      const defaultTranslation = await prisma.translation.findFirst({
        where: {
          key,
          language: "en",
          namespace,
        },
      })

      if (defaultTranslation) {
        return defaultTranslation.value
      }
    }

    return defaultValue || key
  } catch (error) {
    console.error(`Error translating ${key}:`, error)
    return defaultValue || key
  }
}
