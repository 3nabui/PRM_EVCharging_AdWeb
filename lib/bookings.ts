const BASE_URL = process.env.NEXT_PUBLIC_BOOKING_API_BASE_URL

if (!BASE_URL) {
  console.warn('NEXT_PUBLIC_BOOKING_API_BASE_URL is not configured')
}

export type BookingListResponse<T = unknown> = {
  data?: T
  items?: T[]
  pagination?: {
    currentPage: number
    itemsPerPage: number
    totalItems: number
    totalPages: number
  }
} | T[]

async function request<T>(input: RequestInfo, init?: RequestInit): Promise<T> {
  const response = await fetch(input, init)

  if (!response.ok) {
    let message = 'Unable to load booking data. Please try again.'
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

export async function fetchBookings(token: string): Promise<BookingListResponse> {
  if (!BASE_URL) {
    throw new Error('NEXT_PUBLIC_BOOKING_API_BASE_URL is not configured')
  }

  const response = await request<Booking[] | { data?: Booking[] }>(`${BASE_URL}/api/Bookings`, {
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
