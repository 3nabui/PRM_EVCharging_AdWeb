"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { Plus, Search, Users } from "lucide-react"

import { useToast } from "@/hooks/use-toast"
import {
  createUser,
  deleteUser,
  fetchUserDetail,
  fetchUsers,
  updateUser,
  type CreateUserPayload,
  type UpdateUserPayload,
  type UserProfile,
} from "@/lib/users"
import UserDetailModal from "@/components/user/user-detail-modal"
import UserCreateModal from "@/components/user/user-create-modal"

interface UserManagementProps {
  token: string
}

const roleLabelMap: Record<UserProfile["role"], string> = {
  0: "Driver",
  1: "Staff",
  2: "Administrator",
}

export default function UserManagement({ token }: UserManagementProps) {
  const { toast } = useToast()
  const [search, setSearch] = useState("")
  const [users, setUsers] = useState<UserProfile[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isDetailOpen, setIsDetailOpen] = useState(false)
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null)
  const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null)
  const [isDetailLoading, setIsDetailLoading] = useState(false)
  const [isUpdating, setIsUpdating] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [isCreating, setIsCreating] = useState(false)
  const usersPromiseRef = useRef<Promise<UserProfile[]> | null>(null)
  const lastTokenRef = useRef<string | null>(null)

  useEffect(() => {
    let cancelled = false

    if (!token) {
      setError("Missing authentication token")
      setIsLoading(false)
      usersPromiseRef.current = null
      lastTokenRef.current = null
      return
    }

    if (lastTokenRef.current !== token) {
      usersPromiseRef.current = null
      lastTokenRef.current = token
    }

    const ensureUsers = () => {
      if (!usersPromiseRef.current) {
        usersPromiseRef.current = fetchUsers(token).catch((error) => {
          usersPromiseRef.current = null
          throw error
        })
      }
      return usersPromiseRef.current
    }

    setIsLoading(true)
    setError(null)

    ensureUsers()
      .then((data) => {
        if (!cancelled) {
          setUsers(data)
        }
      })
      .catch((err) => {
        const message = err instanceof Error ? err.message : "Unable to load users."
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

  const filteredUsers = useMemo(() => {
    const nonAdminUsers = users.filter((user) => user.role !== 2)
    const query = normalize(search)

    if (!query) {
      return nonAdminUsers
    }

    return nonAdminUsers.filter((user) =>
      [user.name, user.email, user.phone, roleLabelMap[user.role]].some((value) =>
        normalize(value).includes(query),
      ),
    )
  }, [users, search])

  const handleOpenDetail = (userId: string) => {
    setSelectedUserId(userId)
    setSelectedUser(null)
    setIsDetailOpen(true)
  }

  useEffect(() => {
    const loadDetail = async () => {
      if (!isDetailOpen || !selectedUserId || !token) {
        return
      }

      try {
        setIsDetailLoading(true)
        const detail = await fetchUserDetail(selectedUserId, token)
        setSelectedUser(detail)
      } catch (err) {
        const message = err instanceof Error ? err.message : "Unable to load user detail."
        toast({
          variant: "destructive",
          title: "Failed to load",
          description: message,
        })
        setSelectedUser(null)
      } finally {
        setIsDetailLoading(false)
      }
    }

    loadDetail()
  }, [isDetailOpen, selectedUserId, token, toast])

  const handleUpdateUser = async (payload: UpdateUserPayload) => {
    if (!token || !selectedUserId) {
      toast({
        variant: "destructive",
        title: "Missing context",
        description: "User information is not available. Please try again.",
      })
      return
    }

    try {
      setIsUpdating(true)
      const updated = await updateUser(selectedUserId, payload, token)
      setUsers((prev) => prev.map((user) => (user.id === updated.id ? updated : user)))
      setSelectedUser(updated)
      toast({
        title: "User updated",
        description: `${updated.name} has been updated successfully.`,
      })
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unable to update user."
      toast({
        variant: "destructive",
        title: "Update failed",
        description: message,
      })
    } finally {
      setIsUpdating(false)
    }
  }

  const handleCreateUser = async (values: {
    name: string
    email: string
    phone: string
    password: string
    role: string
    isActive: boolean
  }) => {
    if (!token) {
      toast({
        variant: "destructive",
        title: "Missing token",
        description: "Please sign in again before creating a user.",
      })
      return
    }

    try {
      setIsCreating(true)
      const payload: CreateUserPayload = {
        name: values.name.trim(),
        email: values.email.trim(),
        phone: values.phone.trim(),
        password: values.password,
        role: Number(values.role) as CreateUserPayload["role"],
        isActive: values.isActive,
      }

      const created = await createUser(payload, token)
      setUsers((prev) => [created, ...prev])
      toast({
        title: "User created",
        description: `${created.name} has been added successfully.`,
      })
      setIsCreateModalOpen(false)
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unable to create user."
      toast({
        variant: "destructive",
        title: "Create failed",
        description: message,
      })
    } finally {
      setIsCreating(false)
    }
  }

  const handleDeleteUser = async () => {
    if (!token || !selectedUserId || !selectedUser) {
      toast({
        variant: "destructive",
        title: "Missing context",
        description: "User information is not available. Please try again.",
      })
      return
    }

    const confirmed = window.confirm(`Delete user "${selectedUser.name}"? This action cannot be undone.`)
    if (!confirmed) {
      return
    }

    try {
      setIsDeleting(true)
      await deleteUser(selectedUserId, token)
      setUsers((prev) => prev.filter((user) => user.id !== selectedUserId))
      toast({
        title: "User deleted",
        description: `${selectedUser.name} has been removed.`,
      })
      setIsDetailOpen(false)
      setSelectedUser(null)
      setSelectedUserId(null)
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unable to delete user."
      toast({
        variant: "destructive",
        title: "Delete failed",
        description: message,
      })
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-primary/10 p-3">
            <Users className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-foreground mb-1">User Management</h1>
            <p className="text-muted-foreground">View and search all users registered in the system.</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setIsCreateModalOpen(true)}
          className="inline-flex items-center gap-2 rounded-md bg-primary px-3 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
        >
          <Plus className="h-4 w-4" />
          Create user
        </button>
      </div>

      <div className="bg-card rounded-lg border border-border p-4">
        <div className="relative">
          <Search className="absolute left-3 top-3 w-5 h-5 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search by name, email, phone, or role..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
      </div>

      <div className="bg-card rounded-lg border border-border overflow-hidden">
        <div className="overflow-x-auto">
          {isLoading ? (
            <div className="px-6 py-8 text-sm text-muted-foreground">Loading users...</div>
          ) : error ? (
            <div className="px-6 py-8 text-sm text-destructive">{error}</div>
          ) : filteredUsers.length === 0 ? (
            <div className="px-6 py-8 text-sm text-muted-foreground">No users found for the current filters.</div>
          ) : (
            <table className="w-full">
              <thead className="bg-secondary border-b border-border">
                <tr>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Name</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Email</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Phone</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Role</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((user) => (
                  <tr
                    key={user.id}
                    className="border-b border-border hover:bg-secondary/50 transition-colors cursor-pointer"
                    onClick={() => handleOpenDetail(user.id)}
                  >
                    <td className="px-6 py-4 text-sm font-medium text-foreground">{user.name}</td>
                    <td className="px-6 py-4 text-sm text-muted-foreground">{user.email}</td>
                    <td className="px-6 py-4 text-sm text-muted-foreground">{user.phone}</td>
                    <td className="px-6 py-4 text-sm">
                      <span className="inline-flex px-2.5 py-1 rounded-full text-xs font-medium bg-secondary text-secondary-foreground capitalize">
                        {roleLabelMap[user.role]}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <UserDetailModal
        isOpen={isDetailOpen}
        onClose={() => setIsDetailOpen(false)}
        user={selectedUser}
        isLoading={isDetailLoading}
        onSubmit={handleUpdateUser}
        isSubmitting={isUpdating}
        onDelete={handleDeleteUser}
        isDeleting={isDeleting}
      />

      <UserCreateModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSubmit={handleCreateUser}
        isSubmitting={isCreating}
      />
    </div>
  )
}

