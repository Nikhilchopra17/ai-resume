const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

export function getToken() {
  return localStorage.getItem('ai_resume_token')
}

export function setToken(token) {
  if (token) localStorage.setItem('ai_resume_token', token)
  else localStorage.removeItem('ai_resume_token')
}

export async function api(path, { method = 'GET', body } = {}) {
  const token = getToken()
  const res = await fetch(BASE_URL + path, {
    method,
    headers: {
      ...(body && { 'Content-Type': 'application/json' }),
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: body && JSON.stringify(body),
  })

  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.message || 'Request failed')
  return data
}