const BASE_URL = process.env.NEXT_PUBLIC_STATION_API_BASE_URL

if (!BASE_URL) {
  console.warn('NEXT_PUBLIC_STATION_API_BASE_URL is not configured')
}

export type StationStatus = 'online' | 'offline'

export type Station = {
  id: string
  name: string
  address: string
  latitude: number
  longitude: number
  powerCapacity: number
  pricePerKwh: number
  status: StationStatus
  createdAt: string
}

type StationResponse = Station[]

export type CreateStationPayload = {
  name: string
  address: string
  latitude: number
  longitude: number
  powerCapacity: number
  pricePerKwh: number
  status: StationStatus
}

export type UpdateStationPayload = Partial<CreateStationPayload>

async function request<T>(input: RequestInfo, init?: RequestInit): Promise<T> {
  const response = await fetch(input, init)

  if (!response.ok) {
    let message = 'Unable to load data. Please try again.'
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

  return (await response.json()) as T
}

export async function fetchStations(token: string): Promise<StationResponse> {
  if (!BASE_URL) {
    throw new Error('NEXT_PUBLIC_STATION_API_BASE_URL is not configured')
  }

  const response = await request<StationResponse | { data?: StationResponse }>(`${BASE_URL}/api/Stations`, {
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

export async function createStation(payload: CreateStationPayload, token: string): Promise<Station> {
  if (!BASE_URL) {
    throw new Error('NEXT_PUBLIC_STATION_API_BASE_URL is not configured')
  }

  return request<Station>(`${BASE_URL}/api/Stations`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  })
}

export async function fetchStationDetail(id: string, token: string): Promise<Station> {
  if (!BASE_URL) {
    throw new Error('NEXT_PUBLIC_STATION_API_BASE_URL is not configured')
  }

  return request<Station>(`${BASE_URL}/api/Stations/${id}`, {
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    cache: 'no-store',
  })
}

export async function updateStation(id: string, payload: UpdateStationPayload, token: string): Promise<Station> {
  if (!BASE_URL) {
    throw new Error('NEXT_PUBLIC_STATION_API_BASE_URL is not configured')
  }

  return request<Station>(`${BASE_URL}/api/Stations/${id}`, {
    method: 'PUT',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  })
}

export async function deleteStation(id: string, token: string): Promise<void> {
  if (!BASE_URL) {
    throw new Error('NEXT_PUBLIC_STATION_API_BASE_URL is not configured')
  }

  await request<void>(`${BASE_URL}/api/Stations/${id}`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  })
}

