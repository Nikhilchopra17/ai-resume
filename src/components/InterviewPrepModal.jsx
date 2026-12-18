import { useEffect, useState } from 'react'
import { api } from '../api'

const categories = ['Technical', 'Project', 'Behavioural', 'Mixed']

function InterviewPrepModal({ application, resumeVersions, baseResumeId, onClose }) {
  const [selectedResumeId, setSelectedResumeId] = useState(
    baseResumeId || resumeVersions[0]?.id || ''
  )
  const [activeCategory, setActiveCategory] = useState(null)
  const [cache, setCache] = useState({})
  const [detailCache, setDetailCache] = useState({})
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [loadingDetailKey, setLoadingDetailKey] = useState(null)
  const [detailError, setDetailError] = useState('')

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose()
    }
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [onClose])

  const loadCategory = async (category, force = false) => {
    setActiveCategory(category)
    setSelectedIndex(0)
    setError('')
    setDetailError('')

    if (!force && cache[category]) return
    if (!selectedResumeId) {
      setError('Create a resume first to generate tailored questions.')
      return
    }

    if (force) {
      setDetailCache(prev => {
        const next = { ...prev }
        Object.keys(next).forEach(key => {
          if (key.startsWith(`${category}:`)) delete next[key]
        })
        return next
      })
    }

    setLoading(true)
    try {
      const data = await api('/ai/interview-prep', {
        method: 'POST',
        body: {
          applicationId: application.id,
          resumeId: selectedResumeId,
          focus: category,
        },
      })
      setCache(prev => ({ ...prev, [category]: data.questions || [] }))
    } catch (err) {
      setError(err.message || 'Could not generate questions. Try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleResumeChange = (event) => {
    setSelectedResumeId(event.target.value)
    setCache({})
    setDetailCache({})
    setActiveCategory(null)
    setSelectedIndex(0)
    setError('')
    setDetailError('')
  }

  const questions = activeCategory ? cache[activeCategory] || [] : []
  const currentQuestion = questions[selectedIndex] || null
  const currentDetailKey = currentQuestion ? `${activeCategory}:${selectedIndex}` : null
  const currentDetail = currentDetailKey ? detailCache[currentDetailKey] : null
  const isLoadingDetail = Boolean(currentDetailKey && loadingDetailKey === currentDetailKey)

  const handleExplainDetail = async (force = false) => {
    if (!currentQuestion || !currentDetailKey) return
    if (!force && currentDetail) return

    const targetKey = currentDetailKey
    setLoadingDetailKey(targetKey)
    setDetailError('')

    try {
      const data = await api('/ai/interview-prep/detail', {
        method: 'POST',
        body: {
          applicationId: application.id,
          resumeId: selectedResumeId,
          question: currentQuestion.question,
          category: currentQuestion.category,
        },
      })
      setDetailCache(prev => ({ ...prev, [targetKey]: data }))
    } catch (err) {
      setDetailError(err.message || 'Could not load detailed explanation. Try again.')
    } finally {
      setLoadingDetailKey(prev => (prev === targetKey ? null : prev))
    }
  }

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-ink/40 backdrop-blur-sm flex items-center justify-center p-3 md:p-6"
    >
      <div
        onClick={event => event.stopPropagation()}
        className="bg-paper border border-border w-[94vw] max-w-6xl h-[88vh] flex flex-col"
      >
        <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-border shrink-0">
          <div>
            <h2 className="font-serif text-xl text-ink">Interview prep</h2>
            <p className="text-xs text-warmgray mt-0.5">
              {application.role} · {application.company}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close interview prep"
            className="text-sm text-warmgray hover:text-ink px-2 py-1"
          >
            ✕
          </button>
        </div>

        <div className="px-6 py-3.5 border-b border-border flex flex-wrap items-center justify-between gap-3 shrink-0 bg-card">
          <div className="flex flex-wrap items-center gap-2">
            {categories.map(category => {
              const isActive = activeCategory === category
              const isCached = Boolean(cache[category])
              return (
                <button
                  key={category}
                  type="button"
                  disabled={loading}
                  onClick={() => loadCategory(category)}
                  className={`text-xs px-3.5 py-1.5 border transition-colors disabled:opacity-50 ${
                    isActive
                      ? 'bg-accent text-paper border-accent'
                      : 'bg-paper text-ink border-border hover:border-ink'
                  }`}
                >
                  {category}{isCached && !isActive ? ' •' : ''}
                </button>
              )
            })}
          </div>

          <div className="flex items-center gap-3">
            {activeCategory && questions.length > 0 && !loading && (
              <button
                type="button"
                onClick={() => loadCategory(activeCategory, true)}
                className="text-xs text-accent hover:underline"
              >
                Regenerate {activeCategory.toLowerCase()}
              </button>
            )}

            {resumeVersions.length > 1 && (
              <select
                value={selectedResumeId}
                onChange={handleResumeChange}
                disabled={loading}
                className="text-xs border border-border bg-paper text-ink px-2.5 py-1.5 focus:outline-none focus:border-accent"
              >
                {resumeVersions.map(version => (
                  <option key={version.id} value={version.id}>
                    {version.name}
                  </option>
                ))}
              </select>
            )}
          </div>
        </div>

        <div className="flex-1 min-h-0 flex flex-col md:flex-row overflow-y-auto md:overflow-hidden">
          {!activeCategory && (
            <div className="flex-1 flex items-center justify-center p-8 text-center">
              <div className="max-w-md">
                <p className="font-serif text-lg text-ink">Pick a focus area to start</p>
                <p className="text-sm text-warmgray mt-2">
                  Choose Technical, Project, Behavioural, or Mixed above to generate questions grounded in your resume and this job description.
                </p>
              </div>
            </div>
          )}

          {loading && (
            <div className="flex-1 flex items-center justify-center p-8">
              <p className="text-sm text-warmgray">
                Generating {activeCategory.toLowerCase()} questions...
              </p>
            </div>
          )}

          {!loading && error && (
            <div className="flex-1 flex items-center justify-center p-8 text-center">
              <div className="space-y-3">
                <p className="text-sm text-status-rejected-text">{error}</p>
                <button
                  type="button"
                  onClick={() => loadCategory(activeCategory, true)}
                  className="text-xs px-3.5 py-1.5 border border-border text-ink hover:border-ink"
                >
                  Try again
                </button>
              </div>
            </div>
          )}

          {!loading && !error && activeCategory && questions.length > 0 && (
            <>
              <div className="md:w-[40%] border-b md:border-b-0 md:border-r border-border md:overflow-y-auto p-4 space-y-2 bg-card/50">
                <div className="text-[11px] uppercase tracking-wider text-warmgray px-1 pb-1">
                  {questions.length} {activeCategory.toLowerCase()} questions
                </div>
                {questions.map((item, index) => {
                  const isSelected = selectedIndex === index
                  const hasDetail = Boolean(detailCache[`${activeCategory}:${index}`])
                  return (
                    <button
                      key={index}
                      type="button"
                      onClick={() => {
                        setSelectedIndex(index)
                        setDetailError('')
                      }}
                      style={isSelected ? { borderLeft: '3px solid var(--color-accent)' } : undefined}
                      className={`w-full text-left p-4 border transition-colors ${
                        isSelected
                          ? 'bg-paper border-border'
                          : 'bg-card border-border hover:bg-paper'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] uppercase tracking-wider text-warmgray">
                          Q{index + 1} · {item.category}
                        </span>
                        {hasDetail && (
                          <span className="text-[11px] text-accent">Detailed</span>
                        )}
                      </div>
                      <p className="text-sm text-ink mt-1.5 leading-snug">{item.question}</p>
                    </button>
                  )
                })}
              </div>

              {currentQuestion && (
                <div className="md:w-[60%] md:overflow-y-auto p-6 md:p-8">
                  <div className="flex items-start justify-between gap-4">
                    <span className="text-xs uppercase tracking-wider text-warmgray">
                      Question {selectedIndex + 1} · {currentQuestion.category}
                    </span>

                    <button
                      type="button"
                      disabled={isLoadingDetail}
                      onClick={() => handleExplainDetail(Boolean(currentDetail))}
                      className={`text-xs px-3 py-1.5 border transition-colors shrink-0 disabled:opacity-50 ${
                        currentDetail
                          ? 'border-border text-warmgray hover:border-ink hover:text-ink'
                          : 'border-accent text-accent hover:bg-accent hover:text-paper'
                      }`}
                    >
                      {isLoadingDetail
                        ? 'Explaining...'
                        : currentDetail
                          ? 'Refresh detail'
                          : 'Explain in detail'}
                    </button>
                  </div>

                  <h3 className="font-serif text-xl text-ink mt-3 leading-snug">
                    {currentQuestion.question}
                  </h3>

                  {currentQuestion.whyAsked && (
                    <div className="mt-5">
                      <div className="text-xs uppercase tracking-wider text-warmgray">
                        What they're testing
                      </div>
                      <p className="text-sm text-ink mt-1.5 leading-relaxed">
                        {currentQuestion.whyAsked}
                      </p>
                    </div>
                  )}

                  {currentQuestion.talkingPoints.length > 0 && (
                    <div className="mt-5">
                      <div className="text-xs uppercase tracking-wider text-warmgray">
                        Talking points from your resume
                      </div>
                      <ul className="list-disc pl-5 space-y-2 text-sm text-ink mt-2 leading-relaxed">
                        {currentQuestion.talkingPoints.map((point, i) => (
                          <li key={i}>{point}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {detailError && (
                    <div className="mt-6 pt-5 border-t border-border">
                      <p className="text-sm text-status-rejected-text">{detailError}</p>
                    </div>
                  )}

                  {isLoadingDetail && !currentDetail && (
                    <div className="mt-6 pt-5 border-t border-border">
                      <p className="text-sm text-warmgray">Writing a detailed breakdown...</p>
                    </div>
                  )}

                  {currentDetail && (
                    <div className="mt-6 pt-6 border-t border-border space-y-5">
                      {currentDetail.howToAnswer && (
                        <div>
                          <div className="text-xs uppercase tracking-wider text-warmgray">
                            How to structure your answer
                          </div>
                          <p className="text-sm text-ink mt-1.5 leading-relaxed">
                            {currentDetail.howToAnswer}
                          </p>
                        </div>
                      )}

                      {currentDetail.sampleAnswer && (
                        <div>
                          <div className="text-xs uppercase tracking-wider text-warmgray">
                            Sample answer
                          </div>
                          <div
                            className="bg-card border border-border p-4 mt-2 text-sm text-ink leading-relaxed"
                            style={{ borderLeft: '3px solid var(--color-accent)' }}
                          >
                            {currentDetail.sampleAnswer}
                          </div>
                        </div>
                      )}

                      {currentDetail.followUps.length > 0 && (
                        <div>
                          <div className="text-xs uppercase tracking-wider text-warmgray">
                            Likely follow-ups
                          </div>
                          <ul className="list-disc pl-5 space-y-1.5 text-sm text-ink mt-2 leading-relaxed">
                            {currentDetail.followUps.map((followUp, i) => (
                              <li key={i}>{followUp}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}

export default InterviewPrepModal