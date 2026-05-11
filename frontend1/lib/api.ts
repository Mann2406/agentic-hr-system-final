const API_BASE = 'http://localhost:8000'

interface ApiErrorResponse {
  detail?: string | { msg?: string }
  error?: string
  message?: string
}

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public detail?: unknown
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

export async function apiFetch<T = unknown>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = typeof window !== 'undefined' ? localStorage.getItem('access_token') : null

  // AFTER
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  }

  if (token) {
    headers['Authorization'] = `Bearer ${token}`
  }

  // Merge any extra headers passed in options
  if (options.headers) {
    const incoming = options.headers as Record<string, string>
    Object.assign(headers, incoming)
  }

  const url = `${API_BASE}${path}`

  try {
    const response = await fetch(url, {
      ...options,
      headers,
    })

    // Handle 401 - redirect to login
    if (response.status === 401) {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('access_token')
        localStorage.removeItem('refresh_token')
        localStorage.removeItem('role')
        window.location.href = '/login'
      }
      throw new ApiError(401, 'Unauthorized - redirecting to login')
    }

    const data = await response.json() as ApiErrorResponse & T

    if (!response.ok) {
      const errorMessage =
        typeof data.detail === 'string'
          ? data.detail
          : typeof data.detail === 'object' && data.detail && 'msg' in data.detail
            ? (data.detail as { msg: string }).msg
            : data.error || data.message || 'An error occurred'

      throw new ApiError(response.status, errorMessage, data.detail)
    }

    return data as T
  } catch (error) {
    if (error instanceof ApiError) {
      throw error
    }
    throw new ApiError(0, error instanceof Error ? error.message : 'Network error')
  }
}
