import { useState } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { useAppData } from '../context/AppContext'
import { api } from '../api'


function TailorResume() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { getApplication, updateApplication, baseResumeId, resumeVersions, resumeContent, createResume } = useAppData()

  const applicationId = searchParams.get('applicationId')
  const [resumeId, setResumeId] = useState(searchParams.get('resumeId') || baseResumeId)
  const selectedVersion = resumeVersions.find(version => version.id === resumeId)

  const activeApplication = getApplication(applicationId)
const sourceResumeContent = resumeContent[resumeId]

  const [tailorStatus, setTailorStatus] = useState('idle') // 'idle' | 'analyzing' | 'completed'
const [tailorSuggestions, setTailorSuggestions] = useState(null)
const [jobDescription, setJobDescription] = useState(activeApplication?.jobDescription || '')
const [error, setError] = useState('')

 const handleStartTailoring = async () => {
  setError('')
  if (!jobDescription.trim()) {
    setError('Paste the job description first.')
    return
  }

  setTailorStatus('analyzing')
  try {
    if (jobDescription !== activeApplication.jobDescription) {
      await updateApplication(activeApplication.id, { jobDescription })
    }
    const result = await api('/ai/tailor', {
      method: 'POST',
      body: { applicationId: activeApplication.id, resumeId },
    })
    await updateApplication(activeApplication.id, { matchScore: result.currentMatchScore })
    setTailorSuggestions(result)
    setTailorStatus('completed')
  } catch (err) {
    setError(err.message)
    setTailorStatus('idle')
  }
}

  const handleSaveAsNewResumeVersion = async () => {
  const clonedResumeContent = structuredClone(sourceResumeContent)

  if (tailorSuggestions) {
  clonedResumeContent.summary = tailorSuggestions.summaryAdjustment
  clonedResumeContent.skills = [
    ...new Set([...clonedResumeContent.skills, ...tailorSuggestions.recommendedSkills]),
  ]

  for (const change of tailorSuggestions.bulletModifications) {
    const bullets = clonedResumeContent.experience[change.experienceIndex]?.bullets
    if (bullets) bullets[change.bulletIndex] = change.suggestedText
  }
}

  try {
    const created = await createResume({
      name: `Tailored for ${activeApplication.company}`,
      tailoredFor: `${activeApplication.company} — ${activeApplication.role}`,
      content: clonedResumeContent,
    })
    navigate(`/resume/editor?id=${created.id}`)
  } catch (err) {
    alert(err.message)
  }
}

  if (!activeApplication || !sourceResumeContent) {
    return <p className="text-warmgray">Missing application or resume data.</p>
  }

  return (
    <div>
      <button
        onClick={() => navigate(-1)}
        className="text-sm text-warmgray hover:text-ink mb-4 block"
      >
        ← Back
      </button>

      <h1 className="font-serif text-2xl text-ink mb-1">Tailor resume</h1>
      <p className="text-warmgray text-sm mb-6">
        Customizing "{selectedVersion?.name}" for {activeApplication.company} — {activeApplication.role}
      </p>

      <label className="text-xs text-warmgray block mb-1">Resume to tailor</label>
<select
  value={resumeId}
  onChange={e => setResumeId(e.target.value)}
  className="w-full border border-border px-3 py-2 text-sm bg-paper text-ink focus:outline-none focus:border-accent mb-4"
>
  {resumeVersions.map(version => (
    <option key={version.id} value={version.id}>
      {version.name}{version.isBase ? ' (base)' : ''}
    </option>
  ))}
</select>

      {tailorStatus === 'idle' && (
  <div className="bg-card border border-border p-6">
    <label className="text-xs text-warmgray block mb-1">Job description</label>
    <textarea
      rows={10}
      maxLength={8000}
      value={jobDescription}
      onChange={e => setJobDescription(e.target.value)}
      placeholder="Paste the job description here"
      className="w-full border border-border px-3 py-2 text-sm bg-paper text-ink focus:outline-none focus:border-accent"
    />
    {error && <p className="text-xs text-red-600 mt-2">{error}</p>}
    <button
      onClick={handleStartTailoring}
      className="text-sm px-5 py-2 border border-accent bg-accent text-paper hover:opacity-90 transition-opacity mt-3"
    >
      Run tailoring analysis
    </button>
  </div>
)}

      {tailorStatus === 'analyzing' && (
        <div className="bg-card border border-border p-8 text-center">
          <div className="inline-block w-5 h-5 border-2 border-border border-t-accent rounded-full animate-spin mb-3" />
          <p className="text-warmgray text-sm">
            Evaluating keywords and structuring experience for {activeApplication.company}...
          </p>
        </div>
      )}

      {tailorStatus === 'completed' && tailorSuggestions && (
        <div>
          <div className="bg-card border border-border p-6 mb-4 flex items-center justify-between">
  <div>
    <div className="text-xs text-warmgray">Estimated match score after changes</div>
    <div className="font-serif text-2xl text-ink mt-1">{tailorSuggestions.projectedMatchScore}%</div>
  </div>
  <div className="text-sm text-warmgray">
    Current match is {tailorSuggestions.currentMatchScore}%
  </div>
</div>

          <div className="bg-card border border-border p-6 mb-4">
  <h2 className="font-serif text-lg text-ink mb-3">Keyword Match</h2>
  <p className="text-xs text-warmgray mb-2">Found in your resume</p>
  <div className="flex flex-wrap gap-2 mb-4">
    {tailorSuggestions.matchedKeywords.map(word => (
      <span key={word} className="text-xs px-2.5 py-1 bg-status-offer-bg text-status-offer-text border border-status-offer-text/20">
        {word}
      </span>
    ))}
  </div>
  <p className="text-xs text-warmgray mb-2">Missing</p>
  <div className="flex flex-wrap gap-2">
    {tailorSuggestions.missingKeywords.map(word => (
      <span key={word} className="text-xs px-2.5 py-1 bg-paper text-warmgray border border-border">
        {word}
      </span>
    ))}
  </div>
</div>

  

                        <div className="bg-card border border-border p-6 mb-4">
            <h2 className="font-serif text-lg text-ink mb-2">Refined Summary</h2>
            <p className="text-sm text-ink bg-paper p-3 border border-border">
              {tailorSuggestions.summaryAdjustment}
            </p>
          </div>

          <div className="bg-card border border-border p-6 mb-4">
            <h2 className="font-serif text-lg text-ink mb-3">Recommended Skill Additions</h2>
            <div className="flex flex-wrap gap-2">
              {tailorSuggestions.recommendedSkills.map((skillName, skillIndex) => (
                <span
                  key={skillIndex}
                  className="text-xs px-2.5 py-1 bg-status-offer-bg text-status-offer-text border border-status-offer-text/20"
                >
                  + {skillName}
                </span>
              ))}
            </div>
          </div>

          <div className="bg-card border border-border p-6 mb-6">
            <h2 className="font-serif text-lg text-ink mb-4">Experience Optimizations</h2>
            {tailorSuggestions.bulletModifications.map((modificationItem, modificationIndex) => (
              <div
                key={modificationIndex}
                className="mb-4 last:mb-0 pb-4 last:pb-0 border-b border-border last:border-b-0"
              >
                <span className="text-xs px-2 py-0.5 bg-status-interview-bg text-status-interview-text mb-2 inline-block font-medium">
                  {modificationItem.changeType === 'addition' ? 'New achievement' : 'Optimized impact'}
                </span>
                {modificationItem.originalText && (
                  <p className="text-sm text-warmgray line-through mb-1">
                    {modificationItem.originalText}
                  </p>
                )}
                <p className="text-sm text-ink">{modificationItem.suggestedText}</p>
              </div>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleSaveAsNewResumeVersion}
              className="text-sm px-5 py-2 border border-accent bg-accent text-paper hover:opacity-90 transition-opacity"
            >
              Save as new resume version
            </button>
            <button
              onClick={() => navigate('/resume')}
              className="text-sm px-5 py-2 border border-border text-warmgray hover:border-ink hover:text-ink transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default TailorResume