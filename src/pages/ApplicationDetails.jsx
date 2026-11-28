import { useParams, useNavigate } from 'react-router-dom'
import { useAppData } from '../context/AppContext'

const stripeColor = {
  Applied: 'var(--status-applied-text)',
  Interview: 'var(--status-interview-text)',
  Offer: 'var(--status-offer-text)',
  Rejected: 'var(--status-rejected-text)',
}

const statusStyles = {
  Applied: 'bg-status-applied-bg text-status-applied-text',
  Interview: 'bg-status-interview-bg text-status-interview-text',
  Offer: 'bg-status-offer-bg text-status-offer-text',
  Rejected: 'bg-status-rejected-bg text-status-rejected-text',
}

function ApplicationDetails() {
  const { getApplication } = useAppData()
  const { id } = useParams()
  const navigate = useNavigate()
  const app = getApplication(id)

  if (!app) {
    return (
      <div>
        <button onClick={() => navigate('/applications')} className="text-sm text-warmgray hover:text-ink mb-4">
          ← Back to applications
        </button>
        <p className="text-warmgray">Couldn't find that application.</p>
      </div>
    )
  }

  return (
    <div>
      <button onClick={() => navigate('/applications')} className="text-sm text-warmgray hover:text-ink mb-4">
        ← Back to applications
      </button>

      <div className="bg-card border border-border p-6 mb-6" style={{ borderLeft: `3px solid ${stripeColor[app.status]}` }}>
        <div className="flex items-start justify-between">
          <div>
            <h1 className="font-serif text-2xl text-ink">{app.company}</h1>
            <p className="text-warmgray mt-1">{app.role}</p>
          </div>
          <span className={`text-xs px-2.5 py-1 ${statusStyles[app.status]}`}>
            {app.status}
          </span>
        </div>

        <div className="flex gap-8 mt-6 pt-6 border-t border-border">
          <div>
            <div className="text-xs text-warmgray">Applied on</div>
            <div className="text-ink mt-1">{formatDate(app.appliedOn)}</div>
          </div>
          <div>
            <div className="text-xs text-warmgray">Match score</div>
            <div className="text-ink mt-1">{app.matchScore}%</div>
          </div>
        </div>
      </div>

      <div className="bg-card border border-border p-6 mb-6">
        <h2 className="font-serif text-lg text-ink mb-3">Match breakdown</h2>
        <p className="text-sm text-warmgray">
          AI-powered analysis will show how your resume lines up against this role — skills matched,
          gaps to address, and suggested tweaks. Placeholder until the AI integration is wired up.
        </p>
      </div>

      <button
         onClick={() => navigate(`/tailor?applicationId=${app.id}&resumeId=1`)}
          className="text-sm px-4 py-2 border border-accent text-accent hover:bg-accent hover:text-paper transition-colors"
      >
          Tailor resume for this role
      </button>
    </div>
  )
}

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
}

export default ApplicationDetails