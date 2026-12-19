import { useState } from 'react'

export function SummaryEditor({ value, onChange }) {
  return (
    <textarea
      value={value || ''}
      onChange={event => onChange(event.target.value)}
      rows={3}
      placeholder="2-3 lines on your stack, focus, and what you build..."
      className="w-full border border-border p-2 text-sm bg-card text-ink focus:outline-none focus:border-accent"
    />
  )
}

export function SkillsEditor({ skills = [], onChange }) {
  const [skillInput, setSkillInput] = useState('')

  const handleAdd = event => {
    event.preventDefault()
    const cleaned = skillInput.trim()
    if (!cleaned || skills.includes(cleaned)) return
    onChange([...skills, cleaned])
    setSkillInput('')
  }

  return (
    <div className="space-y-3">
      <p className="text-xs text-warmgray">
        Tip: Group skills with a colon like <span className="text-ink">Frontend: React, Tailwind CSS</span> to bold the category label.
      </p>

      <div className="space-y-2">
        {skills.map((skill, index) => (
          <div key={index} className="flex gap-2 items-center">
            <input
              value={skill}
              onChange={event =>
                onChange(skills.map((item, idx) => (idx === index ? event.target.value : item)))
              }
              className="flex-1 border border-border px-2.5 py-1.5 text-sm bg-paper/60 text-ink focus:outline-none focus:border-accent"
            />
            <button
              type="button"
              onClick={() => onChange(skills.filter((_, idx) => idx !== index))}
              className="text-xs text-warmgray hover:text-status-rejected-text px-2 py-1"
            >
              ✕
            </button>
          </div>
        ))}
      </div>

      <form onSubmit={handleAdd} className="flex gap-2">
        <input
          value={skillInput}
          onChange={event => setSkillInput(event.target.value)}
          placeholder="e.g. Backend: Node.js, Express, MongoDB"
          className="flex-1 border border-border px-2.5 py-1.5 text-sm bg-card text-ink focus:outline-none focus:border-accent"
        />
        <button
          type="submit"
          className="text-xs px-3 py-1.5 border border-border text-ink hover:border-ink"
        >
          + Add line
        </button>
      </form>
    </div>
  )
}

export function ExperienceEditor({ items = [], onChange }) {
  const updateItem = (index, changes) => {
    onChange(items.map((item, idx) => (idx === index ? { ...item, ...changes } : item)))
  }

  return (
    <div className="space-y-4">
      {items.map((item, index) => (
        <div key={index} className="p-4 border border-border bg-paper/60 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs text-warmgray">Position {index + 1}</span>
            <button
              type="button"
              onClick={() => onChange(items.filter((_, idx) => idx !== index))}
              className="text-xs text-status-rejected-text hover:underline"
            >
              Delete
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <input
              value={item.role || ''}
              onChange={event => updateItem(index, { role: event.target.value })}
              placeholder="Role"
              className="border border-border p-1.5 text-sm bg-card text-ink"
            />
            <input
              value={item.company || ''}
              onChange={event => updateItem(index, { company: event.target.value })}
              placeholder="Company"
              className="border border-border p-1.5 text-sm bg-card text-ink"
            />
            <input
              value={item.period || ''}
              onChange={event => updateItem(index, { period: event.target.value })}
              placeholder="e.g. Jun 2025 - Sep 2025"
              className="border border-border p-1.5 text-sm bg-card text-ink"
            />
          </div>

          <div className="space-y-1.5">
            {(item.bullets || ['']).map((bullet, bulletIndex) => (
              <div key={bulletIndex} className="flex gap-2">
                <input
                  value={bullet}
                  onChange={event => {
                    const nextBullets = item.bullets.map((text, idx) =>
                      idx === bulletIndex ? event.target.value : text
                    )
                    updateItem(index, { bullets: nextBullets })
                  }}
                  placeholder="Bullet point achievement"
                  className="flex-1 border border-border p-1.5 text-sm bg-card text-ink"
                />
                {item.bullets.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      updateItem(index, {
                        bullets: item.bullets.filter((_, idx) => idx !== bulletIndex),
                      })
                    }
                    className="text-xs text-warmgray hover:text-status-rejected-text px-1"
                  >
                    ✕
                  </button>
                )}
              </div>
            ))}
            <button
              type="button"
              onClick={() => updateItem(index, { bullets: [...(item.bullets || []), ''] })}
              className="text-xs text-accent hover:underline"
            >
              + Add bullet
            </button>
          </div>
        </div>
      ))}

      <button
        type="button"
        onClick={() => onChange([...items, { role: '', company: '', period: '', bullets: [''] }])}
        className="text-xs px-3 py-1.5 border border-border text-ink hover:border-ink"
      >
        + Add position
      </button>
    </div>
  )
}

export function ProjectsEditor({ items = [], onChange }) {
  const updateItem = (index, changes) => {
    onChange(items.map((item, idx) => (idx === index ? { ...item, ...changes } : item)))
  }

  return (
    <div className="space-y-4">
      {items.map((project, index) => (
        <div key={index} className="p-4 border border-border bg-paper/60 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs text-warmgray">Project {index + 1}</span>
            <button
              type="button"
              onClick={() => onChange(items.filter((_, idx) => idx !== index))}
              className="text-xs text-status-rejected-text hover:underline"
            >
              Delete
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <input
              value={project.name || ''}
              onChange={event => updateItem(index, { name: event.target.value })}
              placeholder="Project Name (e.g. Tailorsume (MERN))"
              className="border border-border p-1.5 text-sm bg-card text-ink"
            />
            <input
              value={project.period || ''}
              onChange={event => updateItem(index, { period: event.target.value })}
              placeholder="e.g. Aug 2025"
              className="border border-border p-1.5 text-sm bg-card text-ink"
            />
          </div>

          <div className="space-y-1.5">
            {(project.bullets || ['']).map((bullet, bulletIndex) => (
              <div key={bulletIndex} className="flex gap-2">
                <input
                  value={bullet}
                  onChange={event => {
                    const nextBullets = project.bullets.map((text, idx) =>
                      idx === bulletIndex ? event.target.value : text
                    )
                    updateItem(index, { bullets: nextBullets })
                  }}
                  placeholder="What you built and the impact"
                  className="flex-1 border border-border p-1.5 text-sm bg-card text-ink"
                />
                {project.bullets.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      updateItem(index, {
                        bullets: project.bullets.filter((_, idx) => idx !== bulletIndex),
                      })
                    }
                    className="text-xs text-warmgray hover:text-status-rejected-text px-1"
                  >
                    ✕
                  </button>
                )}
              </div>
            ))}
            <button
              type="button"
              onClick={() => updateItem(index, { bullets: [...(project.bullets || []), ''] })}
              className="text-xs text-accent hover:underline"
            >
              + Add bullet
            </button>
          </div>
        </div>
      ))}

      <button
        type="button"
        onClick={() => onChange([...items, { name: '', period: '', bullets: [''] }])}
        className="text-xs px-3 py-1.5 border border-border text-ink hover:border-ink"
      >
        + Add project
      </button>
    </div>
  )
}

export function EducationEditor({ items = [], onChange }) {
  const updateItem = (index, changes) => {
    onChange(items.map((item, idx) => (idx === index ? { ...item, ...changes } : item)))
  }

  return (
    <div className="space-y-3">
      {items.map((edu, index) => (
        <div key={index} className="p-4 border border-border bg-paper/60 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs text-warmgray">Education {index + 1}</span>
            <button
              type="button"
              onClick={() => onChange(items.filter((_, idx) => idx !== index))}
              className="text-xs text-status-rejected-text hover:underline"
            >
              Delete
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <input
              value={edu.degree || ''}
              onChange={event => updateItem(index, { degree: event.target.value })}
              placeholder="Degree"
              className="border border-border p-1.5 text-sm bg-card text-ink"
            />
            <input
              value={edu.institution || ''}
              onChange={event => updateItem(index, { institution: event.target.value })}
              placeholder="Institution"
              className="border border-border p-1.5 text-sm bg-card text-ink"
            />
            <input
              value={edu.period || ''}
              onChange={event => updateItem(index, { period: event.target.value })}
              placeholder="e.g. 2018 - 2022"
              className="border border-border p-1.5 text-sm bg-card text-ink"
            />
          </div>
        </div>
      ))}

      <button
        type="button"
        onClick={() => onChange([...items, { degree: '', institution: '', period: '' }])}
        className="text-xs px-3 py-1.5 border border-border text-ink hover:border-ink"
      >
        + Add education
      </button>
    </div>
  )
}