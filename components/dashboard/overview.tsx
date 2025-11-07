"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts"
import MetricCard from "./metric-card"
import { Zap, AlertCircle, UsersRound, TrendingUp } from "lucide-react"

import { fetchStations, type Station } from "@/lib/stations"
import { fetchBookings, type Booking } from "@/lib/bookings"
import { fetchChargingPoints, type ChargingPoint } from "@/lib/charging-points"
import { fetchUsers, type UserProfile } from "@/lib/users"

type DashboardOverviewProps = {
  token: string
}

type BookingItem = {
  _id?: string
  id?: string
  status?: string
  createdAt?: string
  stationInfo?: {
    id?: string
    name?: string
  }
  totalFee?: number
}

const BOOKING_STATUSES = ["Pending", "Confirmed", "Completed", "Cancelled"]

export default function DashboardOverview({ token }: DashboardOverviewProps) {
  const [stations, setStations] = useState<Station[]>([])
  const [bookings, setBookings] = useState<BookingItem[]>([])
  const [chargingPoints, setChargingPoints] = useState<ChargingPoint[]>([])
  const [users, setUsers] = useState<UserProfile[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const dashboardPromiseRef = useRef<Promise<{
    stations: Station[]
    bookings: BookingItem[]
    chargingPoints: ChargingPoint[]
    users: UserProfile[]
  }> | null>(null)
  const lastTokenRef = useRef<string | null>(null)

  useEffect(() => {
    let cancelled = false

    if (!token) {
      setError("Missing authentication token")
      setLoading(false)
      dashboardPromiseRef.current = null
      lastTokenRef.current = null
      return
    }

    if (lastTokenRef.current !== token) {
      dashboardPromiseRef.current = null
      lastTokenRef.current = token
    }

    const ensureDashboardData = () => {
      if (!dashboardPromiseRef.current) {
        dashboardPromiseRef.current = Promise.all([
          fetchStations(token),
          fetchBookings(token),
          fetchChargingPoints(token),
          fetchUsers(token),
        ])
          .then(([stationsRes, bookingsRes, chargingRes, usersRes]) => ({
            stations: Array.isArray(stationsRes) ? stationsRes : [],
            bookings: Array.isArray(bookingsRes) ? extractBookings(bookingsRes) : [],
            chargingPoints: Array.isArray(chargingRes) ? chargingRes : [],
            users: Array.isArray(usersRes) ? usersRes : [],
          }))
          .catch((error) => {
            dashboardPromiseRef.current = null
            throw error
          })
      }

      return dashboardPromiseRef.current
    }

    setLoading(true)
    setError(null)

    ensureDashboardData()
      .then((data) => {
        if (!cancelled) {
          setStations(data.stations)
          setBookings(data.bookings)
          setChargingPoints(data.chargingPoints)
          setUsers(data.users)
        }
      })
      .catch((err) => {
        if (!cancelled) {
          const message = err instanceof Error ? err.message : "Failed to load dashboard data."
          setError(message)
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false)
        }
      })

    return () => {
      cancelled = true
    }
  }, [token])

  const metrics = useMemo(() => {
    const totalStations = stations.length
    const activeStations = stations.filter((station) => station.status?.toLowerCase() === "online").length
    const totalBookings = bookings.length
    const pendingBookings = bookings.filter((booking) => booking.status?.toLowerCase() === "pending").length
    const totalDrivers = users.filter((user) => user.role === 0).length
    const totalStaff = users.filter((user) => user.role === 1).length

    return {
      totalStations,
      activeStations,
      totalBookings,
      pendingBookings,
      totalDrivers,
      totalStaff,
      chargingPoints: chargingPoints?.length ?? 0,
    }
  }, [stations, bookings, users, chargingPoints])

  const stationsStatusData = useMemo(() => {
    const statusMap = new Map<string, number>()

    stations.forEach((station) => {
      const status = (station.status ?? "unknown").toLowerCase()
      statusMap.set(status, (statusMap.get(status) ?? 0) + 1)
    })

    const COLOR_MAPPER: Record<string, string> = {
      online: "#1B5E20",
      offline: "#C62828",
      maintenance: "#F9A825",
    }

    return Array.from(statusMap.entries()).map(([status, count]) => ({
      name: capitalize(status),
      value: count,
      color: COLOR_MAPPER[status] ?? "#90A4AE",
    }))
  }, [stations])

  const bookingsByStatus = useMemo(() => {
    const statusMap = new Map<string, number>()
    bookings.forEach((booking) => {
      const status = booking.status ?? "Unknown"
      statusMap.set(status, (statusMap.get(status) ?? 0) + 1)
    })

    const statuses = BOOKING_STATUSES.length ? BOOKING_STATUSES : Array.from(statusMap.keys())

    return statuses.map((status) => ({
      status,
      count: statusMap.get(status) ?? 0,
    }))
  }, [bookings])

  const bookingsByDay = useMemo(() => {
    const dayMap = new Map<string, number>()

    bookings.forEach((booking) => {
      if (!booking.createdAt) return
      const date = new Date(booking.createdAt)
      if (Number.isNaN(date.getTime())) return
      const label = date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      })
      dayMap.set(label, (dayMap.get(label) ?? 0) + 1)
    })

    return Array.from(dayMap.entries())
      .map(([day, count]) => ({ day, count }))
      .sort((a, b) => new Date(a.day).getTime() - new Date(b.day).getTime())
  }, [bookings])

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground mb-2">Dashboard Overview</h1>
        <p className="text-muted-foreground">
          Monitor key metrics across bookings, stations, vehicles, and charging points in real time.
        </p>
      </div>

      {error && (
        <div className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {error}
        </div>
      )}

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          icon={Zap}
          label="Total Stations"
          value={loading ? "..." : metrics.totalStations.toString()}
          change={loading ? "Loading" : `${metrics.activeStations} active`}
          trend="neutral"
        />
        <MetricCard
          icon={AlertCircle}
          label="Pending Bookings"
          value={loading ? "..." : metrics.pendingBookings.toString()}
          change={loading ? "" : `${metrics.totalBookings} total bookings`}
          trend="neutral"
        />
        <MetricCard
          icon={TrendingUp}
          label="Charging Points"
          value={loading ? "..." : metrics.chargingPoints.toString()}
          change={loading ? "" : `${metrics.totalStations} stations reporting`}
          trend="neutral"
        />
        <MetricCard
          icon={UsersRound}
          label="Drivers"
          value={loading ? "..." : metrics.totalDrivers.toString()}
          change={loading ? "" : `${metrics.totalStaff} staff accounts`}
          trend="neutral"
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Bookings Trend */}
        <div className="lg:col-span-2 bg-card rounded-lg border border-border p-6">
          <h2 className="text-lg font-semibold text-foreground mb-4">Bookings over time</h2>
          {loading ? (
            <div className="flex h-[300px] items-center justify-center text-sm text-muted-foreground">
              Loading data...
            </div>
          ) : bookingsByDay.length === 0 ? (
            <div className="flex h-[300px] items-center justify-center text-sm text-muted-foreground">
              No booking data yet.
            </div>
          ) : (
          <ResponsiveContainer width="100%" height={300}>
              <LineChart data={bookingsByDay}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                <XAxis dataKey="day" stroke="var(--color-muted-foreground)" />
                <YAxis allowDecimals={false} stroke="var(--color-muted-foreground)" />
              <Tooltip
                contentStyle={{
                  backgroundColor: "var(--color-card)",
                  border: "1px solid var(--color-border)",
                  borderRadius: "8px",
                }}
              />
                <Line type="monotone" dataKey="count" stroke="var(--color-chart-1)" strokeWidth={2} dot />
            </LineChart>
          </ResponsiveContainer>
          )}
        </div>

        {/* Station status distribution */}
        <div className="bg-card rounded-lg border border-border p-6 flex flex-col">
          <h2 className="text-lg font-semibold text-foreground mb-4">Station status</h2>
          {loading ? (
            <div className="flex h-[250px] items-center justify-center text-sm text-muted-foreground">
              Loading data...
            </div>
          ) : stationsStatusData.length === 0 ? (
            <div className="flex h-[250px] items-center justify-center text-sm text-muted-foreground">
              No station data available.
            </div>
          ) : (
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
                <Pie data={stationsStatusData} cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={2} dataKey="value">
                  {stationsStatusData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
          )}
          {!loading && stationsStatusData.length > 0 && (
          <div className="mt-4 space-y-2">
              {stationsStatusData.map((item) => (
              <div key={item.name} className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }}></span>
                  {item.name}
                </span>
                  <span className="font-semibold text-foreground">{item.value}</span>
              </div>
            ))}
          </div>
          )}
        </div>
      </div>

      {/* Booking status breakdown */}
      <div className="bg-card rounded-lg border border-border p-6">
        <h2 className="text-lg font-semibold text-foreground mb-4">Bookings by status</h2>
        {loading ? (
          <div className="flex h-[250px] items-center justify-center text-sm text-muted-foreground">Loading data...</div>
        ) : bookingsByStatus.every((item) => item.count === 0) ? (
          <div className="flex h-[250px] items-center justify-center text-sm text-muted-foreground">
            No booking data available.
          </div>
        ) : (
        <ResponsiveContainer width="100%" height={250}>
            <BarChart data={bookingsByStatus}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
              <XAxis dataKey="status" stroke="var(--color-muted-foreground)" />
              <YAxis allowDecimals={false} stroke="var(--color-muted-foreground)" />
            <Tooltip
              contentStyle={{
                backgroundColor: "var(--color-card)",
                border: "1px solid var(--color-border)",
                borderRadius: "8px",
              }}
            />
              <Legend />
              <Bar dataKey="count" fill="var(--color-chart-1)" radius={[8, 8, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
        )}
      </div>
    </div>
  )
}

function capitalize(value: string) {
  if (!value) return value
  return value.charAt(0).toUpperCase() + value.slice(1)
}

function extractBookings(response: Booking[] | BookingItem[]): BookingItem[] {
  if (!Array.isArray(response)) {
    return []
  }

  return response
}
