"use client"

interface DashboardUser {
  id: number
  username: string
  email: string
  role: string
  firstName?: string
  lastName?: string
}

interface DashboardNavProps {
  user: DashboardUser
}

const navigation = [
  { name: "Dashboard\", href: "/
