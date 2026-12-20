import { useState, useEffect, useCallback, useRef } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'

const TOUR_STEPS = [
  {
    route: '/dashboard',
    selector: '[data-tour="nav-resume"]',
    title: 'Start with your Resume',
    body: 'Open the Resume tab to set up your base resume. Every tailored version builds from this foundation.',
    placement: 'right',
  },
  {
    route: '/resume',
    selector: '[data-tour="create-base"]',
    title: 'Create or update your resume',
    body: 'Click New version to start a resume, or select your Base resume card to edit your core details.',
    placement: 'bottom',
  },
  {
    route: '/extension',
    selector: '[data-tour="download-extension"]',
    title: 'Download the extension',
    body: 'Grab the zip package, load it in Chrome, Edge, or Brave, and scan job descriptions directly on job boards.',
    placement: 'bottom',
  },
  {
    route: '/extension',
    selector: '[data-tour="connect-extension"]',
    title: 'Connect your account',
    body: 'Link the installed extension so saved roles sync straight into your tracker without manual copy-pasting.',
    placement: 'bottom',
  },
  {
    route: '/applications',
    selector: '[data-tour="nav-applications"]',
    title: 'Track applications',
    body: 'Review saved jobs, fix missing company or role details inline, and move each opportunity through your pipeline.',
    placement: 'right',
  },
  {
    route: '/dashboard',
    selector: null,
    title: 'Tailor and prep for interviews',
    body: 'Open any tracked application to tailor your resume against the job description and prepare for interviews.',
    placement: 'center',
  },
]

function BotAvatar() {
  return (
    <div className="w-11 h-11 shrink-0 rounded-full bg-paper border border-border flex items-center justify-center shadow-sm">
      <svg viewBox="0 0 36 36" className="w-7 h-7" fill="none" aria-hidden="true">
        <line x1="18" y1="4" x2="18" y2="9" stroke="currentColor" strokeWidth="2" className="text-accent" strokeLinecap="round" />
        <circle cx="18" cy="3.5" r="2" className="fill-accent" />
        <rect x="6" y="9" width="24" height="19" rx="7" className="fill-card stroke-ink" strokeWidth="1.8" />
        <circle cx="13.5" cy="18" r="2.2" className="fill-accent" />
        <circle cx="22.5" cy="18" r="2.2" className="fill-accent" />
        <path d="M13 23.5c1.5 1.3 8.5 1.3 10 0" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" className="text-ink" />
      </svg>
    </div>
  )
}

function OnboardingTour({ userId, onClose }) {
  const navigate = useNavigate()
  const location = useLocation()
  const cardRef = useRef(null)

  const [stepIndex, setStepIndex] = useState(0)
  const [rect, setRect] = useState(null)
  const [cardSize, setCardSize] = useState({ width: 360, height: 220 })
  const [entered, setEntered] = useState(false)

  const current = TOUR_STEPS[stepIndex]
  const isFirst = stepIndex === 0
  const isLast = stepIndex === TOUR_STEPS.length - 1

  const finish = useCallback(() => {
    if (userId) {
      localStorage.setItem(`onboarding_done_${userId}`, 'true')
    }
    onClose()
  }, [userId, onClose])

  // Smooth mount fade/pop
  useEffect(() => {
    const raf = requestAnimationFrame(() => setEntered(true))
    return () => cancelAnimationFrame(raf)
  }, [])

  // Navigate if needed
  useEffect(() => {
    if (current.route && location.pathname !== current.route) {
      navigate(current.route)
    }
  }, [current.route, location.pathname, navigate])

  // Measure target element + card size
  useEffect(() => {
    const measureCard = () => {
      if (!cardRef.current) return
      const r = cardRef.current.getBoundingClientRect()
      setCardSize({ width: r.width || 360, height: r.height || 220 })
    }

    const measureTarget = () => {
      measureCard()
      if (!current.selector) {
        setRect(null)
        return
      }
      const el = document.querySelector(current.selector)
      if (!el) {
        setRect(null)
        return
      }
      const r = el.getBoundingClientRect()
      setRect({
        top: r.top,
        left: r.left,
        width: r.width,
        height: r.height,
        right: r.right,
        bottom: r.bottom,
      })
    }

    const t1 = setTimeout(measureTarget, 80)
    const t2 = setTimeout(measureTarget, 260)
    window.addEventListener('resize', measureTarget)
    window.addEventListener('scroll', measureTarget, true)
    return () => {
      clearTimeout(t1)
      clearTimeout(t2)
      window.removeEventListener('resize', measureTarget)
      window.removeEventListener('scroll', measureTarget, true)
    }
  }, [stepIndex, current.selector, current.route, location.pathname])

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') finish()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [finish])

  const getBubbleStyle = () => {
    const vw = window.innerWidth
    const vh = window.innerHeight
    const pad = 16
    const gap = 14
    const width = Math.min(368, vw - pad * 2)

    if (!rect || current.placement === 'center' || vw < 768) {
      return {
        width,
        left: Math.max(pad, (vw - width) / 2),
        top: Math.max(pad, vh - cardSize.height - 28),
      }
    }

    let left
    let top

    if (current.placement === 'right') {
      left = rect.right + gap
      top = rect.top + rect.height / 2 - cardSize.height / 2
      if (left + width > vw - pad) {
        left = Math.max(pad, rect.left - width - gap)
      }
    } else {
      // bottom
      top = rect.bottom + gap
      left = rect.left + rect.width / 2 - width / 2
      if (top + cardSize.height > vh - pad) {
        top = Math.max(pad, rect.top - cardSize.height - gap)
      }
    }

    left = Math.min(Math.max(pad, left), vw - width - pad)
    top = Math.min(Math.max(pad, top), vh - cardSize.height - pad)

    return { width, left, top }
  }

  const bubbleStyle = getBubbleStyle()

  return (
    <div
      className={`fixed inset-0 z-50 pointer-events-none transition-opacity duration-300 ${
        entered ? 'opacity-100' : 'opacity-0'
      }`}
    >
      {rect ? (
        <div
          className="fixed rounded-xl border-2 border-accent pointer-events-none"
          style={{
            top: rect.top - 5,
            left: rect.left - 5,
            width: rect.width + 10,
            height: rect.height + 10,
            boxShadow: '0 0 0 9999px rgba(0, 0, 0, 0.45)',
            transition: 'top 320ms cubic-bezier(0.22, 1, 0.36, 1), left 320ms cubic-bezier(0.22, 1, 0.36, 1), width 320ms cubic-bezier(0.22, 1, 0.36, 1), height 320ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        />
      ) : (
        <div
          className="fixed inset-0 bg-black/45 pointer-events-auto transition-opacity duration-300"
          onClick={finish}
        />
      )}

      <div
        ref={cardRef}
        role="dialog"
        aria-modal="true"
        className={`fixed rounded-2xl bg-card border border-border p-5 shadow-2xl pointer-events-auto ${
          entered ? 'scale-100' : 'scale-95'
        }`}
        style={{
          ...bubbleStyle,
          transition: 'top 320ms cubic-bezier(0.22, 1, 0.36, 1), left 320ms cubic-bezier(0.22, 1, 0.36, 1), transform 260ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        <div className="flex items-start gap-3.5">
          <BotAvatar />
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between mb-1">
              <span className="text-[11px] font-medium text-accent tracking-wide">
                {stepIndex + 1} / {TOUR_STEPS.length}
              </span>
              <button
                type="button"
                onClick={finish}
                aria-label="Close tour"
                className="w-7 h-7 rounded-full text-warmgray hover:text-ink hover:bg-paper flex items-center justify-center text-sm cursor-pointer transition-colors"
              >
                ✕
              </button>
            </div>
            <h3 className="font-serif text-lg text-ink leading-snug mb-1">
              {current.title}
            </h3>
            <p className="text-xs text-warmgray leading-relaxed">
              {current.body}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between mt-4 pt-3 border-t border-border">
          <button
            type="button"
            onClick={finish}
            className="text-xs text-warmgray hover:text-ink px-2 py-1 rounded-lg hover:bg-paper cursor-pointer transition-colors"
          >
            Skip tour
          </button>

          <div className="flex items-center gap-2">
            {!isFirst && (
              <button
                type="button"
                onClick={() => setStepIndex((i) => i - 1)}
                className="px-3 py-1.5 text-xs rounded-lg border border-border text-ink hover:bg-paper cursor-pointer transition-colors"
              >
                Back
              </button>
            )}
            <button
              type="button"
              onClick={() => (isLast ? finish() : setStepIndex((i) => i + 1))}
              className="px-3.5 py-1.5 text-xs rounded-lg border border-accent bg-accent text-paper hover:opacity-90 cursor-pointer transition-opacity"
            >
              {isLast ? 'Finish' : 'Next →'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default OnboardingTour