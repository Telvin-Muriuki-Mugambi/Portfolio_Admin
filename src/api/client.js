// Accepts the backend origin with or without a trailing /api.
const API_ORIGIN = (import.meta.env.VITE_API_BASE_URL || '').trim().replace(/\/+$/, '').replace(/\/api$/, '')
const API_BASE_URL = `${API_ORIGIN}/api`
const TOKEN_KEY = 'portfolio-admin-access-token'

export class ApiError extends Error {
  constructor(message, status, details) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.details = details
  }
}

export function getAccessToken() {
  return window.localStorage.getItem(TOKEN_KEY)
}

export function setAccessToken(token) {
  window.localStorage.setItem(TOKEN_KEY, token)
}

export function clearAccessToken() {
  window.localStorage.removeItem(TOKEN_KEY)
}

export async function apiRequest(path, { method = 'GET', body, authenticated = true } = {}) {
  const headers = new Headers()
  if (body !== undefined) headers.set('Content-Type', 'application/json')
  if (authenticated) {
    const token = getAccessToken()
    if (token) headers.set('Authorization', `Bearer ${token}`)
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  })

  if (response.status === 401 && authenticated) {
    window.dispatchEvent(new Event('admin:unauthorized'))
  }

  const payload = response.status === 204
    ? null
    : response.headers.get('content-type')?.includes('application/json')
      ? await response.json()
      : null

  if (!response.ok) {
    throw new ApiError(
      payload?.error?.message || payload?.message || `Request failed (${response.status}).`,
      response.status,
      payload?.error?.details || payload?.details,
    )
  }

  return payload
}

export function apiGet(path) {
  return apiRequest(path)
}

export function apiPost(path, body) {
  return apiRequest(path, { method: 'POST', body })
}

export function apiPatch(path, body) {
  return apiRequest(path, { method: 'PATCH', body })
}

export function apiDelete(path) {
  return apiRequest(path, { method: 'DELETE' })
}
