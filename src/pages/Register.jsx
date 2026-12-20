import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function Register() {
  const { register, verifyEmail, resendOtp } = useAuth()
  const navigate = useNavigate()

  const [step, setStep] = useState('form') // 'form' | 'verify'
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [otp, setOtp] = useState('')
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [resending, setResending] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setInfo('')
    setSubmitting(true)
    try {
      const data = await register(name, email, password)
      if (data?.needsVerification) {
        setEmail(data.email || email)
        setStep('verify')
        setInfo('We sent a 6-digit code to your email. It expires in 10 minutes.')
      } else {
        navigate('/dashboard', { replace: true })
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  const handleVerify = async (e) => {
    e.preventDefault()
    setError('')
    setInfo('')
    setSubmitting(true)
    try {
      await verifyEmail(email, otp)
      navigate('/dashboard', { replace: true })
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  const handleResend = async () => {
    setError('')
    setInfo('')
    setResending(true)
    try {
      const data = await resendOtp(email)
      setInfo(data?.message || 'A new verification code has been sent.')
    } catch (err) {
      setError(err.message)
    } finally {
      setResending(false)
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
          <h1 className="font-serif text-xl text-ink">
            {step === 'form' ? 'Create an account' : 'Verify your email'}
          </h1>
          <p className="text-xs text-warmgray mt-1">
            {step === 'form'
              ? 'Start tailoring your resumes for free'
              : `Enter the 6-digit code sent to ${email}`}
          </p>
        </div>

        {step === 'form' ? (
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
        ) : (
          <form onSubmit={handleVerify} className="bg-card border border-border p-6 shadow-sm space-y-4">
            <div>
              <label className="text-xs text-warmgray block mb-1">Verification code</label>
              <input
                type="text"
                inputMode="numeric"
                required
                maxLength={6}
                placeholder="123456"
                value={otp}
                onChange={e => setOtp(e.target.value.replace(/\D/g, ''))}
                className="w-full border border-border px-3 py-2 text-center tracking-[0.4em] text-lg bg-paper text-ink focus:outline-none focus:border-accent"
              />
            </div>

            {info && <p className="text-xs text-warmgray">{info}</p>}
            {error && <p className="text-xs text-red-600">{error}</p>}

            <button
              type="submit"
              disabled={submitting || otp.length !== 6}
              className="w-full py-2.5 border border-accent bg-accent text-paper hover:opacity-90 text-sm font-medium transition-opacity cursor-pointer shadow-xs mt-2 disabled:opacity-60"
            >
              {submitting ? 'Verifying...' : 'Verify & continue →'}
            </button>

            <div className="flex items-center justify-between text-xs pt-1">
              <button
                type="button"
                onClick={handleResend}
                disabled={resending}
                className="text-accent hover:underline cursor-pointer disabled:opacity-60"
              >
                {resending ? 'Sending...' : 'Resend code'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setStep('form')
                  setOtp('')
                  setError('')
                  setInfo('')
                }}
                className="text-warmgray hover:text-ink cursor-pointer"
              >
                Change email
              </button>
            </div>
          </form>
        )}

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