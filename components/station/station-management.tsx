"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { Eye, Pencil, Plus, Search, Trash2, Zap } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import {
  createStation,
  deleteStation,
  fetchStations,
  updateStation,
  type CreateStationPayload,
  type Station,
} from "@/lib/stations"
import StationFormModal from "@/components/station/create-station-modal"

interface StationManagementProps {
  onViewStation: (id: string) => void
  token: string
}

export default function StationManagement({ onViewStation, token }: StationManagementProps) {
  const { toast } = useToast()
  const [search, setSearch] = useState("")
  const [stations, setStations] = useState<Station[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [isCreating, setIsCreating] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [isUpdating, setIsUpdating] = useState(false)
  const [stationBeingEdited, setStationBeingEdited] = useState<Station | null>(null)
  const stationsPromiseRef = useRef<Promise<Station[]> | null>(null)
  const lastTokenRef = useRef<string | null>(null)

  useEffect(() => {
    let cancelled = false

    if (!token) {
      setError("Missing authentication token")
      setIsLoading(false)
      stationsPromiseRef.current = null
      lastTokenRef.current = null
      return
    }

    if (lastTokenRef.current !== token) {
      stationsPromiseRef.current = null
      lastTokenRef.current = token
    }

    const ensureStations = () => {
      if (!stationsPromiseRef.current) {
        stationsPromiseRef.current = fetchStations(token).catch((error) => {
          stationsPromiseRef.current = null
          throw error
        })
      }
      return stationsPromiseRef.current
    }

    setIsLoading(true)
    setError(null)

    ensureStations()
      .then((data) => {
        if (!cancelled) {
          setStations(data)
        }
      })
      .catch((err) => {
        const message = err instanceof Error ? err.message : "Unable to load station data."
        if (!cancelled) {
          setError(message)
          toast({
            variant: "destructive",
            title: "Failed to load",
            description: message,
          })
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false)
        }
      })

    return () => {
      cancelled = true
    }
  }, [token, toast])

  const normalize = (value: string | null | undefined) =>
    (value ?? "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim()

  const filteredStations = useMemo(() => {
    const query = normalize(search)

    if (!query) {
      return stations
    }

    return stations.filter((station) =>
      [station.name, station.address].some((value) => normalize(value).includes(query)),
  )
  }, [stations, search])

  const getStatusBadgeClasses = (status: Station["status"]) => {
    switch (status) {
      case "online":
        return "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
      case "offline":
        return "bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-400"
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400"
    }
  }

  const formatCurrency = (value: number) => {
    return value.toLocaleString("en-US", { style: "currency", currency: "VND", maximumFractionDigits: 0 })
  }

  const formatDate = (value: string) => {
    return new Date(value).toLocaleString("en-US", {
      dateStyle: "medium",
      timeStyle: "short",
    })
  }

  const handleCreateStation = async (payload: CreateStationPayload) => {
    if (!token) {
      toast({
        variant: "destructive",
        title: "Missing token",
        description: "Please sign in again before creating a station.",
      })
      return
    }

    try {
      setIsCreating(true)
      const newStation = await createStation(payload, token)
      setStations((prev) => [newStation, ...prev])
      toast({
        title: "Station created",
        description: `${newStation.name} has been added to the list.`,
      })
      setIsCreateModalOpen(false)
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unable to create a new station."
      toast({
        variant: "destructive",
        title: "Create station failed",
        description: message,
      })
    } finally {
      setIsCreating(false)
    }
  }

  const handleOpenEdit = (station: Station) => {
    setStationBeingEdited(station)
    setIsEditModalOpen(true)
  }

  const handleUpdateStation = async (payload: CreateStationPayload) => {
    if (!token || !stationBeingEdited) {
      toast({
        variant: "destructive",
        title: "Missing context",
        description: "Station information is unavailable. Please try again.",
      })
      return
    }

    try {
      setIsUpdating(true)
      const updated = await updateStation(stationBeingEdited.id, payload, token)
      setStations((prev) => prev.map((s) => (s.id === updated.id ? updated : s)))
      toast({
        title: "Station updated",
        description: `${updated.name} has been updated successfully.`,
      })
      setIsEditModalOpen(false)
      setStationBeingEdited(null)
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unable to update the station."
      toast({
        variant: "destructive",
        title: "Update failed",
        description: message,
      })
    } finally {
      setIsUpdating(false)
    }
  }

  const handleDeleteStation = async (station: Station) => {
    if (!token) {
      toast({
        variant: "destructive",
        title: "Missing token",
        description: "Please sign in again before deleting a station.",
      })
      return
    }

    const confirmed = window.confirm(
      `Delete station "${station.name}"? This action cannot be undone.`,
    )
    if (confirmed) {
      try {
        await deleteStation(station.id, token)
        setStations((prev) => prev.filter((s) => s.id !== station.id))
        toast({
          title: "Station deleted",
          description: `${station.name} has been deleted.`,
        })
      } catch (err) {
        const message = err instanceof Error ? err.message : "Unable to delete the station."
        toast({
          variant: "destructive",
          title: "Delete failed",
          description: message,
        })
      }
    }
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-primary/10 p-3">
            <Zap className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-foreground mb-1">Station Management</h1>
            <p className="text-muted-foreground">Monitor and manage every charging station in the network.</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setIsCreateModalOpen(true)}
          className="inline-flex items-center gap-2 rounded-md bg-primary px-3 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
        >
          <Plus className="h-4 w-4" />
          Create station
        </button>
      </div>

      <div className="bg-card rounded-lg border border-border p-4">
        <div className="relative">
          <Search className="absolute left-3 top-3 w-5 h-5 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search by name or address..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
      </div>

      <div className="bg-card rounded-lg border border-border overflow-hidden">
        <div className="overflow-x-auto">
          {isLoading ? (
            <div className="px-6 py-8 text-sm text-muted-foreground">Loading stations...</div>
          ) : error ? (
            <div className="px-6 py-8 text-sm text-destructive">{error}</div>
          ) : filteredStations.length === 0 ? (
            <div className="px-6 py-8 text-sm text-muted-foreground">No stations found for the current filters.</div>
          ) : (
            <table className="w-full">
              <thead className="bg-secondary border-b border-border">
                <tr>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Station name</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Address</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Power capacity</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Price / kWh</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Status</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Created at</th>
                  <th className="px-6 py-3 text-right text-sm font-semibold text-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredStations.map((station) => (
                  <tr key={station.id} className="border-b border-border hover:bg-secondary/50 transition-colors">
                    <td className="px-6 py-4 text-sm font-medium text-foreground">{station.name}</td>
                    <td className="px-6 py-4 text-sm text-muted-foreground">{station.address}</td>
                    <td className="px-6 py-4 text-sm text-muted-foreground">{station.powerCapacity} kW</td>
                    <td className="px-6 py-4 text-sm text-muted-foreground">{formatCurrency(station.pricePerKwh)}</td>
                    <td className="px-6 py-4 text-sm">
                      <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium capitalize ${getStatusBadgeClasses(station.status)}`}>
                        {station.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-muted-foreground">{formatDate(station.createdAt)}</td>
                    <td className="px-6 py-4">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => onViewStation(station.id)}
                          className="inline-flex items-center justify-center rounded-md border border-border p-2 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                          aria-label={`View ${station.name}`}
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(station)}
                          className="inline-flex items-center justify-center rounded-md border border-border p-2 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                          aria-label={`Edit ${station.name}`}
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteStation(station)}
                          className="inline-flex items-center justify-center rounded-md border border-border p-2 text-destructive transition-colors hover:bg-secondary"
                          aria-label={`Delete ${station.name}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <StationFormModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSubmit={handleCreateStation}
        isSubmitting={isCreating}
      />

      {stationBeingEdited && (
        <StationFormModal
          isOpen={isEditModalOpen}
          onClose={() => setIsEditModalOpen(false)}
          onSubmit={handleUpdateStation}
          isSubmitting={isUpdating}
          defaultValues={stationBeingEdited}
          mode="edit"
        />
      )}
    </div>
  )
}