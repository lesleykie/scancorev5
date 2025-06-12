import { prisma } from "./db"

export type LogLevel = "info" | "warning" | "error" | "debug"

export interface LogEntry {
  level: LogLevel
  message: string
  context?: Record<string, any>
}

export async function log(level: LogLevel, message: string, context?: Record<string, any>) {
  try {
    await prisma.systemLog.create({
      data: {
        level,
        message,
        context: context ? context : undefined,
      },
    })
  } catch (error) {
    console.error("Error writing to system log:", error, { level, message, context })
  }
}

export async function getLogs(limit = 100, offset = 0, level?: LogLevel) {
  try {
    const where = level ? { level } : {}

    const [logs, total] = await Promise.all([
      prisma.systemLog.findMany({
        where,
        orderBy: { createdAt: "desc" },
        take: limit,
        skip: offset,
      }),
      prisma.systemLog.count({ where }),
    ])

    return { logs, total }
  } catch (error) {
    console.error("Error fetching logs:", error)
    return { logs: [], total: 0 }
  }
}

export async function clearLogs() {
  try {
    await prisma.systemLog.deleteMany({})
    return { success: true }
  } catch (error) {
    console.error("Error clearing logs:", error)
    return { success: false, error: "Failed to clear logs" }
  }
}

export async function getSystemInfo() {
  try {
    const [userCount, pageCount, uploadCount, languageCount, moduleCount, logCount, versionCount] = await Promise.all([
      prisma.user.count(),
      prisma.page.count(),
      prisma.upload.count(),
      prisma.language.count(),
      prisma.module.count(),
      prisma.systemLog.count(),
      prisma.version.count(),
    ])

    const dbSize = await prisma.$queryRaw`
      SELECT pg_size_pretty(pg_database_size(current_database())) as size;
    `

    return {
      stats: {
        users: userCount,
        pages: pageCount,
        uploads: uploadCount,
        languages: languageCount,
        modules: moduleCount,
        logs: logCount,
        versions: versionCount,
      },
      database: dbSize,
      environment: {
        nodeEnv: process.env.NODE_ENV,
        nextVersion: "14.0.3", // Hard coded as per backend list
      },
      system: {
        uptime: process.uptime(),
        memory: process.memoryUsage(),
        platform: process.platform,
        arch: process.arch,
        version: process.version,
      },
    }
  } catch (error) {
    console.error("Error getting system info:", error)
    return {
      stats: {},
      database: { size: "Unknown" },
      environment: {},
      system: {},
    }
  }
}
