"use client"

import { useEffect, useMemo, useState } from "react"
import { ArrowLeft, ArrowRight, ExternalLink, Loader2, MapPin } from "lucide-react"

import { fetchStationDetail, type Station } from "@/lib/stations"
import { useToast } from "@/hooks/use-toast"

interface StationDetailProps {
  stationId: string
  token: string
  onBack: () => void
  onNavigateDashboard: () => void
}

export default function StationDetail({ stationId, token, onBack, onNavigateDashboard }: StationDetailProps) {
  const { toast } = useToast()
  const [station, setStation] = useState<Station | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let isMounted = true

    const loadDetail = async () => {
      try {
        setIsLoading(true)
        setError(null)
        const data = await fetchStationDetail(stationId, token)
        if (isMounted) {
          setStation(data)
        }
      } catch (err) {
        const message = err instanceof Error ? err.message : "Unable to load station detail."
        if (isMounted) {
          setError(message)
        }
        toast({
          variant: "destructive",
          title: "Failed to load",
          description: message,
        })
      } finally {
        if (isMounted) {
          setIsLoading(false)
        }
      }
    }

    loadDetail()

    return () => {
      isMounted = false
    }
  }, [stationId, token, toast])

  const formatCurrency = (value?: number) => {
    if (typeof value !== "number") return "-"
    return value.toLocaleString("en-US", {
      style: "currency",
      currency: "VND",
      maximumFractionDigits: 0,
    })
  }

  const formatDateTime = (value?: string) => {
    if (!value) return "-"
    return new Date(value).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" })
  }

  const statusBadge = useMemo(() => {
    const status = station?.status
    switch (status) {
      case "online":
        return "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
      case "offline":
        return "bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-400"
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400"
    }
  }, [station?.status])

  const googleMapsUrl = useMemo(() => {
    if (!station) return null
    const { latitude, longitude, address } = station

    if (typeof latitude === "number" && typeof longitude === "number") {
      return `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`
    }

    if (address) {
      const encoded = encodeURIComponent(address)
      return `https://www.google.com/maps/search/?api=1&query=${encoded}`
    }

    return null
  }, [station])

  const mapEmbedUrl = useMemo(() => {
    if (!station) return null
    const { latitude, longitude, address } = station

    if (typeof latitude === "number" && typeof longitude === "number") {
      return `https://maps.google.com/maps?q=${latitude},${longitude}&z=15&output=embed`
    }

    if (address) {
      const encoded = encodeURIComponent(address)
      return `https://maps.google.com/maps?q=${encoded}&z=15&output=embed`
    }

    return null
  }, [station])

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center gap-4 mb-6">
        <button onClick={onBack} className="p-2 hover:bg-secondary rounded-lg transition-colors">
          <ArrowLeft className="w-5 h-5 text-foreground" />
        </button>
        <div>
          <h1 className="text-3xl font-bold text-foreground">
            {isLoading ? "Loading..." : station?.name ?? "Station not found"}
          </h1>
          <p className="text-muted-foreground flex items-center gap-2">
            <MapPin className="w-4 h-4" />
            {googleMapsUrl ? (
              <a
                href={googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-primary hover:underline"
                title="Open in Google Maps"
              >
                <span>{station?.address ?? "View on map"}</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            ) : (
              <span>{station?.address ?? "-"}</span>
            )}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        <InfoCard title="Status" value={station?.status ?? "-"} badgeClass={statusBadge} isLoading={isLoading} />
        <InfoCard
          title="Designed capacity"
          value={station ? `${station.powerCapacity} kW` : "-"}
          isLoading={isLoading}
        />
        <InfoCard title="Price per kWh" value={formatCurrency(station?.pricePerKwh)} isLoading={isLoading} />
        <InfoCard title="Created at" value={formatDateTime(station?.createdAt)} isLoading={isLoading} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-card rounded-lg border border-border p-6 space-y-4">
          <h2 className="text-lg font-semibold text-foreground">Location information</h2>
          <div className="space-y-1 text-sm">
            <p className="text-muted-foreground">Address</p>
            <p className="font-medium text-foreground">{station?.address ?? "No address provided"}</p>
          </div>
          {mapEmbedUrl ? (
            <div className="overflow-hidden rounded-lg border border-border">
              <iframe
                src={mapEmbedUrl}
                title="Google Maps preview"
                className="w-full aspect-video"
                loading="lazy"
                allowFullScreen
              />
        </div>
          ) : (
            <div className="rounded-lg border border-dashed border-border bg-secondary/40 p-6 text-sm text-muted-foreground space-y-2">
              <p>No valid coordinates or address available for the map preview.</p>
        </div>
          )}
          {googleMapsUrl && (
            <a
              href={googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-primary font-medium hover:underline"
            >
              Open in Google Maps
              <ExternalLink className="w-4 h-4" />
            </a>
          )}
        </div>

        <div className="bg-card rounded-lg border border-border p-6 space-y-3">
          <h2 className="text-lg font-semibold text-foreground">Analytics suggestions</h2>
          <p className="text-sm text-muted-foreground">
            The backend currently returns basic station information. To power charts, consider collecting:
          </p>
          <ul className="list-disc list-inside text-sm text-foreground space-y-1">
            <li>Energy consumption per hour/day for line charts.</li>
            <li>Charging sessions per time bucket for bar charts.</li>
            <li>Capacity utilisation (designed vs actual) for pie or donut charts.</li>
          </ul>
          <p className="text-sm text-muted-foreground">
            Once these series are available, we can visualise them with Recharts or similar libraries.
          </p>
          <button
            type="button"
            onClick={onNavigateDashboard}
            className="inline-flex items-center gap-2 rounded-md border border-primary/40 px-3 py-2 text-sm font-medium text-primary transition-colors hover:bg-primary/10"
          >
            View aggregated analytics
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-destructive/40 bg-destructive/10 text-destructive px-4 py-3 text-sm">
          {error}
        </div>
      )}
      </div>
  )
}

interface InfoCardProps {
  title: string
  value: string
  badgeClass?: string
  isLoading?: boolean
}

function InfoCard({ title, value, badgeClass, isLoading }: InfoCardProps) {
  return (
    <div className="bg-card rounded-lg border border-border p-4 space-y-2">
      <p className="text-sm text-muted-foreground">{title}</p>
      <p
        className={`text-xl font-semibold text-foreground ${badgeClass ? `inline-flex items-center rounded-full px-3 py-1 text-sm font-medium ${badgeClass}` : ""}`}
      >
        {isLoading ? "Loading..." : value}
      </p>
    </div>
  )
}
