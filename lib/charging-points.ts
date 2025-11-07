const BASE_URL = process.env.NEXT_PUBLIC_CHARGING_POINT_API_BASE_URL

if (!BASE_URL) {
  console.warn('NEXT_PUBLIC_CHARGING_POINT_API_BASE_URL is not configured')
}

export type ChargingPoint = {
  id: string
  stationId: string
  name: string
  type: string
  status: string
  create_at: string
  update_at: string
}

async function request<T>(input: RequestInfo, init?: RequestInit): Promise<T> {
  const response = await fetch(input, init)

  if (!response.ok) {
    let message = 'Unable to load charging point data. Please try again.'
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

export async function fetchChargingPoints(token: string): Promise<ChargingPoint[]> {
  if (!BASE_URL) {
    throw new Error('NEXT_PUBLIC_CHARGING_POINT_API_BASE_URL is not configured')
  }

  const response = await request<{ data?: ChargingPoint[] } | ChargingPoint[]>(`${BASE_URL}/api/ChargingPoint`, {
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
