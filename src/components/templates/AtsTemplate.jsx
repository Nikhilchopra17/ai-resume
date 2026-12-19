import { getFontFamily, getSectionOrder } from './resumeConfig'

function SectionHeading({ title }) {
  return (
    <h2 className="text-[13px] font-bold uppercase tracking-wide text-black border-b border-neutral-400 pb-0.5 mb-2">
      {title}
    </h2>
  )
}

function AtsTemplate({ data, variant = 'standard', font = 'sans' }) {
  const isCentered = variant === 'classic'
  const sectionOrder = getSectionOrder(data.sectionOrder)

  const contactItems = [data.location, data.email, data.phone, data.website]
    .map(item => item?.trim())
    .filter(Boolean)

  const renderSkills = () => {
    const skills = (data.skills || []).map(item => item.trim()).filter(Boolean)
    if (skills.length === 0) return null

    const categorized = skills.filter(item => item.includes(':'))
    const plain = skills.filter(item => !item.includes(':'))

    return (
      <section key="skills">
        <SectionHeading title="Skills" />
        <div className="space-y-1 text-[13px] leading-snug text-neutral-900">
          {categorized.map((line, index) => {
            const colonIndex = line.indexOf(':')
            const label = line.slice(0, colonIndex).trim()
            const values = line.slice(colonIndex + 1).trim()
            return (
              <p key={index}>
                <span className="font-bold text-black">{label}:</span> {values}
              </p>
            )
          })}
          {plain.length > 0 && <p>{plain.join(', ')}</p>}
        </div>
      </section>
    )
  }

  const sections = {
    summary: () =>
      data.summary?.trim() ? (
        <section key="summary">
          <SectionHeading title="Summary" />
          <p className="text-[13px] leading-relaxed text-neutral-900">{data.summary}</p>
        </section>
      ) : null,

    skills: renderSkills,

    experience: () => {
      const items = (data.experience || []).filter(item => item.role || item.company)
      if (items.length === 0) return null

      return (
        <section key="experience">
          <SectionHeading title="Experience" />
          <div className="space-y-3">
            {items.map((item, index) => {
              const heading = [item.role, item.company].filter(Boolean).join(' - ')
              const bullets = (item.bullets || []).filter(bullet => bullet.trim())
              return (
                <div key={index}>
                  <div className="flex items-baseline justify-between gap-4">
                    <h3 className="text-[13px] font-bold text-black">{heading}</h3>
                    {item.period && (
                      <span className="text-[12px] text-neutral-600 whitespace-nowrap">
                        {item.period}
                      </span>
                    )}
                  </div>
                  {bullets.length > 0 && (
                    <ul className="list-disc pl-5 mt-1 space-y-0.5 text-[13px] leading-snug text-neutral-900">
                      {bullets.map((bullet, bulletIndex) => (
                        <li key={bulletIndex}>{bullet}</li>
                      ))}
                    </ul>
                  )}
                </div>
              )
            })}
          </div>
        </section>
      )
    },

    projects: () => {
      const items = (data.projects || []).filter(item => item.name)
      if (items.length === 0) return null

      return (
        <section key="projects">
          <SectionHeading title="Projects" />
          <div className="space-y-2.5">
            {items.map((project, index) => {
              const bullets = (project.bullets || []).filter(bullet => bullet.trim())
              return (
                <div key={index}>
                  <div className="flex items-baseline justify-between gap-4">
                    <h3 className="text-[13px] font-bold text-black">{project.name}</h3>
                    {project.period && (
                      <span className="text-[12px] text-neutral-600 whitespace-nowrap">
                        {project.period}
                      </span>
                    )}
                  </div>
                  {bullets.length > 0 && (
                    <ul className="list-disc pl-5 mt-1 space-y-0.5 text-[13px] leading-snug text-neutral-900">
                      {bullets.map((bullet, bulletIndex) => (
                        <li key={bulletIndex}>{bullet}</li>
                      ))}
                    </ul>
                  )}
                </div>
              )
            })}
          </div>
        </section>
      )
    },

    education: () => {
      const items = (data.education || []).filter(item => item.degree || item.institution)
      if (items.length === 0) return null

      return (
        <section key="education">
          <SectionHeading title="Education" />
          <div className="space-y-1.5">
            {items.map((edu, index) => {
              const heading = [edu.degree, edu.institution].filter(Boolean).join(' - ')
              return (
                <div key={index} className="flex items-baseline justify-between gap-4">
                  <span className="text-[13px] font-bold text-black">{heading}</span>
                  {edu.period && (
                    <span className="text-[12px] text-neutral-600 whitespace-nowrap">
                      {edu.period}
                    </span>
                  )}
                </div>
              )
            })}
          </div>
        </section>
      )
    },
  }

  return (
    <div
      className="bg-white text-neutral-900 px-8 py-9 sm:px-11 sm:py-10"
      style={{ fontFamily: getFontFamily(font) }}
    >
      <header className={`mb-5 ${isCentered ? 'text-center' : 'text-left'}`}>
        <h1 className="text-[28px] font-bold tracking-tight text-black leading-tight">
          {data.name || 'Your Name'}
        </h1>
        {data.title?.trim() && (
          <p className="text-[13px] text-neutral-700 mt-0.5">{data.title}</p>
        )}
        {contactItems.length > 0 && (
          <p className="text-[12px] text-neutral-600 mt-1">
            {contactItems.join('  |  ')}
          </p>
        )}
      </header>

      <div className="space-y-4">
        {sectionOrder.map(sectionKey => sections[sectionKey]?.())}
      </div>
    </div>
  )
}

export default AtsTemplate