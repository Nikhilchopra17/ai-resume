import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAppData } from '../context/AppContext'
import InterviewPrepModal from '../components/InterviewPrepModal'

const stripeColor = {
  Saved: 'var(--status-saved-text)',
  Applied: 'var(--status-applied-text)',
  Interview: 'var(--status-interview-text)',
  Offer: 'var(--status-offer-text)',
  Rejected: 'var(--status-rejected-text)',
}

const statusStyles = {
  Saved: 'bg-status-saved-bg text-status-saved-text',
  Applied: 'bg-status-applied-bg text-status-applied-text',
  Interview: 'bg-status-interview-bg text-status-interview-text',
  Offer: 'bg-status-offer-bg text-status-offer-text',
  Rejected: 'bg-status-rejected-bg text-status-rejected-text',
}

const statuses = ['Saved', 'Applied', 'Interview', 'Offer', 'Rejected']

const knownSites = {
  'linkedin.com': 'LinkedIn',
  'naukri.com': 'Naukri',
  'indeed.com': 'Indeed',
  'glassdoor.com': 'Glassdoor',
  'wellfound.com': 'Wellfound',
}

function sourceName(url) {
  try {
    const host = new URL(url).hostname.replace(/^www\./, '')
    const site = Object.keys(knownSites).find(key => host === key || host.endsWith(`.${key}`))
    return site ? knownSites[site] : host
  } catch {
    return ''
  }
}

function ApplicationDetails() {
  const { getApplication, updateApplication, deleteApplication, resumeVersions, baseResumeId } = useAppData()
  const { id } = useParams()
  const navigate = useNavigate()
  const app = getApplication(id)
  const [linkDraft, setLinkDraft] = useState(app?.jobUrl || '')
  const [descriptionDraft, setDescriptionDraft] = useState(app?.jobDescription || '')
  const [prepOpen, setPrepOpen] = useState(false)
  const [isEditingHeader, setIsEditingHeader] = useState(false)
  const [companyDraft, setCompanyDraft] = useState(app?.company || '')
  const [roleDraft, setRoleDraft] = useState(app?.role || '')

  const handleSaveHeader = async (event) => {
    event.preventDefault()
    if (!companyDraft.trim() || !roleDraft.trim()) return
    try {
      await updateApplication(app.id, {
        company: companyDraft.trim(),
        role: roleDraft.trim(),
      })
      setIsEditingHeader(false)
    } catch (err) {
      alert(err.message)
    }
  }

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

  const siteName = app.source || sourceName(app.jobUrl)

  const handleStatusChange = async (event) => {
    try {
      await updateApplication(app.id, { status: event.target.value })
    } catch (err) {
      alert(err.message)
    }
  }

  const handleSaveLink = async () => {
    try {
      await updateApplication(app.id, { jobUrl: linkDraft.trim() })
    } catch {
      alert('Enter a valid job link starting with http:// or https://')
    }
  }

  const handleSaveDescription = async () => {
    try {
      await updateApplication(app.id, { jobDescription: descriptionDraft })
    } catch (err) {
      alert(err.message)
    }
  }

  const handleDelete = async () => {
    if (!window.confirm(`Delete the application for ${app.company}?`)) return
    try {
      await deleteApplication(app.id)
      navigate('/applications')
    } catch (err) {
      alert(err.message)
    }
  }

  const hasSavedDescription = Boolean(app.jobDescription?.trim())

  return (
    <div>
      <button onClick={() => navigate('/applications')} className="text-sm text-warmgray hover:text-ink mb-4">
        ← Back to applications
      </button>

      <div className="bg-card border border-border p-6 mb-6" style={{ borderLeft: `3px solid ${stripeColor[app.status]}` }}>
        <div className="flex items-start justify-between gap-4">
          {isEditingHeader ? (
            <form onSubmit={handleSaveHeader} className="flex-1 max-w-md space-y-2">
              <input
                type="text"
                required
                value={companyDraft}
                onChange={event => setCompanyDraft(event.target.value)}
                placeholder="Company name"
                className="w-full border border-border px-3 py-1.5 text-sm bg-paper text-ink focus:outline-none focus:border-accent"
              />
              <input
                type="text"
                required
                value={roleDraft}
                onChange={event => setRoleDraft(event.target.value)}
                placeholder="Role title"
                className="w-full border border-border px-3 py-1.5 text-sm bg-paper text-ink focus:outline-none focus:border-accent"
              />
              <div className="flex items-center gap-2 pt-1">
                <button
                  type="submit"
                  className="text-xs px-3 py-1.5 border border-accent bg-accent text-paper hover:opacity-90"
                >
                  Save
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCompanyDraft(app.company)
                    setRoleDraft(app.role)
                    setIsEditingHeader(false)
                  }}
                  className="text-xs px-3 py-1.5 border border-border text-warmgray hover:text-ink"
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <div>
              <div className="flex items-center gap-3">
                <h1 className="font-serif text-2xl text-ink">{app.company}</h1>
                <button
                  type="button"
                  onClick={() => {
                    setCompanyDraft(app.company === 'Unknown Company' ? '' : app.company)
                    setRoleDraft(app.role === 'Untitled Role' ? '' : app.role)
                    setIsEditingHeader(true)
                  }}
                  className="text-xs text-warmgray hover:text-ink underline"
                >
                  Edit
                </button>
              </div>
              <p className="text-warmgray mt-1">{app.role}</p>
              {(app.company === 'Unknown Company' || app.role === 'Untitled Role') && (
                <p className="mt-2 inline-block text-xs text-amber-800 bg-amber-50 border border-amber-200 px-2.5 py-1">
                  Saved with placeholder info — click Edit to fill in the real details.
                </p>
              )}
            </div>
          )}

          <select
            value={app.status}
            onChange={handleStatusChange}
            className={`text-xs px-2.5 py-1 cursor-pointer focus:outline-none ${statusStyles[app.status]}`}
          >
            {statuses.map(status => (
              <option key={status} value={status}>{status}</option>
            ))}
          </select>
        </div>

        <div className="flex gap-8 mt-6 pt-6 border-t border-border">
          <div>
            <div className="text-xs text-warmgray">{app.status === 'Saved' ? 'Saved on' : 'Applied on'}</div>
            <div className="text-ink mt-1">{formatDate(app.appliedOn)}</div>
          </div>
          <div>
            <div className="text-xs text-warmgray">Match score</div>
            <div className="text-ink mt-1">
              {app.matchScore != null ? `${app.matchScore}%` : 'Not scored yet'}
            </div>
          </div>
          {siteName && (
            <div>
              <div className="text-xs text-warmgray">Source</div>
              <div className="text-ink mt-1">{siteName}</div>
            </div>
          )}
        </div>
      </div>

      <div className="bg-card border border-border p-6 mb-6">
        <h2 className="font-serif text-lg text-ink mb-3">Job link</h2>
        <div className="flex gap-2">
          <input
            type="url"
            placeholder="https://..."
            value={linkDraft}
            onChange={event => setLinkDraft(event.target.value)}
            className="flex-1 border border-border px-3 py-2 text-sm bg-paper text-ink focus:outline-none focus:border-accent"
          />
          <button
            onClick={handleSaveLink}
            disabled={linkDraft.trim() === (app.jobUrl || '')}
            className="text-sm px-4 py-2 border border-border text-ink hover:border-ink transition-colors disabled:opacity-50"
          >
            Save link
          </button>
        </div>
      </div>

      <div className="bg-card border border-border p-6 mb-6">
        <h2 className="font-serif text-lg text-ink mb-3">Job description</h2>
        <textarea
          rows={8}
          maxLength={8000}
          value={descriptionDraft}
          onChange={event => setDescriptionDraft(event.target.value)}
          placeholder="Paste the job description here. It is used for scoring and tailoring."
          className="w-full border border-border px-3 py-2 text-sm bg-paper text-ink focus:outline-none focus:border-accent"
        />
        <button
          onClick={handleSaveDescription}
          disabled={descriptionDraft === (app.jobDescription || '')}
          className="text-sm px-4 py-2 border border-border text-ink hover:border-ink transition-colors disabled:opacity-50 mt-3"
        >
          Save description
        </button>
      </div>

      <div className="bg-card border border-border p-6 mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-lg text-ink">Interview prep</h2>
          <p className="text-xs text-warmgray mt-1">
            {hasSavedDescription
              ? 'Practise technical, project, and behavioural questions tailored to this role.'
              : 'Save a job description above to unlock interview prep.'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setPrepOpen(true)}
          disabled={!hasSavedDescription}
          className="text-sm px-4 py-2 border border-accent text-accent hover:bg-accent hover:text-paper transition-colors disabled:opacity-50"
        >
          Open interview prep
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          onClick={() => navigate(`/tailor?applicationId=${app.id}`)}
          className="text-sm px-4 py-2 border border-accent text-accent hover:bg-accent hover:text-paper transition-colors"
        >
          Tailor resume for this role
        </button>

        {app.jobUrl && (
          <a
            href={app.jobUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm px-4 py-2 border border-accent bg-accent text-paper hover:opacity-90 transition-opacity"
          >
            Apply{siteName ? ` on ${siteName}` : ''} ↗
          </a>
        )}

        <button
          onClick={handleDelete}
          className="text-sm px-4 py-2 text-status-rejected-text hover:underline ml-auto"
        >
          Delete
        </button>
      </div>

      {prepOpen && (
        <InterviewPrepModal
          application={app}
          resumeVersions={resumeVersions}
          baseResumeId={baseResumeId}
          onClose={() => setPrepOpen(false)}
        />
      )}
    </div>
  )
}

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
}

export default ApplicationDetails