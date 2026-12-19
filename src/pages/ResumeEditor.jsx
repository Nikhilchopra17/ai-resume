import { useState, useEffect } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { useAppData } from '../context/AppContext'
import {
  RESUME_TEMPLATES,
  RESUME_FONTS,
  SECTION_LABELS,
  getSectionOrder,
} from '../components/templates/resumeConfig'
import {
  SummaryEditor,
  SkillsEditor,
  ExperienceEditor,
  ProjectsEditor,
  EducationEditor,
} from '../components/resume/SectionEditors'

function ResumeEditor() {
  const { resumeVersions, baseResumeId, getResumeContent, updateResume } = useAppData()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const resumeId = searchParams.get('id') || baseResumeId
  const activeVersion = resumeVersions.find(item => String(item.id) === resumeId)

  const [resumeData, setResumeData] = useState(null)
  const [template, setTemplate] = useState('standard')
  const [font, setFont] = useState('sans')
  const [saved, setSaved] = useState(false)
  const [draggedSection, setDraggedSection] = useState(null)

  useEffect(() => {
    const content = getResumeContent(resumeId)
    if (content) {
      const cloned = structuredClone(content)
      cloned.sectionOrder = getSectionOrder(cloned.sectionOrder)
      cloned.projects = cloned.projects || []
      cloned.education = cloned.education || []
      cloned.experience = cloned.experience || []
      cloned.skills = cloned.skills || []
      setResumeData(cloned)

      const validTemplate = RESUME_TEMPLATES.some(item => item.id === activeVersion?.template)
        ? activeVersion.template
        : 'standard'
      setTemplate(validTemplate)
      setFont(activeVersion?.font || 'sans')
    }
  }, [resumeId, getResumeContent, activeVersion])

  if (!resumeData) return <p className="text-warmgray">Resume not found.</p>

  const updateField = (field, value) => {
    setResumeData(prev => ({ ...prev, [field]: value }))
  }

  const handleSave = async () => {
    try {
      await updateResume(resumeId, { content: resumeData, template, font })
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
      return true
    } catch (err) {
      alert(err.message)
      return false
    }
  }

  const moveSection = (fromIndex, toIndex) => {
    if (toIndex < 0 || toIndex >= resumeData.sectionOrder.length || fromIndex === toIndex) return
    const nextOrder = [...resumeData.sectionOrder]
    const [moved] = nextOrder.splice(fromIndex, 1)
    nextOrder.splice(toIndex, 0, moved)
    updateField('sectionOrder', nextOrder)
  }

  const renderSectionBody = sectionKey => {
    switch (sectionKey) {
      case 'summary':
        return <SummaryEditor value={resumeData.summary} onChange={val => updateField('summary', val)} />
      case 'skills':
        return <SkillsEditor skills={resumeData.skills} onChange={val => updateField('skills', val)} />
      case 'experience':
        return <ExperienceEditor items={resumeData.experience} onChange={val => updateField('experience', val)} />
      case 'projects':
        return <ProjectsEditor items={resumeData.projects} onChange={val => updateField('projects', val)} />
      case 'education':
        return <EducationEditor items={resumeData.education} onChange={val => updateField('education', val)} />
      default:
        return null
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <button onClick={() => navigate('/resume')} className="text-xs text-warmgray hover:text-ink">
            ← Back to resumes
          </button>
          <h1 className="font-serif text-2xl text-ink">{activeVersion?.name || 'Resume Editor'}</h1>
        </div>
        <div className="flex items-center gap-3">
          {saved && <span className="text-xs text-status-offer-text font-medium">✓ Saved</span>}
          <button onClick={handleSave} className="text-sm px-4 py-1.5 border border-border text-ink hover:border-ink">
            Save
          </button>
          <button
            onClick={async () => {
              const ok = await handleSave()
              if (ok) navigate(`/resume/preview?id=${resumeId}`)
            }}
            className="text-sm px-4 py-1.5 bg-accent text-paper hover:opacity-90"
          >
            Preview
          </button>
        </div>
      </div>

      {/* Layout & Font Controls */}
      <div className="bg-card border border-border p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-warmgray mr-1 font-medium">Layout:</span>
          {RESUME_TEMPLATES.map(item => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTemplate(item.id)}
              className={`text-xs px-3 py-1 border transition-colors ${
                template === item.id ? 'border-accent bg-accent text-paper' : 'border-border text-ink hover:border-ink'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-warmgray mr-1 font-medium">Font:</span>
          {RESUME_FONTS.map(item => (
            <button
              key={item.id}
              type="button"
              onClick={() => setFont(item.id)}
              className={`text-xs px-3 py-1 border transition-colors ${
                font === item.id ? 'border-accent bg-accent text-paper' : 'border-border text-ink hover:border-ink'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Contact Header */}
      <div className="bg-card border border-border p-5">
        <h2 className="font-serif text-base text-ink mb-3">Header & Contact</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            value={resumeData.name || ''}
            onChange={event => updateField('name', event.target.value)}
            placeholder="Full Name"
            className="border border-border p-2 text-sm bg-card text-ink"
          />
          <input
            value={resumeData.title || ''}
            onChange={event => updateField('title', event.target.value)}
            placeholder="Role Title (optional)"
            className="border border-border p-2 text-sm bg-card text-ink"
          />
          <input
            value={resumeData.location || ''}
            onChange={event => updateField('location', event.target.value)}
            placeholder="Location (e.g. Jaipur, India)"
            className="border border-border p-2 text-sm bg-card text-ink"
          />
          <input
            value={resumeData.email || ''}
            onChange={event => updateField('email', event.target.value)}
            placeholder="Email"
            className="border border-border p-2 text-sm bg-card text-ink"
          />
          <input
            value={resumeData.phone || ''}
            onChange={event => updateField('phone', event.target.value)}
            placeholder="Phone (e.g. +91 90000 00000)"
            className="border border-border p-2 text-sm bg-card text-ink"
          />
          <input
            value={resumeData.website || ''}
            onChange={event => updateField('website', event.target.value)}
            placeholder="GitHub / Portfolio (e.g. github.com/username)"
            className="border border-border p-2 text-sm bg-card text-ink"
          />
        </div>
      </div>

      {/* Draggable Resume Sections */}
      <div className="space-y-4">
        <p className="text-xs text-warmgray">
          Drag any section card (or use the arrows) to reorder how sections appear on your resume.
        </p>

        {resumeData.sectionOrder.map((sectionKey, index) => (
          <div
            key={sectionKey}
            draggable
            onDragStart={() => setDraggedSection(index)}
            onDragOver={event => event.preventDefault()}
            onDrop={() => {
              if (draggedSection !== null) moveSection(draggedSection, index)
              setDraggedSection(null)
            }}
            onDragEnd={() => setDraggedSection(null)}
            className={`bg-card border p-5 transition-opacity ${
              draggedSection === index ? 'border-accent opacity-60' : 'border-border'
            }`}
          >
            <div className="flex items-center justify-between mb-3 pb-2 border-b border-border">
              <div className="flex items-center gap-2">
                <span className="cursor-grab text-warmgray font-mono text-sm select-none" title="Drag to reorder">
                  ⠿
                </span>
                <h2 className="font-serif text-base text-ink">{SECTION_LABELS[sectionKey]}</h2>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={index === 0}
                  onClick={() => moveSection(index, index - 1)}
                  className="text-xs px-2 py-0.5 border border-border text-warmgray hover:text-ink disabled:opacity-30"
                >
                  ↑
                </button>
                <button
                  type="button"
                  disabled={index === resumeData.sectionOrder.length - 1}
                  onClick={() => moveSection(index, index + 1)}
                  className="text-xs px-2 py-0.5 border border-border text-warmgray hover:text-ink disabled:opacity-30"
                >
                  ↓
                </button>
              </div>
            </div>

            {renderSectionBody(sectionKey)}
          </div>
        ))}
      </div>
    </div>
  )
}

export default ResumeEditor