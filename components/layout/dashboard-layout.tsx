"use client"

import React, { useState } from "react"
import Sidebar from "./sidebar"
import TopBar from "./topbar"
import type { LoginResponse } from "@/lib/auth"

interface DashboardLayoutProps {
  children: React.ReactNode
  currentView: string
  onNavigate: (view: string) => void
  user: LoginResponse["user"]
  onLogout: () => void
}

export default function DashboardLayout({ children, currentView, onNavigate, user, onLogout }: DashboardLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [isDarkMode, setIsDarkMode] = useState(false)

  React.useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add("dark")
    } else {
      document.documentElement.classList.remove("dark")
    }
  }, [isDarkMode])

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar isOpen={sidebarOpen} currentView={currentView} onNavigate={onNavigate} />
      <div className="flex-1">
        <TopBar
          isDarkMode={isDarkMode}
          onToggleDarkMode={() => setIsDarkMode(!isDarkMode)}
          onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
          user={user}
          onLogout={onLogout}
        />
        <main className="flex-1 overflow-auto bg-background">{children}</main>
      </div>
    </div>
  )
}
