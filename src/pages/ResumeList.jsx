import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAppData } from '../context/AppContext'

function ResumeList() {
  const navigate = useNavigate()
  const appData = useAppData()

  // Safely extract context functions with common fallbacks
  const resumeVersions = appData.resumeVersions || []
  const deleteHandler = appData.deleteResumeVersion || appData.deleteResume || appData.removeResume
  const duplicateHandler = appData.duplicateResumeVersion || appData.duplicateResume || appData.cloneResume

  const [filter, setFilter] = useState('all')

  const resumes = resumeVersions.filter(item => {
    if (filter === 'base') return item.type === 'base' || item.id === '1' || item.id === 1
    if (filter === 'tailored') return item.type === 'tailored' || (item.id !== '1' && item.id !== 1)
    return true
  })

  const handleEdit = (id) => {
    navigate(`/resume/edit?id=${id}`)
  }

  const handlePreview = (id) => {
    navigate(`/resume/preview?id=${id}`)
  }

  const handleClone = (e, item) => {
    e.stopPropagation()
    if (typeof duplicateHandler === 'function') {
      const copy = duplicateHandler(item.id, `${item.name} (Copy)`)
      if (copy && copy.id) {
        navigate(`/resume/edit?id=${copy.id}`)
      }
    } else {
      console.warn('Duplicate/Clone function not found in AppContext')
    }
  }

  const handleDelete = (e, item) => {
    e.stopPropagation()
    if (window.confirm(`Are you sure you want to delete "${item.name}"?`)) {
      if (typeof deleteHandler === 'function') {
        deleteHandler(item.id)
      } else {
        console.warn('Delete function not found in AppContext')
      }
    }
  }

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl text-ink">All Saved Resumes</h1>
          <p className="text-xs text-warmgray mt-0.5">
            Manage, duplicate, edit, and export your master bases and company-specific versions.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => navigate('/resume/compare')}
            className="text-xs sm:text-sm px-3.5 py-2 border border-border text-ink hover:border-ink hover:bg-card transition-colors cursor-pointer"
          >
            Compare Variants
          </button>
          <button
            type="button"
            onClick={() => navigate('/resume/edit?id=1')}
            className="text-xs sm:text-sm px-4 py-2 border border-accent bg-accent text-paper hover:opacity-90 transition-opacity cursor-pointer font-medium"
          >
            + Create / Edit Base
          </button>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2">
        {['all', 'base', 'tailored'].map(type => (
          <button
            key={type}
            type="button"
            onClick={() => setFilter(type)}
            className={`text-xs px-3.5 py-1.5 border capitalize transition-colors cursor-pointer ${
              filter === type
                ? 'border-accent bg-accent text-paper'
                : 'border-border text-warmgray hover:border-ink hover:text-ink'
            }`}
          >
            {type} (
            {type === 'all'
              ? resumeVersions.length
              : resumeVersions.filter(r =>
                  type === 'base'
                    ? r.type === 'base' || r.id === '1' || r.id === 1
                    : r.type === 'tailored' || (r.id !== '1' && r.id !== 1)
                ).length}
            )
          </button>
        ))}
      </div>

      {/* Resumes Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {resumes.map(item => {
          const isBase = item.type === 'base' || item.id === '1' || item.id === 1

          return (
            <div
              key={item.id}
              className="bg-card border border-border p-5 flex flex-col justify-between hover:border-ink/50 transition-all shadow-2xs group"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span
                    className={`text-[10px] px-2 py-0.5 border uppercase font-mono tracking-wider ${
                      isBase
                        ? 'bg-status-interview-bg text-status-interview-text border-status-interview-text/20 font-semibold'
                        : 'bg-paper text-warmgray border-border'
                    }`}
                  >
                    {isBase ? 'Base' : 'Tailored'}
                  </span>
                  <span className="text-[11px] text-warmgray">
                    {item.updatedAt ? `Updated ${item.updatedAt}` : 'Recently edited'}
                  </span>
                </div>

                <h2 className="font-serif text-base text-ink font-medium group-hover:text-accent transition-colors">
                  {item.name}
                </h2>

                <p className="text-xs text-warmgray mt-1 line-clamp-2">
                  {item.targetRole
                    ? `Optimized for ${item.targetRole}`
                    : 'Master base resume containing all core work history and metrics.'}
                </p>
              </div>

              {/* Action Buttons */}
              <div className="mt-5 pt-3 border-t border-border flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleEdit(item.id)}
                    className="text-ink hover:text-accent font-medium cursor-pointer"
                  >
                    Edit
                  </button>
                  <span className="text-border">|</span>
                  <button
                    type="button"
                    onClick={() => handlePreview(item.id)}
                    className="text-warmgray hover:text-ink cursor-pointer"
                  >
                    Preview
                  </button>
                  <span className="text-border">|</span>
                  <button
                    type="button"
                    onClick={(e) => handleClone(e, item)}
                    className="text-warmgray hover:text-ink cursor-pointer"
                  >
                    Clone
                  </button>
                </div>

                {!isBase && (
                  <button
                    type="button"
                    onClick={(e) => handleDelete(e, item)}
                    className="text-status-rejected-text hover:underline cursor-pointer text-[11px]"
                  >
                    Delete
                  </button>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default ResumeList