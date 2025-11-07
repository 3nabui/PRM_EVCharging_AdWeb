"use client"

import { useEffect } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { X } from "lucide-react"
import { z } from "zod"

import { Button } from "@/components/ui/button"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import type { CreateStationPayload, StationStatus } from "@/lib/stations"

const numberString = (label: string) =>
  z
    .string()
    .min(1, { message: `${label} is required` })
    .refine((value) => !Number.isNaN(Number(value)), {
      message: `${label} must be a valid number`,
    })

const schema = z.object({
  name: z.string().min(1, "Name is required"),
  address: z.string().min(1, "Address is required"),
  latitude: numberString("Latitude").refine((value) => {
    const numeric = Number(value)
    return numeric >= -90 && numeric <= 90
  }, "Latitude must be between -90 and 90"),
  longitude: numberString("Longitude").refine((value) => {
    const numeric = Number(value)
    return numeric >= -180 && numeric <= 180
  }, "Longitude must be between -180 and 180"),
  powerCapacity: numberString("Power capacity").refine((value) => Number(value) > 0, {
    message: "Power capacity must be greater than 0",
  }),
  pricePerKwh: numberString("Price per kWh").refine((value) => Number(value) > 0, {
    message: "Price per kWh must be greater than 0",
  }),
  status: z.enum(["online", "offline"] satisfies [StationStatus, StationStatus]),
})

type FormValues = z.infer<typeof schema>

interface CreateStationModalProps {
  isOpen: boolean
  isSubmitting: boolean
  onClose: () => void
  onSubmit: (payload: CreateStationPayload) => Promise<void> | void
  defaultValues?: Partial<CreateStationPayload>
  mode?: "create" | "edit"
}

const defaultFormValues: FormValues = {
  name: "",
  address: "",
  latitude: "",
  longitude: "",
  powerCapacity: "",
  pricePerKwh: "",
  status: "online",
}

export default function CreateStationModal({ isOpen, isSubmitting, onClose, onSubmit, defaultValues, mode = "create" }: CreateStationModalProps) {
  const toFormValues = (values?: Partial<CreateStationPayload>): FormValues => ({
    ...defaultFormValues,
    ...(values
      ? {
          name: values.name ?? "",
          address: values.address ?? "",
          latitude: values.latitude !== undefined ? String(values.latitude) : "",
          longitude: values.longitude !== undefined ? String(values.longitude) : "",
          powerCapacity: values.powerCapacity !== undefined ? String(values.powerCapacity) : "",
          pricePerKwh: values.pricePerKwh !== undefined ? String(values.pricePerKwh) : "",
          status: values.status ?? "online",
        }
      : {}),
  })

  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: toFormValues(defaultValues),
  })

  useEffect(() => {
    if (isOpen) {
      form.reset(toFormValues(defaultValues))
    }
  }, [isOpen, form, defaultValues])

  if (!isOpen) return null

  const isEdit = mode === "edit"

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4">
      <div className="bg-card rounded-lg border border-border w-full max-w-xl p-6 relative shadow-xl">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-muted-foreground hover:text-foreground"
          type="button"
        >
          <X className="w-5 h-5" />
        </button>

        <h2 className="text-2xl font-bold text-foreground mb-1">
          {isEdit ? "Edit station" : "Create a new station"}
        </h2>
        <p className="text-sm text-muted-foreground mb-6">
          {isEdit
            ? "Update the station information below and save your changes."
            : "Fill in the details below to add a charging station to the system."}
        </p>

        <Form {...form}>
          <form
            className="space-y-4"
            onSubmit={form.handleSubmit(async (values) => {
              const payload: CreateStationPayload = {
                name: values.name.trim(),
                address: values.address.trim(),
                latitude: Number(values.latitude),
                longitude: Number(values.longitude),
                powerCapacity: Number(values.powerCapacity),
                pricePerKwh: Number(values.pricePerKwh),
                status: values.status,
              }
              await onSubmit(payload)
            })}
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Station name</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. Station A" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="status"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Status</FormLabel>
                    <FormControl>
                      <select
                        className="w-full px-3 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-foreground"
                        {...field}
                      >
                        <option value="online">Online</option>
                        <option value="offline">Offline</option>
                      </select>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="address"
                render={({ field }) => (
                  <FormItem className="md:col-span-2">
                    <FormLabel>Address</FormLabel>
                    <FormControl>
                      <Input placeholder="123 Main Street, Ho Chi Minh City" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="latitude"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Latitude</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        step="0.000001"
                        {...field}
                        onChange={(event) => field.onChange(event.target.value)}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="longitude"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Longitude</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        step="0.000001"
                        {...field}
                        onChange={(event) => field.onChange(event.target.value)}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="powerCapacity"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Power capacity (kW)</FormLabel>
                    <FormControl>
                      <Input type="number" {...field} onChange={(event) => field.onChange(event.target.value)} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="pricePerKwh"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Price per kWh (VND)</FormLabel>
                    <FormControl>
                      <Input type="number" {...field} onChange={(event) => field.onChange(event.target.value)} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <Button type="button" variant="outline" onClick={onClose} disabled={isSubmitting}>
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? (isEdit ? "Saving..." : "Creating...") : isEdit ? "Save changes" : "Create station"}
              </Button>
            </div>
          </form>
        </Form>
      </div>
    </div>
  )
}

