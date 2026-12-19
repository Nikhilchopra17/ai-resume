const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
const GEMINI_KEY_STORAGE = 'ai_resume_gemini_key'

export function getToken() {
  return localStorage.getItem('ai_resume_token')
}

export function setToken(token) {
  if (token) localStorage.setItem('ai_resume_token', token)
  else localStorage.removeItem('ai_resume_token')
}

export function getCustomApiKey() {
  return (localStorage.getItem(GEMINI_KEY_STORAGE) || '').trim()
}

export function setCustomApiKey(apiKey) {
  const cleaned = typeof apiKey === 'string' ? apiKey.trim() : ''
  if (cleaned) localStorage.setItem(GEMINI_KEY_STORAGE, cleaned)
  else localStorage.removeItem(GEMINI_KEY_STORAGE)
}

export function clearCustomApiKey() {
  localStorage.removeItem(GEMINI_KEY_STORAGE)
}

export async function api(path, { method = 'GET', body } = {}) {
  const token = getToken()
  const isForm = body instanceof FormData
  const needsAiKey = path.startsWith('/ai') || path.startsWith('/resumes/import')
  const customApiKey = needsAiKey ? getCustomApiKey() : ''

  const res = await fetch(BASE_URL + path, {
    method,
    headers: {
      ...(body && !isForm && { 'Content-Type': 'application/json' }),
      ...(token && { Authorization: `Bearer ${token}` }),
      ...(customApiKey && { 'x-gemini-api-key': customApiKey }),
    },
    body: isForm ? body : body && JSON.stringify(body),
  })

  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.message || 'Request failed')
  return data
}