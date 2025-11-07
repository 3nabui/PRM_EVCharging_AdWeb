const BASE_URL = process.env.NEXT_PUBLIC_USER_API_BASE_URL

if (!BASE_URL) {
  console.warn('NEXT_PUBLIC_USER_API_BASE_URL is not defined')
}

export type LoginPayload = {
  email: string
  password: string
}

export type LoginResponse = {
  token: string
  refreshToken: string
  user: {
    id: string
    name: string
    email: string
    role: number
  }
}

export const AUTH_STORAGE_KEY = 'evcharge.auth'

async function request<T>(input: RequestInfo, init?: RequestInit): Promise<T> {
  const res = await fetch(input, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
  })

  if (!res.ok) {
    let message = 'Request failed. Please try again.'

    try {
      const errorData = (await res.json()) as { message?: string; error?: string }
      message = errorData.message ?? errorData.error ?? message
    } catch (error) {
      // ignore json parse error
    }

    throw new Error(message)
  }

  if (res.status === 204) {
    return undefined as T
  }

  const text = await res.text()

  if (!text) {
    return undefined as T
  }

  return JSON.parse(text) as T
}

export async function login(payload: LoginPayload): Promise<LoginResponse> {
  if (!BASE_URL) {
    throw new Error('NEXT_PUBLIC_USER_API_BASE_URL is not configured')
  }

  const url = `${BASE_URL}/api/Auth/login`

  return request<LoginResponse>(url, {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export type LogoutPayload = {
  token: string
  email: string
  refreshToken?: string
}

export async function logout({ token, email, refreshToken }: LogoutPayload): Promise<void> {
  if (!BASE_URL) {
    throw new Error('NEXT_PUBLIC_USER_API_BASE_URL is not configured')
  }

  const url = `${BASE_URL}/api/Auth/logout`

  await request<void>(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      email,
      refreshToken,
    }),
  })
}

export type StoredAuth = LoginResponse

export function saveAuth(auth: StoredAuth): void {
  if (typeof window === 'undefined') return

  localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(auth))
}

export function loadAuth(): StoredAuth | null {
  if (typeof window === 'undefined') return null

  const raw = localStorage.getItem(AUTH_STORAGE_KEY)

  if (!raw) return null

  try {
    return JSON.parse(raw) as StoredAuth
  } catch (error) {
    console.error('Failed to parse auth data', error)
    return null
  }
}

export function clearAuth(): void {
  if (typeof window === 'undefined') return

  localStorage.removeItem(AUTH_STORAGE_KEY)
}

