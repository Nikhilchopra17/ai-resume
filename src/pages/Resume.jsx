import { useNavigate } from 'react-router-dom'
import { useAppData } from '../context/AppContext'

function Resume() {
  const { resumeVersions } = useAppData()
  const navigate = useNavigate()

  const baseResume = resumeVersions.find(resume => resume.isBase)
  const tailoredResumes = resumeVersions.filter(resume => !resume.isBase)

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <h1 className="font-serif text-2xl text-ink">Resume</h1>
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/resume/compare')}
            className="text-sm px-4 py-2 border border-border text-warmgray hover:border-ink hover:text-ink transition-colors"
          >
            Compare versions
          </button>
          <button
            data-tour="create-base"
            onClick={() => navigate('/resume/editor')}
            className="text-sm px-4 py-2 border border-accent text-accent hover:bg-accent hover:text-paper transition-colors"
          >
            New version
          </button>
        </div>
      </div>

      {baseResume && (
        <div
          data-tour="base-resume"
          onClick={() => navigate(`/resume/editor?id=${baseResume.id}`)}
          className="bg-card border border-border p-5 mb-6 cursor-pointer hover:border-ink hover:shadow-xs transition-all"
        >
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs px-2.5 py-0.5 bg-status-offer-bg text-status-offer-text font-medium inline-block mb-2">
                Active resume
              </span>
              <h2 className="font-serif text-lg text-ink">{baseResume.name}</h2>
            </div>
            <span className="text-sm text-warmgray">
              Updated {formatDate(baseResume.updatedOn)}
            </span>
          </div>
        </div>
      )}

      <h2 className="text-sm text-warmgray mb-3">Tailored versions</h2>
      <div className="bg-card border border-border">
        {tailoredResumes.length === 0 ? (
          <div className="px-5 py-8 text-center text-sm text-warmgray">
            No tailored versions created yet.
          </div>
        ) : (
          tailoredResumes.map(version => (
            <div
              key={version.id}
              onClick={() => navigate(`/resume/editor?id=${version.id}`)}
              className="flex items-center justify-between px-5 py-4 border-b border-border last:border-b-0 hover:bg-paper cursor-pointer transition-colors"
            >
              <div>
                <div className="font-medium text-ink">{version.name}</div>
                <div className="text-sm text-warmgray">{version.tailoredFor}</div>
              </div>
              <span className="text-sm text-warmgray">
                Updated {formatDate(version.updatedOn)}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

function formatDate(dateString) {
  return new Date(dateString).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  })
}

export default Resume