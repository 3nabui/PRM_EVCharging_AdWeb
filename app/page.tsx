"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"

import DashboardLayout from "@/components/layout/dashboard-layout"
import DashboardOverview from "@/components/dashboard/overview"
import StationManagement from "@/components/station/station-management"
import StationDetail from "@/components/station/station-detail"
import UserManagement from "@/components/user/user-management"
import { clearAuth, loadAuth, logout, type StoredAuth } from "@/lib/auth"
import { useToast } from "@/hooks/use-toast"

type PageView = "dashboard" | "stations" | "detail" | "users"

export default function Home() {
  const router = useRouter()
  const { toast } = useToast()
  const [currentView, setCurrentView] = useState<PageView>("dashboard")
  const [selectedStationId, setSelectedStationId] = useState<string | null>(null)
  const [auth, setAuth] = useState<StoredAuth | null>(null)
  const [isCheckingAuth, setIsCheckingAuth] = useState(true)

  useEffect(() => {
    const storedAuth = loadAuth()
    if (!storedAuth?.token) {
      router.replace("/login")
    } else {
      setAuth(storedAuth)
    }
    setIsCheckingAuth(false)
  }, [router])

  const handleViewStation = (stationId: string) => {
    setSelectedStationId(stationId)
    setCurrentView("detail")
  }

  const handleBack = () => {
    setCurrentView("stations")
    setSelectedStationId(null)
  }

  const handleNavigateDashboard = () => {
    setSelectedStationId(null)
    setCurrentView("dashboard")
  }

  const handleLogout = async () => {
    const token = auth?.token
    const email = auth?.user.email
    const refreshToken = auth?.refreshToken
    try {
      if (token && email) {
        await logout({ token, email, refreshToken })
      }
    } catch (error) {
      console.error("Logout error", error)
    } finally {
      clearAuth()
      setAuth(null)
      toast({
        title: "Signed out",
        description: "Your session has ended.",
      })
      router.replace("/login")
    }
  }

  if (isCheckingAuth) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background text-muted-foreground">
        Verifying your session...
      </div>
    )
  }

  if (!auth) {
    return null
  }

  return (
    <DashboardLayout
      currentView={currentView}
      onNavigate={setCurrentView}
      user={auth.user}
      onLogout={handleLogout}
    >
      {currentView === "dashboard" && auth.token && <DashboardOverview token={auth.token} />}
      {currentView === "stations" && auth.token && (
        <StationManagement onViewStation={handleViewStation} token={auth.token} />
      )}
      {currentView === "users" && auth.token && <UserManagement token={auth.token} />}
      {currentView === "detail" && selectedStationId && auth.token && (
        <StationDetail
          stationId={selectedStationId}
          token={auth.token}
          onBack={handleBack}
          onNavigateDashboard={handleNavigateDashboard}
        />
      )}
    </DashboardLayout>
  )
}
