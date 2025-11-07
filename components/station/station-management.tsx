"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { Search, Pencil, Eye, Trash2 } from "lucide-react"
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
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">Station Management</h1>
      <div className="flex justify-between items-center mb-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search stations..."
            className="pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:border-gray-700 dark:text-white"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <button
          onClick={() => setIsCreateModalOpen(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-blue-700 dark:hover:bg-blue-800"
        >
          Create Station
        </button>
      </div>

      {isLoading && <p>Loading stations...</p>}
      {error && <p className="text-red-500">{error}</p>}

      {!isLoading && filteredStations.length === 0 && (
        <p>No stations found. Create a new one!</p>
      )}

      {!isLoading && filteredStations.length > 0 && (
        <div className="grid gap-4">
          {filteredStations.map((station) => (
            <div
              key={station.id}
              className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md flex justify-between items-center"
            >
              <div>
                <h3 className="text-xl font-bold mb-1">{station.name}</h3>
                <p className="text-gray-600 dark:text-gray-400">{station.address}</p>
                <p className="text-sm text-gray-500 dark:text-gray-300">
                  Status: <span className={getStatusBadgeClasses(station.status)}>{station.status}</span>
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-300">
                  Price: {formatCurrency(station.pricePerKwh)}/kWh
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-300">
                  Created: {formatDate(station.createdAt)}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => onViewStation(station.id)}
                  className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300"
                >
                  <Eye className="h-5 w-5" />
                </button>
                <button
                  onClick={() => handleOpenEdit(station)}
                  className="text-green-600 hover:text-green-800 dark:text-green-400 dark:hover:text-green-300"
                >
                  <Pencil className="h-5 w-5" />
                </button>
                <button
                  onClick={() => handleDeleteStation(station)}
                  className="text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300"
                >
                  <Trash2 className="h-5 w-5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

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