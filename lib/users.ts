const BASE_URL = process.env.NEXT_PUBLIC_USER_API_BASE_URL

if (!BASE_URL) {
  console.warn('NEXT_PUBLIC_USER_API_BASE_URL is not defined for user service')
}

export type UserRole = 0 | 1 | 2

export type UserProfile = {
  id: string
  name: string
  email: string
  phone: string
  role: UserRole
}

export type UpdateUserPayload = {
  name: string
  email: string
  phone: string
  role: string
}

export type CreateUserPayload = {
  name: string
  email: string
  phone: string
  password: string
  role: UserRole
  isActive?: boolean
  refreshToken?: string
  refreshTokenExpiry?: string
}

async function request<T>(input: RequestInfo, init?: RequestInit): Promise<T> {
  const response = await fetch(input, init)

  if (!response.ok) {
    let message = 'Unable to load user data. Please try again.'
    try {
      const errorData = await response.json()
      message = errorData?.message ?? errorData?.error ?? message
    } catch (error) {
      const text = await response.text()
      if (text) {
        message = text
      }
    }
    throw new Error(message)
  }

  if (response.status === 204) {
    return undefined as T
  }

  const text = await response.text()

  if (!text) {
    return undefined as T
  }

  try {
    return JSON.parse(text) as T
  } catch (error) {
    return text as unknown as T
  }
}

export async function fetchUsers(token: string): Promise<UserProfile[]> {
  if (!BASE_URL) {
    throw new Error('NEXT_PUBLIC_USER_API_BASE_URL is not configured')
  }

  const response = await request<UserProfile[] | { data?: UserProfile[] }>(`${BASE_URL}/api/User`, {
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    cache: 'no-store',
  })

  if (Array.isArray(response)) {
    return response
  }

  if (response && Array.isArray(response.data)) {
    return response.data
  }

  return []
}

export async function fetchUserDetail(id: string, token: string): Promise<UserProfile> {
  if (!BASE_URL) {
    throw new Error('NEXT_PUBLIC_USER_API_BASE_URL is not configured')
  }

  return request<UserProfile>(`${BASE_URL}/api/User/${id}`, {
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    cache: 'no-store',
  })
}

export async function updateUser(id: string, payload: UpdateUserPayload, token: string): Promise<UserProfile> {
  if (!BASE_URL) {
    throw new Error('NEXT_PUBLIC_USER_API_BASE_URL is not configured')
  }

  return request<UserProfile>(`${BASE_URL}/api/User/${id}`, {
    method: 'PUT',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  })
}

export async function deleteUser(id: string, token: string): Promise<void> {
  if (!BASE_URL) {
    throw new Error('NEXT_PUBLIC_USER_API_BASE_URL is not configured')
  }

  await request<void>(`${BASE_URL}/api/User/${id}`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  })
}

export async function createUser(payload: CreateUserPayload, token: string): Promise<UserProfile> {
  if (!BASE_URL) {
    throw new Error('NEXT_PUBLIC_USER_API_BASE_URL is not configured')
  }

  return request<UserProfile>(`${BASE_URL}/api/User`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  })
}

