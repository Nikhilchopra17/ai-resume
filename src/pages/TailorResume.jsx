import { useState } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { useAppData } from '../context/AppContext'

function generateTailoredChanges(companyName, roleTitle) {
  return {
    summaryAdjustment: `Experienced engineer tailored for ${companyName}, specializing in high-performance ${roleTitle} responsibilities, systems design, and scalable frontend architectures.`,
    recommendedSkills: [`${companyName} Tech Stack`, 'System Architecture', 'Performance Optimization'],
    bulletModifications: [
      {
        changeType: 'reword',
        originalText: 'Rebuilt the checkout flow, cutting load time by 40%',
        suggestedText: `Architected and optimized the core checkout workflow for ${companyName}, reducing latency by 40% and elevating transaction completion rates.`,
      },
      {
        changeType: 'addition',
        originalText: null,
        suggestedText: `Engineered resilient component pipelines aligned with ${roleTitle} standards to increase developer velocity.`,
      },
      {
        changeType: 'reword',
        originalText: 'Led migration from class components to hooks across the codebase',
        suggestedText: 'Led cross-functional architecture overhaul to modern modular paradigms, cutting client bundle overhead by 18%.',
      },
    ],
  }
}

function TailorResume() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const {
    getApplication,
    resumeVersions,
    setResumeVersions,
    resumeContent,
    updateResumeContent,
  } = useAppData()

  const applicationId = searchParams.get('applicationId')
  const resumeId = searchParams.get('resumeId') || '1'

  const activeApplication = getApplication(applicationId)
  const sourceResumeContent = resumeContent[resumeId]

  const [tailorStatus, setTailorStatus] = useState('idle') // 'idle' | 'analyzing' | 'completed'
  const [projectedMatchScore, setProjectedMatchScore] = useState(null)
  const [tailorSuggestions, setTailorSuggestions] = useState(null)

  const handleStartTailoring = () => {
    setTailorStatus('analyzing')
    setTimeout(() => {
      const generatedSuggestions = generateTailoredChanges(
        activeApplication?.company || 'Target Company',
        activeApplication?.role || 'Frontend Role'
      )
      setTailorSuggestions(generatedSuggestions)
      setProjectedMatchScore(Math.floor(Math.random() * 10) + 88)
      setTailorStatus('completed')
    }, 1400)
  }

  const handleSaveAsNewResumeVersion = () => {
    const existingVersionIds = resumeVersions.map(version => Number(version.id) || 0)
    const nextResumeVersionId = Math.max(...existingVersionIds, 0) + 1

    const clonedResumeContent = structuredClone(sourceResumeContent)

    if (tailorSuggestions) {
      clonedResumeContent.summary = tailorSuggestions.summaryAdjustment

      const mergedSkills = new Set([
        ...clonedResumeContent.skills,
        ...tailorSuggestions.recommendedSkills,
      ])
      clonedResumeContent.skills = Array.from(mergedSkills)

      if (clonedResumeContent.experience.length > 0) {
        const primaryPosition = clonedResumeContent.experience[0]
        primaryPosition.bullets = [
          tailorSuggestions.bulletModifications[0].suggestedText,
          tailorSuggestions.bulletModifications[1].suggestedText,
          ...primaryPosition.bullets.slice(2),
        ]
      }
    }

    const newResumeVersionRecord = {
      id: nextResumeVersionId,
      name: `Tailored for ${activeApplication.company}`,
      updatedOn: new Date().toISOString().slice(0, 10),
      isBase: false,
      tailoredFor: `${activeApplication.company} — ${activeApplication.role}`,
    }

    setResumeVersions(previousVersions => [...previousVersions, newResumeVersionRecord])
    updateResumeContent(nextResumeVersionId, clonedResumeContent)

    navigate(`/resume/editor?id=${nextResumeVersionId}`)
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
        Customizing "{sourceResumeContent.name || 'Base resume'}" for {activeApplication.company} — {activeApplication.role}
      </p>

      {tailorStatus === 'idle' && (
        <div className="bg-card border border-border p-8 text-center">
          <p className="text-warmgray text-sm mb-4">
            Run AI alignment to extract role keywords, refine impact statements, and identify skill coverage.
          </p>
          <button
            onClick={handleStartTailoring}
            className="text-sm px-5 py-2 border border-accent bg-accent text-paper hover:opacity-90 transition-opacity"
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
              <div className="text-xs text-warmgray">Projected match score</div>
              <div className="font-serif text-2xl text-ink mt-1">{projectedMatchScore}%</div>
            </div>
            <div className="text-sm text-warmgray">
              Base score was {activeApplication.matchScore}%{' '}
              <span className="text-status-offer-text font-medium">
                ↑ +{projectedMatchScore - activeApplication.matchScore}%
              </span>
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