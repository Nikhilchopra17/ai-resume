function MinimalTemplate({ data }) {
  return (
    <div className="space-y-6 font-sans text-sm p-4 sm:p-6">
      <header className="pb-4 border-b-2 border-ink text-left">
        <h1 className="text-2xl font-bold uppercase tracking-tight text-ink">{data.name}</h1>
        <p className="text-xs text-warmgray mt-0.5 uppercase tracking-wider">{data.title}</p>
        <p className="text-xs text-warmgray mt-1">
          {[data.email, data.location].filter(Boolean).join(' • ')}
        </p>
      </header>

      {data.summary && (
        <div className="grid grid-cols-4 gap-4">
          <span className="text-xs uppercase font-bold text-ink">Summary</span>
          <p className="col-span-3 text-xs text-ink leading-relaxed">{data.summary}</p>
        </div>
      )}

      {data.experience?.length > 0 && (
        <section className="grid grid-cols-4 gap-4">
          <span className="text-xs uppercase font-bold text-ink">Experience</span>
          <div className="col-span-3 space-y-4">
            {data.experience.map((experienceItem, experienceIndex) => (
              <div key={experienceIndex} className="space-y-1">
                <div className="flex justify-between items-baseline">
                  <span className="text-xs font-bold text-ink">
                    {experienceItem.role} / {experienceItem.company}
                  </span>
                  <span className="text-[11px] text-warmgray">{experienceItem.period}</span>
                </div>
                <ul className="space-y-0.5">
                  {experienceItem.bullets.map((bulletText, bulletIndex) => (
                    <li key={bulletIndex} className="text-xs text-ink">
                      – {bulletText}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      )}

      {data.skills?.length > 0 && (
        <section className="grid grid-cols-4 gap-4">
          <span className="text-xs uppercase font-bold text-ink">Skills</span>
          <div className="col-span-3 text-xs text-ink leading-relaxed">
            {data.skills.join(' • ')}
          </div>
        </section>
      )}
    </div>
  )
}

export default MinimalTemplate