import { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAppData } from '../context/AppContext'
import { api } from '../api'
import SuccessStats from '../components/SuccessStats'

const statusStyles = {
  Saved: 'bg-status-saved-bg text-status-saved-text',
  Applied: 'bg-status-applied-bg text-status-applied-text',
  Interview: 'bg-status-interview-bg text-status-interview-text',
  Offer: 'bg-status-offer-bg text-status-offer-text',
  Rejected: 'bg-status-rejected-bg text-status-rejected-text',
}

const statusBorderColors = {
  Saved: 'var(--status-saved-text)',
  Applied: '#D9B368',
  Interview: '#2A5259',
  Offer: '#3A5C3C',
  Rejected: '#8A3D26',
}

const statusFilters = ['All', 'Saved', 'Applied', 'Interview', 'Offer', 'Rejected']

function Applications() {
  const { applications, addApplication, replaceApplication, resumeVersions, baseResumeId } = useAppData()
  const navigate = useNavigate()

  const [activeFilter, setActiveFilter] = useState('All')
  const [searchQuery, setSearchQuery] = useState('')
  const [sortBy, setSortBy] = useState('recent')
  const [isModalOpen, setIsModalOpen] = useState(false)

  const [companyName, setCompanyName] = useState('')
  const [roleTitle, setRoleTitle] = useState('')
  const [applicationStatus, setApplicationStatus] = useState('Saved')
  const [jobUrl, setJobUrl] = useState('')
  const [jobDescription, setJobDescription] = useState('')

  const [scoreResumeId, setScoreResumeId] = useState('')
  const activeScoreResumeId = scoreResumeId || baseResumeId || resumeVersions[0]?.id || ''
  const [scoring, setScoring] = useState(null)
  const [scoreMessage, setScoreMessage] = useState('')
  const stopRef = useRef(false)

  const unscored = applications.filter(a => a.matchScore == null)
  const readyToScore = unscored.filter(a => a.jobDescription?.trim())
  const missingDescription = unscored.length - readyToScore.length

  const filteredApplications = applications
    .filter(applicationItem => {
      const matchesStatus = activeFilter === 'All' || applicationItem.status === activeFilter
      const matchesSearch =
        applicationItem.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
        applicationItem.role.toLowerCase().includes(searchQuery.toLowerCase())
      return matchesStatus && matchesSearch
    })
    .sort((a, b) => {
      if (sortBy === 'score') return (b.matchScore ?? -1) - (a.matchScore ?? -1)
      if (sortBy === 'company') return a.company.localeCompare(b.company)
      return new Date(b.appliedOn) - new Date(a.appliedOn)
    })

  const handleCreateApplication = async (event) => {
    event.preventDefault()
    if (!companyName.trim() || !roleTitle.trim()) return

    try {
      await addApplication({
        company: companyName.trim(),
        role: roleTitle.trim(),
        status: applicationStatus,
        jobUrl: jobUrl.trim(),
        jobDescription,
      })
    } catch (err) {
      alert(err.message === 'Invalid data' ? 'Enter a valid job link starting with http:// or https://' : err.message)
      return
    }

    setCompanyName('')
    setRoleTitle('')
    setApplicationStatus('Saved')
    setJobUrl('')
    setJobDescription('')
    setIsModalOpen(false)
  }

  const handleScoreAll = async () => {
    const queue = readyToScore
    stopRef.current = false
    setScoreMessage('')
    setScoring({ done: 0, total: queue.length })

    let scored = 0
    let stoppedBy = ''

    for (let i = 0; i < queue.length; i++) {
      if (stopRef.current) {
        stoppedBy = 'stopped'
        break
      }
      try {
        const updated = await api('/ai/score', {
          method: 'POST',
          body: { applicationId: queue[i].id, resumeId: activeScoreResumeId },
        })
        replaceApplication(updated)
        scored++
      } catch (err) {
        if (err.message.includes('Too many')) {
          stoppedBy = 'hit the hourly limit'
          break
        }
      }
      setScoring({ done: i + 1, total: queue.length })
    }

    setScoring(null)
    const failed = queue.length - scored
    setScoreMessage(
      `Scored ${scored} of ${queue.length}.` +
        (stoppedBy ? ` Stopped: ${stoppedBy}.` : failed > 0 ? ` ${failed} failed, you can run it again.` : '')
    )
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div>
          <h1 className="font-serif text-2xl text-ink">Applications</h1>
          <p className="text-sm text-warmgray mt-1">
            Track and tailor resumes for each opportunity.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <input
            type="text"
            placeholder="Search company or role"
            value={searchQuery}
            onChange={event => setSearchQuery(event.target.value)}
            className="border border-border px-3 py-1.5 text-sm w-full sm:w-64 bg-card text-ink focus:outline-none focus:border-accent"
          />
          <button
            onClick={() => setIsModalOpen(true)}
            className="text-sm px-4 py-1.5 border border-accent bg-accent text-paper whitespace-nowrap hover:opacity-90 transition-opacity"
          >
            + Add application
          </button>
        </div>
      </div>

      <SuccessStats applications={applications} />

      <div className="bg-card border border-border p-4 mb-5 flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="flex items-center gap-2">
          <label className="text-xs text-warmgray whitespace-nowrap">Score with</label>
          <select
            value={activeScoreResumeId}
            onChange={event => setScoreResumeId(event.target.value)}
            disabled={!!scoring}
            className="border border-border px-2 py-1.5 text-sm bg-paper text-ink focus:outline-none focus:border-accent"
          >
            {resumeVersions.map(version => (
              <option key={version.id} value={version.id}>
                {version.name}{version.isBase ? ' (base)' : ''}
              </option>
            ))}
          </select>
        </div>

        {scoring ? (
          <div className="flex items-center gap-3 text-sm text-warmgray">
            <span>Scoring {scoring.done} of {scoring.total}...</span>
            <button
              onClick={() => { stopRef.current = true }}
              className="text-xs px-3 py-1 border border-border text-ink hover:border-ink"
            >
              Stop
            </button>
          </div>
        ) : (
          <button
            onClick={handleScoreAll}
            disabled={readyToScore.length === 0}
            className="text-sm px-4 py-1.5 border border-accent text-accent hover:bg-accent hover:text-paper transition-colors disabled:opacity-50"
          >
            Score {readyToScore.length} unscored
          </button>
        )}

        <span className="text-xs text-warmgray">
          {scoreMessage ||
            (missingDescription > 0
              ? `${missingDescription} without a job description can't be scored.`
              : '')}
        </span>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
        <div className="flex gap-2 overflow-x-auto pb-1 -mx-4 px-4 md:mx-0 md:px-0">
          {statusFilters.map(filterLabel => (
            <button
              key={filterLabel}
              onClick={() => setActiveFilter(filterLabel)}
              className={`text-sm px-3 py-1.5 border ${
                activeFilter === filterLabel
                  ? 'border-accent bg-accent text-paper'
                  : 'border-border text-warmgray hover:border-ink'
              }`}
            >
              {filterLabel}
            </button>
          ))}
        </div>

        <select
          value={sortBy}
          onChange={event => setSortBy(event.target.value)}
          className="border border-border px-2 py-1.5 text-sm bg-card text-ink focus:outline-none focus:border-accent"
        >
          <option value="recent">Newest first</option>
          <option value="score">Highest match first</option>
          <option value="company">Company A to Z</option>
        </select>
      </div>

      <div className="bg-card border border-border">
        {filteredApplications.length === 0 ? (
          <div className="px-5 py-10 text-center text-warmgray text-sm">
            No applications match that filter.
          </div>
        ) : (
          filteredApplications.map(applicationItem => {
            const missingFields = [
              applicationItem.company === 'Unknown Company' && 'company',
              applicationItem.role === 'Untitled Role' && 'job title',
            ].filter(Boolean)

            return (
              <div
                key={applicationItem.id}
                className="flex items-center justify-between px-5 py-4 border-b border-border last:border-b-0 hover:bg-paper cursor-pointer transition-colors"
                onClick={() => navigate(`/applications/${applicationItem.id}`)}
              >
                <div className="flex items-center gap-4">
                  <div
                    className="w-1 h-10"
                    style={{
                      backgroundColor: statusBorderColors[applicationItem.status] || '#D8583F',
                    }}
                  />
                  <div>
                    <div className="font-medium text-ink">{applicationItem.company}</div>
                    <div className="text-sm text-warmgray">{applicationItem.role}</div>
                    {missingFields.length > 0 && (
                      <div className="mt-1 inline-block text-xs text-amber-800 bg-amber-50 border border-amber-200 px-2 py-0.5">
                        Missing {missingFields.join(' & ')} — click to add manually
                      </div>
                    )}
                  </div>
                </div>
              <div className="flex items-center gap-6">
                <span className="text-sm text-warmgray">
                  {formatDate(applicationItem.appliedOn)}
                </span>
                <span className="text-sm text-warmgray">
                  {applicationItem.matchScore != null
                    ? `${applicationItem.matchScore}% match`
                    : 'Not scored'}
                </span>
                <span className={`text-xs px-2.5 py-1 ${statusStyles[applicationItem.status]}`}>
                  {applicationItem.status}
                </span>
              </div>
            </div>
            )
          })
        )}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-card border border-border w-full max-w-md p-6 shadow-lg max-h-[90vh] overflow-y-auto">
            <h2 className="font-serif text-xl text-ink mb-4">Add New Job Application</h2>
            <form onSubmit={handleCreateApplication}>
              <div className="mb-4">
                <label className="text-xs text-warmgray block mb-1">Company Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Acme Corp"
                  value={companyName}
                  onChange={event => setCompanyName(event.target.value)}
                  className="w-full border border-border px-3 py-2 text-sm bg-card text-ink focus:outline-none focus:border-accent"
                />
              </div>

              <div className="mb-4">
                <label className="text-xs text-warmgray block mb-1">Role Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Senior Frontend Engineer"
                  value={roleTitle}
                  onChange={event => setRoleTitle(event.target.value)}
                  className="w-full border border-border px-3 py-2 text-sm bg-card text-ink focus:outline-none focus:border-accent"
                />
              </div>

              <div className="mb-4">
                <label className="text-xs text-warmgray block mb-1">Job link (optional)</label>
                <input
                  type="url"
                  placeholder="https://..."
                  value={jobUrl}
                  onChange={event => setJobUrl(event.target.value)}
                  className="w-full border border-border px-3 py-2 text-sm bg-card text-ink focus:outline-none focus:border-accent"
                />
              </div>

              <div className="mb-4">
                <label className="text-xs text-warmgray block mb-1">Job description (optional, needed for scoring)</label>
                <textarea
                  rows={5}
                  maxLength={8000}
                  placeholder="Paste the job description here"
                  value={jobDescription}
                  onChange={event => setJobDescription(event.target.value)}
                  className="w-full border border-border px-3 py-2 text-sm bg-card text-ink focus:outline-none focus:border-accent"
                />
              </div>

              <div className="mb-6">
                <label className="text-xs text-warmgray block mb-1">Status</label>
                <select
                  value={applicationStatus}
                  onChange={event => setApplicationStatus(event.target.value)}
                  className="w-full border border-border px-3 py-2 text-sm bg-card text-ink focus:outline-none focus:border-accent"
                >
                  <option value="Saved">Saved (not applied yet)</option>
                  <option value="Applied">Applied</option>
                  <option value="Interview">Interview</option>
                  <option value="Offer">Offer</option>
                  <option value="Rejected">Rejected</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="text-sm px-4 py-2 border border-border text-warmgray hover:border-ink hover:text-ink transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="text-sm px-4 py-2 border border-accent bg-accent text-paper hover:opacity-90 transition-opacity"
                >
                  Create Application
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

function formatDate(dateString) {
  return new Date(dateString).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  })
}

export default Applications