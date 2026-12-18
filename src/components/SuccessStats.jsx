const bands = [
  { label: '80% and above', min: 80, max: 100 },
  { label: '60 to 79%', min: 60, max: 79 },
  { label: 'Below 60%', min: 0, max: 59 },
]

function SuccessStats({ applications }) {
  const sent = applications.filter(a => a.status !== 'Saved' && a.matchScore != null)

  if (sent.length < 5) {
    return (
      <p className="text-xs text-warmgray mb-5">
        Success stats appear once 5 scored applications have been sent. You have {sent.length}.
      </p>
    )
  }

  return (
    <div className="bg-card border border-border p-5 mb-5">
      <h2 className="font-serif text-lg text-ink mb-1">Interview rate by match score</h2>
      <p className="text-xs text-warmgray mb-4">
        Share of sent applications that reached an interview or offer.
      </p>

      <div className="space-y-3">
        {bands.map(band => {
          const inBand = sent.filter(a => a.matchScore >= band.min && a.matchScore <= band.max)
          const reached = inBand.filter(a => a.status === 'Interview' || a.status === 'Offer').length
          const rate = inBand.length ? Math.round((reached / inBand.length) * 100) : null

          return (
            <div key={band.label}>
              <div className="flex justify-between text-sm">
                <span className="text-ink">{band.label}</span>
                <span className="text-warmgray">
                  {rate === null ? 'No applications' : `${reached} of ${inBand.length} (${rate}%)`}
                </span>
              </div>
              <div className="h-1.5 bg-paper border border-border mt-1">
                <div className="h-full bg-accent" style={{ width: `${rate || 0}%` }} />
              </div>
            </div>
          )
        })}
      </div>

      <p className="text-xs text-warmgray mt-4">
        Small samples can mislead. A job rejected after an interview is not counted, because only the latest status is stored.
      </p>
    </div>
  )
}

export default SuccessStats