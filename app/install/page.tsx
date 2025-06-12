"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Loader2 } from "lucide-react"

const languages = [
  { code: "en", name: "English" },
  { code: "es", name: "Español" },
  { code: "fr", name: "Français" },
  { code: "de", name: "Deutsch" },
]

export default function InstallPage() {
  const [isInstalling, setIsInstalling] = useState(false)
  const [result, setResult] = useState<{ success: boolean; message?: string; error?: string } | null>(null)
  const [defaultLanguage, setDefaultLanguage] = useState("en")

  async function handleInstall(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setIsInstalling(true)
    setResult(null)

    const formData = new FormData(e.currentTarget)
    const data = {
      siteName: formData.get("siteName") as string,
      adminUsername: formData.get("adminUsername") as string,
      adminEmail: formData.get("adminEmail") as string,
      adminPassword: formData.get("adminPassword") as string,
      defaultLanguage,
    }

    try {
      const response = await fetch("/api/install", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      })

      const result = await response.json()
      setResult(result)

      if (result.success) {
        setTimeout(() => {
          window.location.href = "/login"
        }, 2000)
      }
    } catch (error) {
      setResult({
        success: false,
        error: "Installation failed. Please try again.",
      })
    } finally {
      setIsInstalling(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold">Welcome to ScanCore CMS</CardTitle>
          <CardDescription>Complete the installation to get started</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleInstall} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="siteName">Site Name</Label>
              <Input id="siteName" name="siteName" defaultValue="ScanCore CMS" required disabled={isInstalling} />
            </div>

            <div className="space-y-2">
              <Label htmlFor="adminUsername">Admin Username</Label>
              <Input id="adminUsername" name="adminUsername" defaultValue="admin" required disabled={isInstalling} />
            </div>

            <div className="space-y-2">
              <Label htmlFor="adminEmail">Admin Email</Label>
              <Input
                id="adminEmail"
                name="adminEmail"
                type="email"
                defaultValue="admin@scancore.local"
                required
                disabled={isInstalling}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="adminPassword">Admin Password</Label>
              <Input
                id="adminPassword"
                name="adminPassword"
                type="password"
                defaultValue="admin123"
                required
                disabled={isInstalling}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="defaultLanguage">Default Language</Label>
              <Select value={defaultLanguage} onValueChange={setDefaultLanguage} disabled={isInstalling}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a language" />
                </SelectTrigger>
                <SelectContent>
                  {languages.map((language) => (
                    <SelectItem key={language.code} value={language.code}>
                      {language.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <Button type="submit" className="w-full" disabled={isInstalling}>
              {isInstalling && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isInstalling ? "Installing..." : "Install ScanCore CMS"}
            </Button>
          </form>

          {result && (
            <Alert className={`mt-4 ${result.success ? "border-green-200 bg-green-50" : "border-red-200 bg-red-50"}`}>
              <AlertDescription className={result.success ? "text-green-800" : "text-red-800"}>
                {result.success ? result.message : result.error}
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
