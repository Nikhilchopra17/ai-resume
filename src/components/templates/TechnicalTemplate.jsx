function TechnicalTemplate({ data }) {
  return (
    <div className="space-y-5 font-mono text-xs p-4 sm:p-6 border-t-4 border-accent">
      <header className="pb-3 border-b border-border">
        <h1 className="text-xl font-bold font-sans text-ink">{data.name}</h1>
        <div className="flex flex-wrap gap-3 text-warmgray mt-1">
          <span className="text-accent font-semibold">{data.title}</span>
          {data.email && <span>email: {data.email}</span>}
          {data.location && <span>loc: {data.location}</span>}
        </div>
      </header>

      {data.summary && (
        <div className="bg-paper p-3 border border-border">
          <span className="text-warmgray select-none">// Profile: </span>
          <span className="text-ink">{data.summary}</span>
        </div>
      )}

      {data.experience?.length > 0 && (
        <section className="space-y-3">
          <div className="text-accent font-bold">&gt; WORK EXPERIENCE</div>
          {data.experience.map((experienceItem, experienceIndex) => (
            <div key={experienceIndex} className="border-l border-border pl-3 space-y-1">
              <div className="flex justify-between items-baseline text-ink font-semibold">
                <span>{experienceItem.role} @ {experienceItem.company}</span>
                <span className="text-warmgray text-[11px] font-normal">{experienceItem.period}</span>
              </div>
              <ul className="space-y-0.5">
                {experienceItem.bullets.map((bulletText, bulletIndex) => (
                  <li key={bulletIndex} className="text-ink flex gap-1.5">
                    <span className="text-warmgray">-</span>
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
          <div className="text-accent font-bold mb-1.5">&gt; TECH STACK</div>
          <div className="flex flex-wrap gap-1.5">
            {data.skills.map((skillName, skillIndex) => (
              <span
                key={skillIndex}
                className="px-2 py-0.5 bg-status-offer-bg text-status-offer-text border border-status-offer-text/30"
              >
                [{skillName}]
              </span>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}

export default TechnicalTemplate