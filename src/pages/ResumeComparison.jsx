import { useSearchParams, useNavigate } from 'react-router-dom'
import { useAppData } from '../context/AppContext'

function ResumeComparison() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { resumeVersions, getResumeContent } = useAppData()

  const leftId = searchParams.get('left') || resumeVersions[0]?.id
const rightId = searchParams.get('right') || resumeVersions[1]?.id

  const left = getResumeContent(leftId)
  const right = getResumeContent(rightId)
  const leftVersion = resumeVersions.find(r => String(r.id) === leftId)
  const rightVersion = resumeVersions.find(r => String(r.id) === rightId)

  const setLeft = (id) => navigate(`/resume/compare?left=${id}&right=${rightId}`)
  const setRight = (id) => navigate(`/resume/compare?left=${leftId}&right=${id}`)

  if (!left || !right) {
    return <p className="text-warmgray">Missing resume data to compare.</p>
  }

  return (
    <div>
      <button onClick={() => navigate('/resume')} className="text-sm text-warmgray hover:text-ink mb-6">
        ← Back to resume
      </button>

      <h1 className="font-serif text-2xl text-ink mb-6">Compare versions</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <VersionPicker
          versions={resumeVersions}
          selected={leftId}
          onChange={setLeft}
        />
        <VersionPicker
          versions={resumeVersions}
          selected={rightId}
          onChange={setRight}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <ResumeColumn data={left} label={leftVersion?.name} />
        <ResumeColumn data={right} label={rightVersion?.name} />
      </div>
    </div>
  )
}

function VersionPicker({ versions, selected, onChange }) {
  return (
    <select
      value={selected}
      onChange={e => onChange(e.target.value)}
      className="w-full border border-border px-3 py-2 text-sm bg-card focus:outline-none focus:border-accent"
    >
      {versions.map(v => (
        <option key={v.id} value={v.id}>{v.name}</option>
      ))}
    </select>
  )
}

function ResumeColumn({ data, label }) {
  return (
    <div className="bg-card border border-border p-6">
      <div className="text-xs text-warmgray mb-3">{label}</div>
      <p className="text-sm text-ink leading-relaxed mb-5">{data.summary}</p>

      <h3 className="font-serif text-sm text-warmgray uppercase border-b border-border pb-2 mb-3">
        Experience
      </h3>
      {data.experience.map((exp, i) => (
        <div key={i} className="mb-4 last:mb-0">
          <div className="text-sm font-medium text-ink">{exp.role} · {exp.company}</div>
          <ul className="mt-1 space-y-1">
            {exp.bullets.map((b, j) => (
              <li key={j} className="text-sm text-ink flex gap-2">
                <span className="text-warmgray">—</span>
                <span>{b}</span>
              </li>
            ))}
          </ul>
        </div>
      ))}

      <h3 className="font-serif text-sm text-warmgray uppercase border-b border-border pb-2 mb-3 mt-5">
        Skills
      </h3>
      <div className="flex flex-wrap gap-2">
        {data.skills.map((skill, i) => (
          <span key={i} className="text-xs px-2.5 py-1 bg-status-interview-bg text-status-interview-text">
            {skill}
          </span>
        ))}
      </div>
    </div>
  )
}

export default ResumeComparison