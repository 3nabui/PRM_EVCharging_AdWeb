const BASE_URL = process.env.NEXT_PUBLIC_VEHICLE_API_BASE_URL

if (!BASE_URL) {
  console.warn('NEXT_PUBLIC_VEHICLE_API_BASE_URL is not configured')
}

export type VehicleListResponse<T = unknown> = {
  vehicles: T[]
  pagination?: {
    currentPage: number
    itemsPerPage: number
    totalItems: number
    totalPages: number
  }
}

async function request<T>(input: RequestInfo, init?: RequestInit): Promise<T> {
  const response = await fetch(input, init)

  if (!response.ok) {
    let message = 'Unable to load vehicle data. Please try again.'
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

export async function fetchVehicles(token: string, options?: { page?: number; limit?: number }): Promise<VehicleListResponse> {
  if (!BASE_URL) {
    throw new Error('NEXT_PUBLIC_VEHICLE_API_BASE_URL is not configured')
  }

  const page = options?.page ?? 1
  const limit = options?.limit ?? 10

  const url = new URL(`${BASE_URL}/api/Vehicles`)
  url.searchParams.set('page', String(page))
  url.searchParams.set('limit', String(limit))

  return request<VehicleListResponse>(url.toString(), {
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    cache: 'no-store',
  })
}
