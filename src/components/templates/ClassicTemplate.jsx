function ClassicTemplate({ data }) {
  return (
    <div className="space-y-6 font-sans text-sm p-4 sm:p-6">
      <header className="pb-4 border-b border-border text-center">
        <h1 className="font-serif text-3xl text-ink font-medium">{data.name}</h1>
        <p className="text-warmgray text-xs mt-1">{data.title}</p>
        <p className="text-xs text-warmgray mt-0.5">
          {[data.email, data.location].filter(Boolean).join(' • ')}
        </p>
      </header>

      {data.summary && (
        <div>
          <p className="text-ink leading-relaxed italic">{data.summary}</p>
        </div>
      )}

      {data.experience?.length > 0 && (
        <section className="space-y-3">
          <h2 className="font-serif text-xs uppercase tracking-wider text-warmgray border-b border-border pb-1 font-semibold">
            Experience
          </h2>
          {data.experience.map((experienceItem, experienceIndex) => (
            <div key={experienceIndex} className="space-y-1">
              <div className="flex justify-between font-medium text-ink">
                <span>{experienceItem.role} — {experienceItem.company}</span>
                <span className="text-xs text-warmgray font-normal">{experienceItem.period}</span>
              </div>
              <ul className="space-y-0.5">
                {experienceItem.bullets.map((bulletText, bulletIndex) => (
                  <li key={bulletIndex} className="flex gap-2 text-ink">
                    <span className="text-warmgray">—</span>
                    <span>{bulletText}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </section>
      )}

      {data.skills?.length > 0 && (
        <section>
          <h2 className="font-serif text-xs uppercase tracking-wider text-warmgray border-b border-border pb-1 mb-2 font-semibold">
            Skills
          </h2>
          <div className="flex flex-wrap gap-1.5">
            {data.skills.map((skillName, skillIndex) => (
              <span
                key={skillIndex}
                className="text-xs px-2 py-0.5 border border-border bg-paper text-ink"
              >
                {skillName}
              </span>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}

export default ClassicTemplate