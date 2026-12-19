import { useState } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { useAppData } from '../context/AppContext'
import { api } from '../api'

function TailorResume() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { getApplication, getResumeContent, createResume, baseResumeId, resumeVersions } = useAppData()

  const app = getApplication(searchParams.get('applicationId'))
  const [selectedResumeId, setSelectedResumeId] = useState(
    () => searchParams.get('resumeId') || baseResumeId
  )
  const resumeId = selectedResumeId || baseResumeId
  const content = getResumeContent(resumeId)
  const [status, setStatus] = useState('idle')
  const [error, setError] = useState('')
  const [result, setResult] = useState(null)
  const [rejected, setRejected] = useState([])
  const [saving, setSaving] = useState(false)

  if (!app || !content) {
    return <p className="text-warmgray">Missing application or resume data.</p>
  }

  const newSkills = result
  ? result.recommendedSkills.filter(
      s => !(content.skills || []).some(h => h.toLowerCase() === s.toLowerCase())
    )
  : []

  const isOn = key => !rejected.includes(key)
  const toggle = key =>
    setRejected(prev => (prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key]))

  const run = async () => {
    setStatus('processing')
    setError('')
    try {
      const data = await api('/ai/tailor', {
        method: 'POST',
        body: { applicationId: app.id, resumeId },
      })
      setResult(data)
      setRejected([])
      setStatus('done')
    } catch (err) {
      setError(err.message)
      setStatus('idle')
    }
  }

  const buildContent = () => {
    const next = structuredClone(content)

    result.bulletModifications.forEach((mod, i) => {
      if (isOn(`bullet-${i}`)) {
        next.experience[mod.experienceIndex].bullets[mod.bulletIndex] = mod.suggestedText
      }
    })

    if (isOn('summary') && result.summaryAdjustment) {
      next.summary = result.summaryAdjustment
    }

    if (isOn('skills')) {
  next.skills = [...(next.skills || []), ...newSkills]
}

    return next
  }

  const save = async (thenCompare) => {
    setSaving(true)
    try {
      const created = await createResume({
        name: `Tailored for ${app.company}`,
        isBase: false,
        tailoredFor: `${app.company} — ${app.role}`,
        content: buildContent(),
      })
      navigate(
        thenCompare
          ? `/resume/compare?left=${resumeId}&right=${created.id}`
          : `/resume/edit?id=${created.id}`
      )
    } catch (err) {
      setError(err.message)
      setSaving(false)
    }
  }

  return (
    <div>
      <button onClick={() => navigate(-1)} className="text-sm text-warmgray hover:text-ink mb-4">
        ← Back
      </button>

      <h1 className="font-serif text-2xl text-ink mb-1">Tailor resume</h1>
      <p className="text-warmgray text-sm mb-6">
        {app.company} — {app.role}
      </p>

      {error && (
        <p className="text-sm text-status-rejected-text bg-status-rejected-bg px-4 py-3 mb-4">
          {error}
        </p>
      )}

     {status === 'idle' && (
        <div className="bg-card border border-border p-8 text-center">
          <p className="text-warmgray text-sm mb-5">
            Choose a resume to compare against the job description and get tailored suggestions.
          </p>

          <div className="max-w-xs mx-auto mb-5 text-left">
            <label htmlFor="tailor-resume-select" className="block text-xs text-warmgray mb-1.5">
              Resume to tailor
            </label>
            <select
              id="tailor-resume-select"
              value={resumeId || ''}
              onChange={e => setSelectedResumeId(e.target.value)}
              className="w-full text-sm px-3 py-2 bg-paper border border-border text-ink focus:outline-none focus:border-ink"
            >
              {resumeVersions.map(version => (
                <option key={version.id} value={version.id}>
                  {version.name}{version.isBase ? ' (Base)' : ''}
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={run}
            className="text-sm px-5 py-2 border border-accent text-accent hover:bg-accent hover:text-paper transition-colors cursor-pointer"
          >
            Run tailoring
          </button>
        </div>
      )}

      {status === 'processing' && (
        <div className="bg-card border border-border p-8 text-center">
          <div className="inline-block w-5 h-5 border-2 border-border border-t-accent rounded-full animate-spin mb-3" />
          <p className="text-warmgray text-sm">Analyzing match against {app.company}...</p>
        </div>
      )}

      {status === 'done' && (
        <div>
          <div className="bg-card border border-border p-6 mb-4 flex items-center gap-8">
            <div>
              <div className="text-xs text-warmgray">Current match</div>
              <div className="font-serif text-2xl text-ink mt-1">{result.currentMatchScore}%</div>
            </div>
            <span className="text-warmgray">→</span>
            <div>
              <div className="text-xs text-warmgray">After changes</div>
              <div className="font-serif text-2xl text-status-offer-text mt-1">
                {result.projectedMatchScore}%
              </div>
            </div>
          </div>

          <div className="bg-card border border-border p-6 mb-4">
            <KeywordRow label="Matched" words={result.matchedKeywords} style="bg-status-offer-bg text-status-offer-text" />
            <KeywordRow label="Missing" words={result.missingKeywords} style="bg-status-applied-bg text-status-applied-text" />
          </div>

          <div className="bg-card border border-border p-6 mb-4">
            <h2 className="font-serif text-lg text-ink mb-4">Suggested changes</h2>

            {result.summaryAdjustment && (
              <Suggestion on={isOn('summary')} onToggle={() => toggle('summary')} label="Summary">
                <p className="text-sm text-warmgray line-through mb-1">{content.summary}</p>
                <p className="text-sm text-ink">{result.summaryAdjustment}</p>
              </Suggestion>
            )}

            {result.bulletModifications.map((mod, i) => (
              <Suggestion
                key={i}
                on={isOn(`bullet-${i}`)}
                onToggle={() => toggle(`bullet-${i}`)}
                label="Reworded bullet"
              >
                <p className="text-sm text-warmgray line-through mb-1">{mod.originalText}</p>
                <p className="text-sm text-ink">{mod.suggestedText}</p>
              </Suggestion>
            ))}

            {newSkills.length > 0 && (
              <Suggestion on={isOn('skills')} onToggle={() => toggle('skills')} label="Add skills">
              <p className="text-sm text-ink">{newSkills.join(', ')}</p>
              </Suggestion>
            )}
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => save(true)}
              disabled={saving}
              className="text-sm px-5 py-2 border border-accent text-accent hover:bg-accent hover:text-paper transition-colors disabled:opacity-50"
            >
              Save and compare
            </button>
            <button
              onClick={() => save(false)}
              disabled={saving}
              className="text-sm px-5 py-2 border border-border text-warmgray hover:border-ink hover:text-ink transition-colors disabled:opacity-50"
            >
              Save as new version
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

function Suggestion({ on, onToggle, label, children }) {
  return (
    <label className={`flex gap-3 py-4 border-b border-border last:border-b-0 cursor-pointer ${on ? '' : 'opacity-50'}`}>
      <input type="checkbox" checked={on} onChange={onToggle} className="mt-1 accent-[var(--accent)]" />
      <div className="flex-1">
        <span className="text-xs px-2 py-0.5 bg-status-interview-bg text-status-interview-text mb-2 inline-block">
          {label}
        </span>
        {children}
      </div>
    </label>
  )
}

function KeywordRow({ label, words, style }) {
  if (!words.length) return null
  return (
    <div className="flex flex-wrap items-center gap-2 mb-3 last:mb-0">
      <span className="text-xs text-warmgray w-16">{label}</span>
      {words.map(w => (
        <span key={w} className={`text-xs px-2.5 py-1 ${style}`}>{w}</span>
      ))}
    </div>
  )
}

export default TailorResume