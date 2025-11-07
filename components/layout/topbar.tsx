"use client"
import { Menu, Moon, Sun, LogOut } from "lucide-react"
import type { LoginResponse } from "@/lib/auth"

interface TopBarProps {
  isDarkMode: boolean
  onToggleDarkMode: () => void
  onToggleSidebar: () => void
  onLogout: () => void
  user: LoginResponse["user"]
}

export default function TopBar({ isDarkMode, onToggleDarkMode, onToggleSidebar, user, onLogout }: TopBarProps) {
  const initials = user?.name
    ? user.name
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase())
        .join("")
    : "US"

  const roleLabel = (() => {
    switch (user?.role) {
      case 1:
        return "Staff"
      case 2:
        return "Administrator"
      default:
        return "User"
    }
  })()

  return (
    <header className="bg-card border-b border-border sticky top-0 z-40">
      <div className="flex items-center justify-between px-6 py-4">
        <div className="flex items-center gap-4">
          <button
            onClick={onToggleSidebar}
            className="p-2 hover:bg-secondary rounded-lg transition-colors"
            aria-label="Toggle sidebar"
          >
            <Menu className="w-5 h-5 text-foreground" />
          </button>
          <h1 className="text-xl font-semibold text-foreground hidden sm:block">Admin Dashboard</h1>
        </div>

        <div className="flex items-center gap-4">
          <button
            onClick={onToggleDarkMode}
            className="p-2 hover:bg-secondary rounded-lg transition-colors"
            aria-label="Toggle dark mode"
          >
            {isDarkMode ? <Sun className="w-5 h-5 text-foreground" /> : <Moon className="w-5 h-5 text-foreground" />}
          </button>

          <div className="flex items-center gap-3 pl-4 border-l border-border">
            <div className="hidden sm:block text-right">
              <div className="text-sm font-medium text-foreground">{user?.name ?? "User"}</div>
              <div className="text-xs text-muted-foreground">{roleLabel}</div>
            </div>
            <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center text-primary-foreground font-semibold">
              {initials}
            </div>
          </div>

          <button
            className="p-2 hover:bg-secondary rounded-lg transition-colors"
            aria-label="Logout"
            onClick={onLogout}
          >
            <LogOut className="w-5 h-5 text-foreground" />
          </button>
        </div>
      </div>
    </header>
  )
}
