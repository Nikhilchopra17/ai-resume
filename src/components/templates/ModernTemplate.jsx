function ModernTemplate({ data }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 font-sans text-sm p-4 sm:p-6">
      <aside className="col-span-1 md:border-r border-border md:pr-4 space-y-4">
        <div>
          <h1 className="font-serif text-xl font-bold text-ink">{data.name}</h1>
          <p className="text-xs text-accent mt-0.5 font-medium">{data.title}</p>
          <p className="text-xs text-warmgray mt-2">{data.email}</p>
          <p className="text-xs text-warmgray">{data.location}</p>
        </div>

        {data.skills?.length > 0 && (
          <div>
            <h3 className="text-xs uppercase font-bold text-ink mb-1.5 tracking-wide">Skills</h3>
            <div className="flex flex-wrap gap-1">
              {data.skills.map((skillName, skillIndex) => (
                <span
                  key={skillIndex}
                  className="text-[11px] px-1.5 py-0.5 bg-status-interview-bg text-status-interview-text"
                >
                  {skillName}
                </span>
              ))}
            </div>
          </div>
        )}
      </aside>

      <main className="col-span-2 space-y-4">
        {data.summary && (
          <p className="text-xs text-ink leading-relaxed">{data.summary}</p>
        )}

        {data.experience?.length > 0 && (
          <div>
            <h3 className="text-xs uppercase font-bold text-ink border-b border-border pb-1 mb-3 tracking-wide">
              Experience
            </h3>
            <div className="space-y-3">
              {data.experience.map((experienceItem, experienceIndex) => (
                <div key={experienceIndex} className="space-y-1">
                  <div className="flex justify-between text-xs font-semibold text-ink">
                    <span>{experienceItem.role}</span>
                    <span className="text-warmgray font-normal">{experienceItem.period}</span>
                  </div>
                  <div className="text-xs text-warmgray">{experienceItem.company}</div>
                  <ul className="space-y-0.5">
                    {experienceItem.bullets.map((bulletText, bulletIndex) => (
                      <li key={bulletIndex} className="text-xs text-ink flex gap-1.5">
                        <span className="text-accent">•</span>
                        <span>{bulletText}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  )
}

export default ModernTemplate