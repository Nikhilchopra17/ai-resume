import { useState } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { useAppData } from '../context/AppContext'
import { resumeTemplateRegistry } from '../components/templates'

const availableTemplates = ['classic', 'modern', 'minimal', 'technical']

function ResumePreview() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
 const { resumeVersions, baseResumeId, getResumeContent } = useAppData()

 const resumeId = searchParams.get('id') || baseResumeId
  const activeVersion = resumeVersions.find(item => String(item.id) === resumeId)
  const resumeDetails = getResumeContent(resumeId)

  const [activeTemplate, setActiveTemplate] = useState(
    activeVersion?.template || 'classic'
  )

  if (!resumeDetails) {
    return <p className="text-warmgray">Resume not found.</p>
  }

  const ActiveTemplateComponent =
    resumeTemplateRegistry[activeTemplate] || resumeTemplateRegistry.classic

  return (
    <div>
      {/* Top Preview Controls */}
      <div className="flex items-center justify-between mb-6 no-print">
        <button
          onClick={() => navigate(-1)}
          className="text-xs text-warmgray hover:text-ink transition-colors cursor-pointer"
        >
          ← Back to editor
        </button>

        <div className="flex gap-2 items-center">
          {availableTemplates.map(templateKey => (
            <button
              key={templateKey}
              onClick={() => setActiveTemplate(templateKey)}
              className={`text-xs capitalize px-2.5 py-1 border transition-colors cursor-pointer ${
                activeTemplate === templateKey
                  ? 'border-accent bg-accent text-paper'
                  : 'border-border text-ink hover:border-ink'
              }`}
            >
              {templateKey}
            </button>
          ))}
          <button
            onClick={() => window.print()}
            className="text-xs px-3 py-1 bg-accent text-paper ml-2 hover:opacity-90 transition-opacity cursor-pointer"
          >
            Print / PDF
          </button>
        </div>
      </div>

      {/* Render Document Card */}
      <div className="bg-card border border-border max-w-3xl mx-auto print-document shadow-xs">
        <ActiveTemplateComponent data={resumeDetails} />
      </div>
    </div>
  )
}

export default ResumePreview