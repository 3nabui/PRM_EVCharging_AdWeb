"use client"
import Image from "next/image"
import { Grid3x3, Users, Zap } from "lucide-react"

interface SidebarProps {
  isOpen: boolean
  currentView: string
  onNavigate: (view: string) => void
}

export default function Sidebar({ isOpen, currentView, onNavigate }: SidebarProps) {
  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: Grid3x3 },
    { id: "stations", label: "Station Management", icon: Zap },
    { id: "users", label: "User Management", icon: Users },
  ]

  return (
    <aside
      className={`${
        isOpen ? "w-64" : "w-20"
      } bg-card border-r border-border transition-all duration-300 flex flex-col h-screen sticky top-0`}
    >
      <div className="p-6 border-b border-border">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
            <Image src="/icon-new.svg" alt="EV charge logo" width={32} height={32} />
          </div>
          {isOpen && <div className="font-bold text-foreground truncate text-sm">EV Charging</div>}
        </div>
      </div>

      <nav className="flex-1 p-4 space-y-2">
        {menuItems.map((item) => {
          const Icon = item.icon
          const isActive = currentView === item.id

          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                isActive ? "bg-primary text-primary-foreground" : "text-foreground hover:bg-secondary"
              }`}
            >
              <Icon className="w-5 h-5 flex-shrink-0" />
              {isOpen && <span className="font-medium text-sm truncate">{item.label}</span>}
            </button>
          )
        })}
      </nav>

      <div className="p-4 border-t border-border">
        <div className="text-xs text-muted-foreground text-center">{isOpen ? "v1.0.0" : "v1"}</div>
      </div>
    </aside>
  )
}
