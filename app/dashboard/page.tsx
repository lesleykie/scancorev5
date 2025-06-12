import { getCurrentUser } from "@/lib/auth"
import { prisma } from "@/lib/db"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Users, FileText, Upload } from "lucide-react"

export default async function DashboardPage() {
  const user = await getCurrentUser()

  // Get statistics
  const [userCount, pageCount, uploadCount] = await Promise.all([
    prisma.user.count(),
    prisma.page.count(),
    prisma.upload.count(),
  ])

  const stats = [
    {
      title: "Total Users",
      value: userCount,
      icon: Users,
      description: "Registered users in the system",
    },
    {
      title: "Pages",
      value: pageCount,
      icon: FileText,
      description: "Published and draft pages",
    },
    {
      title: "Uploads",
      value: uploadCount,
      icon: Upload,
      description: "Files uploaded to the system",
    },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Welcome back, {user?.firstName || user?.username}!</h1>
        <p className="text-gray-600">Here's what's happening with your ScanCore CMS today.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {stats.map((stat) => {
          const Icon = stat.icon
          return (
            <Card key={stat.title}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                <Icon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
                <p className="text-xs text-muted-foreground">{stat.description}</p>
              </CardContent>
            </Card>
          )
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>Latest actions in your CMS</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center space-x-4">
                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                <div className="flex-1">
                  <p className="text-sm font-medium">System installed successfully</p>
                  <p className="text-xs text-gray-500">Welcome to ScanCore CMS</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Common tasks and shortcuts</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {user?.role === "admin" && (
                <a
                  href="/dashboard/users"
                  className="flex items-center space-x-3 p-2 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <Users className="w-4 h-4 text-blue-500" />
                  <span className="text-sm">Manage Users</span>
                </a>
              )}
              <a
                href="/dashboard/pages"
                className="flex items-center space-x-3 p-2 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <FileText className="w-4 h-4 text-green-500" />
                <span className="text-sm">Create New Page</span>
              </a>
              <a
                href="/dashboard/uploads"
                className="flex items-center space-x-3 p-2 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <Upload className="w-4 h-4 text-purple-500" />
                <span className="text-sm">Upload Files</span>
              </a>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
