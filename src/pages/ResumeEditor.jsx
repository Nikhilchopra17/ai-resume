import { useState, useEffect } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { useAppData } from '../context/AppContext'

const templates = [
  { id: 'classic', label: 'Classic' },
  { id: 'modern', label: 'Modern Split' },
  { id: 'minimal', label: 'Minimal' },
  { id: 'technical', label: 'Technical' },
]

function ResumeEditor() {
  const { resumeVersions, setResumeVersions, getResumeContent, updateResumeContent } = useAppData()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const resumeId = searchParams.get('id') || '1'
  const activeVersion = resumeVersions.find(item => String(item.id) === resumeId)

  const [resumeData, setResumeData] = useState(null)
  const [template, setTemplate] = useState('classic')
  const [skillInput, setSkillInput] = useState('')
  const [saved, setSaved] = useState(false)
  const [dragIndex, setDragIndex] = useState(null)

  useEffect(() => {
    const content = getResumeContent(resumeId)
    if (content) {
      setResumeData(structuredClone(content))
      setTemplate(activeVersion?.template || 'classic')
    }
  }, [resumeId, getResumeContent, activeVersion])

  if (!resumeData) return <p className="text-warmgray">Resume not found.</p>

  const updateField = (field, value) => setResumeData(prev => ({ ...prev, [field]: value }))

  const handleSave = () => {
    updateResumeContent(resumeId, resumeData)
    setResumeVersions(prev =>
      prev.map(v => (String(v.id) === String(resumeId) ? { ...v, template } : v))
    )
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  // Reorder utility for drag and drop
  const reorderList = (listKey, sourceIndex, targetIndex) => {
    const nextList = [...resumeData[listKey]]
    const [moved] = nextList.splice(sourceIndex, 1)
    nextList.splice(targetIndex, 0, moved)
    setResumeData(prev => ({ ...prev, [listKey]: nextList }))
    setDragIndex(null)
  }

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <button onClick={() => navigate('/resume')} className="text-xs text-warmgray hover:text-ink">
            ← Back to resume
          </button>
          <h1 className="font-serif text-2xl text-ink">{activeVersion?.name || 'Resume Editor'}</h1>
        </div>
        <div className="flex items-center gap-3">
          {saved && <span className="text-xs text-status-offer-text font-medium">✓ Saved</span>}
          <button onClick={handleSave} className="text-sm px-4 py-1.5 border border-border text-ink hover:border-ink">
            Save
          </button>
          <button
            onClick={() => { handleSave(); navigate(`/resume/preview?id=${resumeId}`) }}
            className="text-sm px-4 py-1.5 bg-accent text-paper"
          >
            Preview
          </button>
        </div>
      </div>

      {/* Template Selector */}
      <div className="bg-card border border-border p-4 flex flex-wrap items-center gap-2">
        <span className="text-xs text-warmgray mr-2 font-medium">Template:</span>
        {templates.map(item => (
          <button
            key={item.id}
            onClick={() => setTemplate(item.id)}
            className={`text-xs px-3 py-1 border transition-colors ${
              template === item.id ? 'border-accent bg-accent text-paper' : 'border-border text-ink hover:border-ink'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Basic Contact Info */}
      <div className="bg-card border border-border p-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
        <input
          value={resumeData.name || ''}
          onChange={e => updateField('name', e.target.value)}
          placeholder="Full Name"
          className="border border-border p-2 text-sm bg-card"
        />
        <input
          value={resumeData.title || ''}
          onChange={e => updateField('title', e.target.value)}
          placeholder="Professional Title"
          className="border border-border p-2 text-sm bg-card"
        />
        <input
          value={resumeData.email || ''}
          onChange={e => updateField('email', e.target.value)}
          placeholder="Email"
          className="border border-border p-2 text-sm bg-card"
        />
        <input
          value={resumeData.location || ''}
          onChange={e => updateField('location', e.target.value)}
          placeholder="Location"
          className="border border-border p-2 text-sm bg-card"
        />
      </div>

      {/* Summary */}
      <div className="bg-card border border-border p-5">
        <h2 className="font-serif text-base text-ink mb-2">Summary</h2>
        <textarea
          value={resumeData.summary || ''}
          onChange={e => updateField('summary', e.target.value)}
          rows={3}
          className="w-full border border-border p-2 text-sm bg-card"
        />
      </div>

      {/* Experience Section with Drag & Drop */}
      <div className="bg-card border border-border p-5">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-serif text-base text-ink">Experience</h2>
          <button
            onClick={() => updateField('experience', [...resumeData.experience, { role: '', company: '', period: '', bullets: [''] }])}
            className="text-xs px-2.5 py-1 border border-border hover:border-ink"
          >
            + Add Position
          </button>
        </div>

        <div className="space-y-4">
          {resumeData.experience?.map((item, index) => (
            <div
              key={index}
              draggable
              onDragStart={() => setDragIndex(index)}
              onDragOver={e => e.preventDefault()}
              onDrop={() => reorderList('experience', dragIndex, index)}
              className="p-4 border border-border bg-paper/60 space-y-3 cursor-default"
            >
              <div className="flex items-center justify-between">
                <span className="cursor-grab text-warmgray text-xs font-mono select-none">⠿ Drag Position</span>
                {resumeData.experience.length > 1 && (
                  <button
                    onClick={() => updateField('experience', resumeData.experience.filter((_, i) => i !== index))}
                    className="text-xs text-status-rejected-text hover:underline"
                  >
                    Delete
                  </button>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input
                  value={item.role}
                  onChange={e => {
                    const list = [...resumeData.experience]
                    list[index].role = e.target.value
                    updateField('experience', list)
                  }}
                  placeholder="Role"
                  className="border border-border p-1.5 text-sm bg-card"
                />
                <input
                  value={item.company}
                  onChange={e => {
                    const list = [...resumeData.experience]
                    list[index].company = e.target.value
                    updateField('experience', list)
                  }}
                  placeholder="Company"
                  className="border border-border p-1.5 text-sm bg-card"
                />
                <input
                  value={item.period}
                  onChange={e => {
                    const list = [...resumeData.experience]
                    list[index].period = e.target.value
                    updateField('experience', list)
                  }}
                  placeholder="Period"
                  className="border border-border p-1.5 text-sm bg-card"
                />
              </div>

              {/* Bullet points */}
              <div className="space-y-1.5">
                {item.bullets.map((bullet, bulletIndex) => (
                  <div key={bulletIndex} className="flex gap-2">
                    <input
                      value={bullet}
                      onChange={e => {
                        const list = [...resumeData.experience]
                        list[index].bullets[bulletIndex] = e.target.value
                        updateField('experience', list)
                      }}
                      placeholder="Bullet point achievement"
                      className="flex-1 border border-border p-1 text-sm bg-card"
                    />
                    {item.bullets.length > 1 && (
                      <button
                        onClick={() => {
                          const list = [...resumeData.experience]
                          list[index].bullets = list[index].bullets.filter((_, i) => i !== bulletIndex)
                          updateField('experience', list)
                        }}
                        className="text-xs text-warmgray hover:text-status-rejected-text px-1"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                ))}
                <button
                  onClick={() => {
                    const list = [...resumeData.experience]
                    list[index].bullets.push('')
                    updateField('experience', list)
                  }}
                  className="text-xs text-accent hover:underline"
                >
                  + Add bullet
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Skills */}
      <div className="bg-card border border-border p-5">
        <h2 className="font-serif text-base text-ink mb-3">Skills</h2>
        <div className="flex flex-wrap gap-2 mb-3">
          {resumeData.skills?.map((skill, index) => (
            <span key={index} className="text-xs px-2.5 py-1 bg-status-interview-bg text-status-interview-text flex items-center gap-1">
              {skill}
              <button
                onClick={() => updateField('skills', resumeData.skills.filter((_, i) => i !== index))}
                className="font-bold hover:opacity-75"
              >
                ×
              </button>
            </span>
          ))}
        </div>
        <form
          onSubmit={e => {
            e.preventDefault()
            if (!skillInput.trim() || resumeData.skills?.includes(skillInput.trim())) return
            updateField('skills', [...(resumeData.skills || []), skillInput.trim()])
            setSkillInput('')
          }}
          className="flex gap-2 max-w-xs"
        >
          <input
            value={skillInput}
            onChange={e => setSkillInput(e.target.value)}
            placeholder="Add new skill..."
            className="flex-1 border border-border p-1.5 text-xs bg-card"
          />
          <button type="submit" className="text-xs px-3 border border-border hover:border-ink">
            Add
          </button>
        </form>
      </div>
    </div>
  )
}

export default ResumeEditor