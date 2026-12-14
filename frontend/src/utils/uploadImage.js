import axios from 'axios'
import Cookies from 'js-cookie'

const rawApiBaseUrl = import.meta.env.VITE_API_BASE_URL || '/api'
const apiBaseUrl = rawApiBaseUrl.replace(/\/+$/, '')

/**
 * Resolve a server-relative asset URL (e.g. /uploads/avatars/xxx.jpg)
 * against the configured backend origin when VITE_API_BASE_URL is absolute.
 */
export function resolveAssetUrl(url) {
  if (!url || typeof url !== 'string') return ''
  if (/^(https?:|data:|blob:)/i.test(url)) return url

  if (/^https?:\/\//i.test(apiBaseUrl)) {
    try {
      const origin = new URL(apiBaseUrl).origin
      return `${origin}${url.startsWith('/') ? url : `/${url}`}`
    } catch {
      return url
    }
  }

  return url.startsWith('/') ? url : `/${url}`
}

/**
 * Check if a token looks like a real 3-part JWT (not a mock token).
 */
export function isRealJwt(token) {
  return typeof token === 'string' && token.split('.').length === 3
}

/**
 * Upload a compressed base64 data URL image to the real Express backend
 * (POST /api/uploads/image) and return its persisted `/uploads/...` URL.
 */
export async function uploadImageToServer(dataUrl, folder = 'general') {
  if (!dataUrl || typeof dataUrl !== 'string') {
    throw new Error('Invalid image data')
  }

  // Already a persisted URL, no need to re-upload
  if (!dataUrl.startsWith('data:image/')) {
    return { url: dataUrl, uploaded: true }
  }

  const token = Cookies.get('accessToken')
  const headers = {
    Accept: 'application/json',
    'Content-Type': 'application/json'
  }
  if (isRealJwt(token)) {
    headers.Authorization = `Bearer ${token}`
  }

  const response = await axios.post(
    `${apiBaseUrl}/uploads/image`,
    { image: dataUrl, folder },
    {
      withCredentials: true,
      headers
    }
  )

  const serverUrl = response.data?.data?.url
  if (!serverUrl) {
    throw new Error(response.data?.message || 'Backend did not return an image URL')
  }

  return {
    url: resolveAssetUrl(serverUrl),
    uploaded: true,
    meta: response.data?.data
  }
}

/**
 * Persist profile changes to the real backend (PUT /api/users/profile)
 * whenever a real JWT access token is available.
 */
export async function syncProfileToBackend(fields) {
  const token = Cookies.get('accessToken')
  if (!isRealJwt(token)) {
    return { synced: false, reason: 'no-jwt' }
  }

  const payload = {}
  if (fields.name !== undefined) payload.name = fields.name
  if (fields.phone !== undefined) payload.phone = fields.phone
  if (fields.avatar !== undefined) payload.avatar = fields.avatar
  if (fields.specialistRole !== undefined) payload.specialistRole = fields.specialistRole

  const response = await axios.put(
    `${apiBaseUrl}/users/profile`,
    payload,
    {
      withCredentials: true,
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      }
    }
  )

  return {
    synced: true,
    user: response.data?.data || null
  }
}
