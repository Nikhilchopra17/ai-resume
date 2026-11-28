import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

 const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      await register(name, email, password)
      navigate('/dashboard', { replace: true })
    } catch (err) {
      setError(err.message)
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-paper flex flex-col justify-center items-center px-4">
      <div className="w-full max-w-sm">
        <div className="mb-6 text-center">
          <Link to="/" className="inline-flex items-center gap-2 mb-3">
            <span className="w-2.5 h-2.5 rounded-full bg-accent animate-pulse" />
            <span className="font-serif text-2xl font-medium text-ink">AI Resume</span>
          </Link>
          <h1 className="font-serif text-xl text-ink">Create an account</h1>
          <p className="text-xs text-warmgray mt-1">Start tailoring your resumes for free</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-card border border-border p-6 shadow-sm space-y-4">
          <div>
            <label className="text-xs text-warmgray block mb-1">Full name</label>
            <input
              type="text"
              required
              placeholder="Alex Morgan"
              value={name}
              onChange={e => setName(e.target.value)}
              className="w-full border border-border px-3 py-2 text-sm bg-paper text-ink focus:outline-none focus:border-accent"
            />
          </div>

          <div>
            <label className="text-xs text-warmgray block mb-1">Email address</label>
            <input
              type="email"
              required
              placeholder="alex@example.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
              className="w-full border border-border px-3 py-2 text-sm bg-paper text-ink focus:outline-none focus:border-accent"
            />
          </div>

          <div>
            <label className="text-xs text-warmgray block mb-1">Password</label>
            <input
              type="password"
              required
              minLength={8}
              placeholder="••••••••"
              value={password}
              onChange={e => setPassword(e.target.value)}
              className="w-full border border-border px-3 py-2 text-sm bg-paper text-ink focus:outline-none focus:border-accent"
            />
          </div>
        {error && <p className="text-xs text-red-600">{error}</p>}
          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 border border-accent bg-accent text-paper hover:opacity-90 text-sm font-medium transition-opacity cursor-pointer shadow-xs mt-2 disabled:opacity-60"
          >
            {submitting ? 'Creating account...' : 'Create account →'}
          </button>
        </form>

        <p className="text-center text-xs text-warmgray mt-4">
          Already have an account?{' '}
          <Link to="/login" className="text-accent hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  )
}

export default Register