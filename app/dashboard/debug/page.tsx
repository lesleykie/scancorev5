"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Loader2, RefreshCw, Trash2 } from "lucide-react"

interface SystemInfo {
  stats: {
    users: number
    pages: number
    uploads: number
    languages: number
    modules: number
    logs: number
  }
  database: any
  environment: {
    nodeEnv: string
    nextVersion: string
  }
  system: {
    uptime: number
    memory: {
      rss: number
      heapTotal: number
      heapUsed: number
      external: number
    }
    platform: string
    arch: string
    version: string
  }
}

interface LogEntry {
  id: number
  level: string
  message: string
  context: any
  createdAt: string
}

export default function DebugPage() {
  const [activeTab, setActiveTab] = useState("system")
  const [isLoading, setIsLoading] = useState(true)
  const [systemInfo, setSystemInfo] = useState<SystemInfo | null>(null)
  const [logs, setLogs] = useState<LogEntry[]>([])
  const [logLevel, setLogLevel] = useState<string>("all")
  const [totalLogs, setTotalLogs] = useState(0)
  const [page, setPage] = useState(1)
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null)

  const logsPerPage = 20

  useEffect(() => {
    if (activeTab === "system") {
      fetchSystemInfo()
    } else if (activeTab === "logs") {
      fetchLogs()
    }
  }, [activeTab, logLevel, page])

  async function fetchSystemInfo() {
    setIsLoading(true)
    try {
      const response = await fetch("/api/debug/system")
      const data = await response.json()
      setSystemInfo(data)
    } catch (error) {
      console.error("Error fetching system info:", error)
      setMessage({ type: "error", text: "Failed to load system information" })
    } finally {
      setIsLoading(false)
    }
  }

  async function fetchLogs() {
    setIsLoading(true)
    try {
      const level = logLevel !== "all" ? `&level=${logLevel}` : ""
      const response = await fetch(`/api/debug/logs?page=${page}&limit=${logsPerPage}${level}`)
      const data = await response.json()
      setLogs(data.logs)
      setTotalLogs(data.total)
    } catch (error) {
      console.error("Error fetching logs:", error)
      setMessage({ type: "error", text: "Failed to load logs" })
    } finally {
      setIsLoading(false)
    }
  }

  async function clearLogs() {
    if (!confirm("Are you sure you want to clear all logs? This action cannot be undone.")) {
      return
    }

    try {
      const response = await fetch("/api/debug/logs", {
        method: "DELETE",
      })
      const data = await response.json()

      if (data.success) {
        setMessage({ type: "success", text: "Logs cleared successfully" })
        fetchLogs()
      } else {
        setMessage({ type: "error", text: data.error || "Failed to clear logs" })
      }
    } catch (error) {
      console.error("Error clearing logs:", error)
      setMessage({ type: "error", text: "An error occurred while clearing logs" })
    }
  }

  function formatBytes(bytes: number) {
    if (bytes === 0) return "0 Bytes"
    const k = 1024
    const sizes = ["Bytes", "KB", "MB", "GB"]
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Number.parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i]
  }

  function formatUptime(seconds: number) {
    const days = Math.floor(seconds / (3600 * 24))
    const hours = Math.floor((seconds % (3600 * 24)) / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    const secs = Math.floor(seconds % 60)

    return `${days}d ${hours}h ${minutes}m ${secs}s`
  }

  function formatDate(dateString: string) {
    const date = new Date(dateString)
    return date.toLocaleString()
  }

  function getLogLevelColor(level: string) {
    switch (level) {
      case "error":
        return "text-red-600 bg-red-50"
      case "warning":
        return "text-amber-600 bg-amber-50"
      case "info":
        return "text-blue-600 bg-blue-50"
      case "debug":
        return "text-gray-600 bg-gray-50"
      default:
        return "text-gray-600 bg-gray-50"
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Debug & System Information</h1>
        <p className="text-gray-600">Monitor and troubleshoot your CMS</p>
      </div>

      {message && (
        <Alert className={message.type === "success" ? "bg-green-50 border-green-200" : "bg-red-50 border-red-200"}>
          <AlertDescription className={message.type === "success" ? "text-green-800" : "text-red-800"}>
            {message.text}
          </AlertDescription>
        </Alert>
      )}

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="system">System Info</TabsTrigger>
          <TabsTrigger value="logs">System Logs</TabsTrigger>
        </TabsList>

        <TabsContent value="system" className="space-y-4 mt-4">
          {isLoading ? (
            <div className="flex justify-center items-center h-64">
              <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
            </div>
          ) : systemInfo ? (
            <>
              <div className="flex justify-end">
                <Button variant="outline" onClick={fetchSystemInfo}>
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Refresh
                </Button>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle>System Statistics</CardTitle>
                  <CardDescription>Overview of your CMS data</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    <div className="p-4 bg-blue-50 rounded-lg">
                      <p className="text-sm text-blue-600 font-medium">Users</p>
                      <p className="text-2xl font-bold">{systemInfo.stats.users}</p>
                    </div>
                    <div className="p-4 bg-green-50 rounded-lg">
                      <p className="text-sm text-green-600 font-medium">Pages</p>
                      <p className="text-2xl font-bold">{systemInfo.stats.pages}</p>
                    </div>
                    <div className="p-4 bg-purple-50 rounded-lg">
                      <p className="text-sm text-purple-600 font-medium">Uploads</p>
                      <p className="text-2xl font-bold">{systemInfo.stats.uploads}</p>
                    </div>
                    <div className="p-4 bg-amber-50 rounded-lg">
                      <p className="text-sm text-amber-600 font-medium">Languages</p>
                      <p className="text-2xl font-bold">{systemInfo.stats.languages}</p>
                    </div>
                    <div className="p-4 bg-indigo-50 rounded-lg">
                      <p className="text-sm text-indigo-600 font-medium">Modules</p>
                      <p className="text-2xl font-bold">{systemInfo.stats.modules}</p>
                    </div>
                    <div className="p-4 bg-red-50 rounded-lg">
                      <p className="text-sm text-red-600 font-medium">System Logs</p>
                      <p className="text-2xl font-bold">{systemInfo.stats.logs}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Server Information</CardTitle>
                    <CardDescription>Details about the server environment</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableBody>
                        <TableRow>
                          <TableCell className="font-medium">Platform</TableCell>
                          <TableCell>{systemInfo.system.platform}</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">Architecture</TableCell>
                          <TableCell>{systemInfo.system.arch}</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">Node Version</TableCell>
                          <TableCell>{systemInfo.system.version}</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">Next.js Version</TableCell>
                          <TableCell>{systemInfo.environment.nextVersion}</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">Environment</TableCell>
                          <TableCell>{systemInfo.environment.nodeEnv}</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">Uptime</TableCell>
                          <TableCell>{formatUptime(systemInfo.system.uptime)}</TableCell>
                        </TableRow>
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Memory Usage</CardTitle>
                    <CardDescription>Current server memory consumption</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableBody>
                        <TableRow>
                          <TableCell className="font-medium">RSS</TableCell>
                          <TableCell>{formatBytes(systemInfo.system.memory.rss)}</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">Heap Total</TableCell>
                          <TableCell>{formatBytes(systemInfo.system.memory.heapTotal)}</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">Heap Used</TableCell>
                          <TableCell>{formatBytes(systemInfo.system.memory.heapUsed)}</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">External</TableCell>
                          <TableCell>{formatBytes(systemInfo.system.memory.external)}</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">Database Size</TableCell>
                          <TableCell>{systemInfo.database.size}</TableCell>
                        </TableRow>
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              </div>
            </>
          ) : (
            <Alert className="bg-red-50 border-red-200">
              <AlertDescription className="text-red-800">Failed to load system information</AlertDescription>
            </Alert>
          )}
        </TabsContent>

        <TabsContent value="logs" className="space-y-4 mt-4">
          <div className="flex flex-col sm:flex-row justify-between gap-4">
            <div className="flex items-center gap-2">
              <Select value={logLevel} onValueChange={setLogLevel}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Filter by level" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Levels</SelectItem>
                  <SelectItem value="info">Info</SelectItem>
                  <SelectItem value="warning">Warning</SelectItem>
                  <SelectItem value="error">Error</SelectItem>
                  <SelectItem value="debug">Debug</SelectItem>
                </SelectContent>
              </Select>

              <Button variant="outline" onClick={fetchLogs}>
                <RefreshCw className="h-4 w-4 mr-2" />
                Refresh
              </Button>
            </div>

            <Button variant="destructive" onClick={clearLogs}>
              <Trash2 className="h-4 w-4 mr-2" />
              Clear Logs
            </Button>
          </div>

          {isLoading ? (
            <div className="flex justify-center items-center h-64">
              <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
            </div>
          ) : logs.length > 0 ? (
            <>
              <Card>
                <CardContent className="p-0">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-[100px]">Level</TableHead>
                        <TableHead>Message</TableHead>
                        <TableHead className="w-[180px]">Date</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {logs.map((log) => (
                        <TableRow key={log.id}>
                          <TableCell>
                            <span className={`px-2 py-1 rounded text-xs font-medium ${getLogLevelColor(log.level)}`}>
                              {log.level}
                            </span>
                          </TableCell>
                          <TableCell>
                            <div>
                              <p>{log.message}</p>
                              {log.context && (
                                <details className="mt-1">
                                  <summary className="text-xs text-gray-500 cursor-pointer">Context</summary>
                                  <pre className="text-xs bg-gray-50 p-2 mt-1 rounded overflow-auto max-h-32">
                                    {JSON.stringify(log.context, null, 2)}
                                  </pre>
                                </details>
                              )}
                            </div>
                          </TableCell>
                          <TableCell className="text-sm text-gray-500">{formatDate(log.createdAt)}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>

              <div className="flex items-center justify-between">
                <p className="text-sm text-gray-500">
                  Showing {(page - 1) * logsPerPage + 1}-{Math.min(page * logsPerPage, totalLogs)} of {totalLogs} logs
                </p>
                <div className="flex gap-2">
                  <Button variant="outline" onClick={() => setPage(page - 1)} disabled={page === 1}>
                    Previous
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => setPage(page + 1)}
                    disabled={page * logsPerPage >= totalLogs}
                  >
                    Next
                  </Button>
                </div>
              </div>
            </>
          ) : (
            <Card>
              <CardContent className="flex justify-center items-center h-32">
                <p className="text-gray-500">No logs found</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
