import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { api } from '../api'

const copy = {
  wait: ['Connecting...', 'Linking your account to the extension.'],
  done: ['Extension connected', 'Head back to the job page. This tab closes in a moment.'],
  login: ['Log in first', 'Log in to Tailorsume, then press Connect in the extension again.'],
  missing: ['Extension not found', 'Make sure the Tailorsume extension is installed and enabled, then press Connect again.'],
  error: ['Something went wrong', 'Could not connect. Try again from the extension.'],
}

function ExtensionConnect() {
  const { user } = useAuth()
  const [phase, setPhase] = useState('wait')

  useEffect(() => {
    if (!user) {
      const t = setTimeout(() => setPhase('login'), 1200)
      return () => clearTimeout(t)
    }

    let cancelled = false
    let timer

    const onReply = e => {
      const ok =
        e.source === window &&
        e.origin === window.location.origin &&
        e.data?.source === 'tailorsume-extension' &&
        e.data.type === 'connected'
      if (ok) {
        clearTimeout(timer)
        setPhase('done')
      }
    }
    window.addEventListener('message', onReply)

    api('/auth/extension-token', { method: 'POST' })
      .then(({ token }) => {
        if (cancelled) return
        window.postMessage({ source: 'tailorsume', type: 'extension-token', token }, window.location.origin)
        timer = setTimeout(() => setPhase('missing'), 2500)
      })
      .catch(() => !cancelled && setPhase('error'))

    return () => {
      cancelled = true
      clearTimeout(timer)
      window.removeEventListener('message', onReply)
    }
  }, [user])

  const [title, text] = copy[phase]

  return (
    <div className="max-w-md mx-auto mt-16 bg-card border border-border p-8 text-center">
      {phase === 'wait' && (
        <div className="inline-block w-5 h-5 border-2 border-border border-t-accent rounded-full animate-spin mb-3" />
      )}
      <h1 className="font-serif text-xl text-ink mb-2">{title}</h1>
      <p className="text-sm text-warmgray mb-4">{text}</p>
      {phase === 'login' && (
        <Link
          to="/login"
          className="inline-block text-sm px-4 py-2 border border-accent text-accent hover:bg-accent hover:text-paper transition-colors"
        >
          Log in
        </Link>
      )}
    </div>
  )
}

export default ExtensionConnect