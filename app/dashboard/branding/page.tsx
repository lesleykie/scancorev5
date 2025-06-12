"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Loader2 } from "lucide-react"

interface BrandingData {
  logoPath?: string
  faviconPath?: string
  primaryColor?: string
  secondaryColor?: string
}

export default function BrandingPage() {
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [branding, setBranding] = useState<BrandingData>({})
  const [logoFile, setLogoFile] = useState<File | null>(null)
  const [faviconFile, setFaviconFile] = useState<File | null>(null)
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null)

  useEffect(() => {
    async function fetchBranding() {
      try {
        const response = await fetch("/api/branding")
        const data = await response.json()
        setBranding(data.branding || {})
      } catch (error) {
        console.error("Error fetching branding:", error)
        setMessage({ type: "error", text: "Failed to load branding settings" })
      } finally {
        setIsLoading(false)
      }
    }

    fetchBranding()
  }, [])

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setIsSaving(true)
    setMessage(null)

    try {
      const formData = new FormData()

      // Add logo file if selected
      if (logoFile) {
        formData.append("logo", logoFile)
      }

      // Add favicon file if selected
      if (faviconFile) {
        formData.append("favicon", faviconFile)
      }

      // Add color settings
      formData.append("primaryColor", branding.primaryColor || "")
      formData.append("secondaryColor", branding.secondaryColor || "")

      const response = await fetch("/api/branding", {
        method: "POST",
        body: formData,
      })

      const result = await response.json()

      if (result.success) {
        setBranding(result.branding)
        setMessage({ type: "success", text: "Branding settings updated successfully" })
        // Reset file inputs
        setLogoFile(null)
        setFaviconFile(null)
      } else {
        setMessage({ type: "error", text: result.error || "Failed to update branding" })
      }
    } catch (error) {
      console.error("Error updating branding:", error)
      setMessage({ type: "error", text: "An error occurred while updating branding" })
    } finally {
      setIsSaving(false)
    }
  }

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Branding Settings</h1>
        <p className="text-gray-600">Customize the look and feel of your CMS</p>
      </div>

      {message && (
        <Alert className={message.type === "success" ? "bg-green-50 border-green-200" : "bg-red-50 border-red-200"}>
          <AlertDescription className={message.type === "success" ? "text-green-800" : "text-red-800"}>
            {message.text}
          </AlertDescription>
        </Alert>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Logo</CardTitle>
            <CardDescription>Upload your organization's logo</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {branding.logoPath && (
              <div className="mb-4">
                <p className="text-sm text-gray-500 mb-2">Current Logo:</p>
                <img
                  src={branding.logoPath || "/placeholder.svg"}
                  alt="Current Logo"
                  className="h-16 object-contain border rounded p-2"
                />
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="logo">Upload New Logo</Label>
              <div className="flex items-center gap-4">
                <Input
                  id="logo"
                  type="file"
                  accept="image/*"
                  onChange={(e) => setLogoFile(e.target.files?.[0] || null)}
                  disabled={isSaving}
                />
                {logoFile && (
                  <Button type="button" variant="outline" onClick={() => setLogoFile(null)} disabled={isSaving}>
                    Clear
                  </Button>
                )}
              </div>
              <p className="text-xs text-gray-500">Recommended size: 200x200px. Max file size: 2MB.</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Favicon</CardTitle>
            <CardDescription>Upload a favicon for your site</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {branding.faviconPath && (
              <div className="mb-4">
                <p className="text-sm text-gray-500 mb-2">Current Favicon:</p>
                <img
                  src={branding.faviconPath || "/placeholder.svg"}
                  alt="Current Favicon"
                  className="h-8 object-contain border rounded p-1"
                />
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="favicon">Upload New Favicon</Label>
              <div className="flex items-center gap-4">
                <Input
                  id="favicon"
                  type="file"
                  accept="image/*"
                  onChange={(e) => setFaviconFile(e.target.files?.[0] || null)}
                  disabled={isSaving}
                />
                {faviconFile && (
                  <Button type="button" variant="outline" onClick={() => setFaviconFile(null)} disabled={isSaving}>
                    Clear
                  </Button>
                )}
              </div>
              <p className="text-xs text-gray-500">Will be resized to 32x32px. Recommended format: PNG or ICO.</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Colors</CardTitle>
            <CardDescription>Set your brand colors</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="primaryColor">Primary Color</Label>
                <div className="flex gap-2">
                  <Input
                    id="primaryColor"
                    type="color"
                    value={branding.primaryColor || "#3b82f6"}
                    onChange={(e) => setBranding({ ...branding, primaryColor: e.target.value })}
                    className="w-12 h-10 p-1"
                    disabled={isSaving}
                  />
                  <Input
                    type="text"
                    value={branding.primaryColor || "#3b82f6"}
                    onChange={(e) => setBranding({ ...branding, primaryColor: e.target.value })}
                    className="flex-1"
                    disabled={isSaving}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="secondaryColor">Secondary Color</Label>
                <div className="flex gap-2">
                  <Input
                    id="secondaryColor"
                    type="color"
                    value={branding.secondaryColor || "#1e40af"}
                    onChange={(e) => setBranding({ ...branding, secondaryColor: e.target.value })}
                    className="w-12 h-10 p-1"
                    disabled={isSaving}
                  />
                  <Input
                    type="text"
                    value={branding.secondaryColor || "#1e40af"}
                    onChange={(e) => setBranding({ ...branding, secondaryColor: e.target.value })}
                    className="flex-1"
                    disabled={isSaving}
                  />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end">
          <Button type="submit" disabled={isSaving}>
            {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {isSaving ? "Saving..." : "Save Changes"}
          </Button>
        </div>
      </form>
    </div>
  )
}
