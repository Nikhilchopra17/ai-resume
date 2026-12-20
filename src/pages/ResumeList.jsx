import { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAppData } from '../context/AppContext'
import { api } from '../api'

function ResumeList() {
  const navigate = useNavigate()
  const {
    resumeVersions,
    resumeContent,
    baseResumeId,
    createResume,
    updateResume,
    duplicateResumeVersion,
    deleteResumeVersion,
  } = useAppData()

  const [filter, setFilter] = useState('all')
  const [importing, setImporting] = useState(false)
  const fileInput = useRef(null)

  const resumes = resumeVersions.filter(item => {
    if (filter === 'base') return item.isBase
    if (filter === 'tailored') return !item.isBase
    return true
  })

  const handleImport = async (e) => {
    const file = e.target.files[0]
    e.target.value = ''
    if (!file) return

    setImporting(true)
    try {
      const form = new FormData()
      form.append('resume', file)
      const { content } = await api('/resumes/import', { method: 'POST', body: form })

      const base = resumeContent[baseResumeId]
      const baseIsEmpty = !base?.summary && !base?.experience?.length

      if (baseIsEmpty) {
        if (baseResumeId) {
          await updateResume(baseResumeId, { content })
          navigate(`/resume/edit?id=${baseResumeId}`)
        } else {
          const created = await createResume({ name: 'Base resume', isBase: true, content })
          navigate(`/resume/edit?id=${created._id || created.id}`)
        }
      } else {
        const title = file.name.replace(/\.pdf$/i, '') || 'Imported resume'
        const created = await createResume({ name: title, isBase: false, content })
        navigate(`/resume/edit?id=${created._id || created.id}`)
      }
    } catch (err) {
      alert(err.message)
    } finally {
      setImporting(false)
    }
  }

  const handleClone = async (item) => {
    try {
      const copy = await duplicateResumeVersion(item.id, `${item.name} (Copy)`)
      navigate(`/resume/edit?id=${copy.id}`)
    } catch (err) {
      alert(err.message)
    }
  }

  const handleDelete = async (item) => {
  const message = item.isBase
    ? `"${item.name}" is your base resume. Another resume will become the base. Delete it?`
    : `Are you sure you want to delete "${item.name}"?`
  if (!window.confirm(message)) return

  try {
    await deleteResumeVersion(item.id)
  } catch (err) {
    alert(err.message)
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

          <input
            ref={fileInput}
            type="file"
            accept="application/pdf"
            className="hidden"
            onChange={handleImport}
          />
          <button
            type="button"
            disabled={importing}
            onClick={() => fileInput.current.click()}
            className="text-xs sm:text-sm px-3.5 py-2 border border-border text-ink hover:border-ink hover:bg-card transition-colors cursor-pointer disabled:opacity-60"
          >
            {importing ? 'Importing...' : 'Import PDF'}
          </button>

          <button
            type="button"
            data-tour="create-base"
            onClick={() => navigate(`/resume/edit?id=${baseResumeId}`)}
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
              : resumeVersions.filter(r => (type === 'base' ? r.isBase : !r.isBase)).length}
            )
          </button>
        ))}
      </div>

      {/* Resumes Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {resumes.map(item => (
          <div
            key={item.id}
            className="bg-card border border-border p-5 flex flex-col justify-between hover:border-ink/50 transition-all shadow-2xs group"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <span
                  className={`text-[10px] px-2 py-0.5 border uppercase font-mono tracking-wider ${
                    item.isBase
                      ? 'bg-status-interview-bg text-status-interview-text border-status-interview-text/20 font-semibold'
                      : 'bg-paper text-warmgray border-border'
                  }`}
                >
                  {item.isBase ? 'Base' : 'Tailored'}
                </span>
                <span className="text-[11px] text-warmgray">
                  {item.updatedAt
                    ? `Updated ${new Date(item.updatedAt).toLocaleDateString()}`
                    : 'Recently edited'}
                </span>
              </div>

              <h2 className="font-serif text-base text-ink font-medium group-hover:text-accent transition-colors">
                {item.name}
              </h2>

              <p className="text-xs text-warmgray mt-1 line-clamp-2">
                {item.tailoredFor
                  ? `Tailored for ${item.tailoredFor}`
                  : 'Master base resume containing all core work history and metrics.'}
              </p>
            </div>

            {/* Action Buttons */}
            <div className="mt-5 pt-3 border-t border-border flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => navigate(`/resume/edit?id=${item.id}`)}
                  className="text-ink hover:text-accent font-medium cursor-pointer"
                >
                  Edit
                </button>
                <span className="text-border">|</span>
                <button
                  type="button"
                  onClick={() => navigate(`/resume/preview?id=${item.id}`)}
                  className="text-warmgray hover:text-ink cursor-pointer"
                >
                  Preview
                </button>
                <span className="text-border">|</span>
                <button
                  type="button"
                  onClick={() => handleClone(item)}
                  className="text-warmgray hover:text-ink cursor-pointer"
                >
                  Clone
                </button>
              </div>

                <button
                  type="button"
                  onClick={() => handleDelete(item)}
                  className="text-status-rejected-text hover:underline cursor-pointer text-[11px]"
                >
                  Delete
                </button>
              
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default ResumeList