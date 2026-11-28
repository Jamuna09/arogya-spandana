// Frontend API client. In dev, Vite proxies /api to VITE_API_URL (default http://localhost:8000).
const BASE_URL = import.meta.env.DEV ? '' : (import.meta.env.VITE_API_URL || '')

async function parseApiResponse(res) {
  const data = await res.json().catch(() => null)
  if (!res.ok) {
    const err = new Error(data?.detail || `API error ${res.status}`)
    err.status = res.status
    err.detail = data?.detail
    throw err
  }
  return data
}

export async function apiGet(path, { signal } = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { Accept: 'application/json' },
    signal,
  })
  return parseApiResponse(res)
}

export async function apiPost(path, body, { signal } = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
    signal,
  })
  return parseApiResponse(res)
}

export function checkApiHealth(options) {
  return apiGet('/api/health', options)
}

export function fetchPlatformMeta(options) {
  return apiGet('/api/meta', options)
}

export function upsertQrProfileApi(payload) {
  return apiPost('/api/qr-profiles', payload)
}

export function fetchQrProfileByPatientApi(publicPatientId) {
  return apiGet(`/api/qr-profiles/by-patient/${encodeURIComponent(publicPatientId)}`)
}

export function scanQrProfileApi(qrId, actorRole = 'responder') {
  return apiGet(`/api/qr-profiles/scan/${encodeURIComponent(qrId)}?actor_role=${encodeURIComponent(actorRole)}`)
}

export function regenerateQrIdApi(qrId) {
  return apiPost(`/api/qr-profiles/${encodeURIComponent(qrId)}/regenerate`, {})
}

export function setQrStatusApi(qrId, isActive) {
  return apiPost(`/api/qr-profiles/${encodeURIComponent(qrId)}/status`, { is_active: isActive })
}

export function fetchQrAuditLogsApi(qrId) {
  return apiGet(`/api/qr-profiles/${encodeURIComponent(qrId)}/audit-logs`)
}

export function createUnknownPatientApi(payload) {
  return apiPost('/api/unknown-patients', payload)
}

export function listUnknownPatientsApi() {
  return apiGet('/api/unknown-patients')
}
