import { apiDelete, apiGet, apiPatch, apiPost } from './client'

export function listResource(resource, query = {}) {
  const search = new URLSearchParams({ page: '1', limit: '100' })
  Object.entries(query).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') search.set(key, value)
  })
  const suffix = search.size ? `?${search}` : ''
  return apiGet(`/admin/${resource}${suffix}`)
}

export function createResource(resource, values) {
  return apiPost(`/admin/${resource}`, values)
}

export function updateResource(resource, id, values) {
  return apiPatch(`/admin/${resource}/${encodeURIComponent(id)}`, values)
}

export function deleteResource(resource, id) {
  return apiDelete(`/admin/${resource}/${encodeURIComponent(id)}`)
}

export function getDashboard() {
  return apiGet('/admin/dashboard')
}

export function publishResource(resource, id) {
  return apiPost(`/admin/${resource}/${encodeURIComponent(id)}/publish`, {})
}

export function notifyInquiriesChanged() {
  window.dispatchEvent(new Event('admin:inquiries-updated'))
}
