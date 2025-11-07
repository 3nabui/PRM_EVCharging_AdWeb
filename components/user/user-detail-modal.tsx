"use client"

import { useEffect, useMemo, useState } from "react"
import { Loader2, PencilLine, Save, X } from "lucide-react"
import { z } from "zod"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"

import type { UpdateUserPayload, UserProfile } from "@/lib/users"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

interface UserDetailModalProps {
  isOpen: boolean
  onClose: () => void
  user: UserProfile | null
  isLoading?: boolean
  onSubmit: (payload: UpdateUserPayload) => Promise<void> | void
  isSubmitting?: boolean
  onDelete?: () => Promise<void> | void
  isDeleting?: boolean
}

const roleLabel: Record<UserProfile["role"], string> = {
  0: "Driver",
  1: "Staff",
  2: "Administrator",
}

const schema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Enter a valid email"),
  phone: z.string().min(1, "Phone is required"),
  role: z.string().min(1, "Role is required"),
})

type FormValues = z.infer<typeof schema>

export default function UserDetailModal({
  isOpen,
  onClose,
  user,
  isLoading,
  onSubmit,
  isSubmitting,
  onDelete,
  isDeleting,
}: UserDetailModalProps) {
  const [isEditing, setIsEditing] = useState(false)

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      role: "0",
    },
  })

  const roleOptions = useMemo(
    () => [
      { value: "Driver", label: "Driver" },
      { value: "Staff", label: "Staff" },
    ],
    [],
  )

  useEffect(() => {
    if (user && isOpen) {
      form.reset({
        name: user.name,
        email: user.email,
        phone: user.phone,
        role:
          roleLabel[user.role] !== undefined && roleLabel[user.role] !== "Administrator"
            ? roleLabel[user.role]
            : "Driver",
      })
      setIsEditing(false)
    }
  }, [user, form, isOpen])

  const handleClose = () => {
    setIsEditing(false)
    onClose()
  }

  const handleSubmit = async (values: FormValues) => {
    const payload: UpdateUserPayload = {
      name: values.name.trim(),
      email: values.email.trim(),
      phone: values.phone.trim(),
      role: values.role,
    }
    await onSubmit(payload)
    setIsEditing(false)
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
      <div className="w-full max-w-md rounded-lg border border-border bg-card shadow-xl">
        <div className="flex items-center justify-between border-b border-border px-6 py-4">
          <h2 className="text-lg font-semibold text-foreground">User detail</h2>
          <div className="flex items-center gap-2">
            {!isLoading && user && (
              <button
                type="button"
                onClick={() => setIsEditing((prev) => !prev)}
                className="inline-flex items-center gap-1 rounded-md border border-border px-2.5 py-1 text-xs font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
              >
                {isEditing ? (
                  <>
                    <X className="h-3.5 w-3.5" />
                    Cancel
                  </>
                ) : (
                  <>
                    <PencilLine className="h-3.5 w-3.5" />
                    Edit
                  </>
                )}
              </button>
            )}
            <button
              type="button"
              onClick={handleClose}
              className="rounded-md p-1 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
              aria-label="Close"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="px-6 py-5">
          {isLoading ? (
            <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" />
              Loading user information...
            </div>
          ) : user ? (
            isEditing ? (
              <Form {...form}>
                <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Name</FormLabel>
                        <FormControl>
                          <Input placeholder="User name" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email</FormLabel>
                        <FormControl>
                          <Input type="email" placeholder="user@example.com" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="phone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Phone</FormLabel>
                        <FormControl>
                          <Input placeholder="Phone number" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="role"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Role</FormLabel>
                        <Select value={field.value} onValueChange={field.onChange}>
                          <FormControl>
                            <SelectTrigger className="w-full">
                              <SelectValue placeholder="Select role" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {roleOptions.map((role) => (
                              <SelectItem key={role.value} value={role.value}>
                                {role.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="flex items-center justify-end gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setIsEditing(false)}
                      className="rounded-md border border-border px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="inline-flex items-center gap-2 rounded-md bg-primary px-3 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-70"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Saving...
                        </>
                      ) : (
                        <>
                          <Save className="h-4 w-4" />
                          Save changes
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </Form>
            ) : (
              <div className="space-y-4">
                <DetailRow label="Name" value={user.name} />
                <DetailRow label="Email" value={user.email} />
                <DetailRow label="Phone" value={user.phone} />
                <DetailRow label="Role" value={roleLabel[user.role]} />
                {onDelete && (
                  <div className="flex justify-end pt-2">
                    <button
                      type="button"
                      onClick={() => onDelete?.()}
                      disabled={isDeleting}
                      className="inline-flex items-center gap-2 rounded-md border border-destructive bg-destructive/10 px-3 py-2 text-sm font-medium text-destructive transition-colors hover:bg-destructive/20 disabled:opacity-60"
                    >
                      {isDeleting ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Deleting...
                        </>
                      ) : (
                        <>Delete user</>
                      )}
                    </button>
                  </div>
                )}
              </div>
            )
          ) : (
            <div className="text-sm text-destructive">We couldn’t find details for this user.</div>
          )}
        </div>
      </div>
    </div>
  )
}

interface DetailRowProps {
  label: string
  value?: string
}

function DetailRow({ label, value }: DetailRowProps) {
  return (
    <div className="space-y-1">
      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className="text-sm text-foreground border border-border bg-background/60 px-3 py-2 rounded-md">
        {value ?? "-"}
      </p>
    </div>
  )
}

