import { useState, useEffect } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { useAppData } from '../context/AppContext'
import { resumeTemplateRegistry } from '../components/templates'
import { RESUME_TEMPLATES, RESUME_FONTS } from '../components/templates/resumeConfig'

function ResumePreview() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { resumeVersions, baseResumeId, getResumeContent } = useAppData()

  const resumeId = searchParams.get('id') || baseResumeId
  const activeVersion = resumeVersions.find(item => String(item.id) === resumeId)
  const resumeDetails = getResumeContent(resumeId)

  const [activeTemplate, setActiveTemplate] = useState('standard')
  const [activeFont, setActiveFont] = useState('sans')

  useEffect(() => {
    if (!activeVersion) return
    const validTemplate = RESUME_TEMPLATES.some(item => item.id === activeVersion.template)
      ? activeVersion.template
      : 'standard'
    setActiveTemplate(validTemplate)
    setActiveFont(activeVersion.font || 'sans')
  }, [activeVersion])

  if (!resumeDetails) {
    return <p className="text-warmgray">Resume not found.</p>
  }

  const ActiveTemplateComponent =
    resumeTemplateRegistry[activeTemplate] || resumeTemplateRegistry.standard

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6 no-print">
        <button
          onClick={() => navigate(-1)}
          className="text-xs text-warmgray hover:text-ink transition-colors cursor-pointer"
        >
          ← Back to editor
        </button>

        <div className="flex flex-wrap gap-2 items-center">
          {RESUME_TEMPLATES.map(template => (
            <button
              key={template.id}
              onClick={() => setActiveTemplate(template.id)}
              className={`text-xs px-2.5 py-1 border transition-colors cursor-pointer ${
                activeTemplate === template.id
                  ? 'border-accent bg-accent text-paper'
                  : 'border-border text-ink hover:border-ink'
              }`}
            >
              {template.label}
            </button>
          ))}

          <select
            value={activeFont}
            onChange={event => setActiveFont(event.target.value)}
            className="text-xs px-2 py-1 border border-border bg-card text-ink focus:outline-none focus:border-accent"
          >
            {RESUME_FONTS.map(font => (
              <option key={font.id} value={font.id}>
                Font: {font.label}
              </option>
            ))}
          </select>

          <button
            onClick={() => window.print()}
            className="text-xs px-3 py-1 bg-accent text-paper ml-1 hover:opacity-90 transition-opacity cursor-pointer"
          >
            Print / PDF
          </button>
        </div>
      </div>

      <div className="border border-border max-w-3xl mx-auto print-document shadow-xs">
        <ActiveTemplateComponent data={resumeDetails} font={activeFont} />
      </div>
    </div>
  )
}

export default ResumePreview