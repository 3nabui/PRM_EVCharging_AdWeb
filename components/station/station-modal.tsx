"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { X } from "lucide-react"

interface Station {
  id: string
  name: string
  location: string
  chargers: number
  status: "active" | "inactive" | "maintenance"
  utilization: number
}

interface StationModalProps {
  isOpen: boolean
  station?: Station | null
  onClose: () => void
  onSave: (data: any) => void
}

export default function StationModal({ isOpen, station, onClose, onSave }: StationModalProps) {
  const [formData, setFormData] = useState({
    name: "",
    location: "",
    chargers: 4,
    status: "active" as const,
    utilization: 0,
  })

  useEffect(() => {
    if (station) {
      setFormData(station)
    } else {
      setFormData({
        name: "",
        location: "",
        chargers: 4,
        status: "active",
        utilization: 0,
      })
    }
  }, [station, isOpen])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: name === "chargers" || name === "utilization" ? Number.parseInt(value) : value,
    }))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSave(formData)
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-card rounded-lg border border-border w-full max-w-md p-6 relative">
        <button onClick={onClose} className="absolute top-4 right-4 text-muted-foreground hover:text-foreground">
          <X className="w-5 h-5" />
        </button>

        <h2 className="text-2xl font-bold text-foreground mb-4">{station ? "Edit Station" : "Add New Station"}</h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-foreground mb-1">Station Name</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
              className="w-full px-3 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-foreground"
              placeholder="Enter station name"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-1">Location</label>
            <input
              type="text"
              name="location"
              value={formData.location}
              onChange={handleChange}
              required
              className="w-full px-3 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-foreground"
              placeholder="Enter location"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-1">Number of Chargers</label>
            <input
              type="number"
              name="chargers"
              value={formData.chargers}
              onChange={handleChange}
              min="1"
              max="20"
              required
              className="w-full px-3 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-foreground"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-1">Status</label>
            <select
              name="status"
              value={formData.status}
              onChange={handleChange}
              className="w-full px-3 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-foreground"
            >
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="maintenance">Maintenance</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-1">Utilization Rate (%)</label>
            <input
              type="number"
              name="utilization"
              value={formData.utilization}
              onChange={handleChange}
              min="0"
              max="100"
              required
              className="w-full px-3 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-foreground"
            />
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-border rounded-lg text-foreground hover:bg-secondary transition-colors font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:opacity-90 transition-opacity font-medium"
            >
              {station ? "Update" : "Create"}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
