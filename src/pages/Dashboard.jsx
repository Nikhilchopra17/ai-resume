import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAppData } from '../context/AppContext'

const statusBorderColors = {
  Applied: '#D9B368',
  Interview: '#2A5259',
  Offer: '#3A5C3C',
  Rejected: '#8A3D26',
}

const statusStyles = {
  Saved: 'bg-status-saved-bg text-status-saved-text',
  Applied: 'bg-status-applied-bg text-status-applied-text',
  Interview: 'bg-status-interview-bg text-status-interview-text',
  Offer: 'bg-status-offer-bg text-status-offer-text',
  Rejected: 'bg-status-rejected-bg text-status-rejected-text',
}

function Dashboard() {
  const { applications, resumeVersions } = useAppData()
  const navigate = useNavigate()
  const [isMobileStatsExpanded, setIsMobileStatsExpanded] = useState(false)

    const totalApplications = applications.filter(
    applicationItem => applicationItem.status !== 'Saved'
  ).length
  const totalInterviews = applications.filter(
    applicationItem => applicationItem.status === 'Interview'
  ).length
  const totalOffers = applications.filter(
    applicationItem => applicationItem.status === 'Offer'
  ).length

  const scoredApplications = applications.filter(
    applicationItem => applicationItem.matchScore != null
  )
  const averageMatchScore =
    scoredApplications.length === 0
      ? 0
      : Math.round(
          scoredApplications.reduce(
            (accumulatedScore, currentApplication) =>
              accumulatedScore + currentApplication.matchScore,
            0
          ) / scoredApplications.length
        )

  const recentApplications = [...applications]
    .sort(
      (firstApplication, secondApplication) =>
        new Date(secondApplication.appliedOn) - new Date(firstApplication.appliedOn)
    )
    .slice(0, 5)

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div>
          <h1 className="font-serif text-2xl text-ink">Dashboard</h1>
          <p className="text-sm text-warmgray mt-1">
            Overview of application pipeline and active resume match performance.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/resume/editor')}
            className="text-sm px-4 py-2 border border-border text-warmgray hover:text-ink hover:border-ink transition-colors"
          >
            Edit Base Resume
          </button>
          <button
            onClick={() => navigate('/applications')}
            className="text-sm px-4 py-2 border border-accent bg-accent text-paper hover:opacity-90 transition-opacity"
          >
            View All Applications
          </button>
        </div>
      </div>

      {totalApplications === 0 ? (
        <div className="bg-card border border-border p-12 text-center">
          <h3 className="font-serif text-lg text-ink mb-2">No applications tracked yet</h3>
          <p className="text-warmgray text-sm mb-5 max-w-md mx-auto">
            Start tracking company pipelines or tailor your base resume for open opportunities.
          </p>
          <button
            onClick={() => navigate('/applications')}
            className="text-sm px-5 py-2.5 border border-accent bg-accent text-paper hover:opacity-90 transition-opacity"
          >
            Create your first application
          </button>
        </div>
      ) : (
        <>
          {/* Summary Metric Cards */}
          <div className="mb-6">
            <button
              onClick={() => setIsMobileStatsExpanded(!isMobileStatsExpanded)}
              className="md:hidden w-full flex items-center justify-between bg-card border border-border px-4 py-3 text-sm text-ink mb-2"
            >
              <span>
                {totalApplications} applications · {averageMatchScore}% avg match
              </span>
              <span className="text-warmgray">{isMobileStatsExpanded ? '−' : '+'}</span>
            </button>

            <div
              className={`grid grid-cols-2 md:grid-cols-4 gap-3 ${
                isMobileStatsExpanded ? 'grid' : 'hidden md:grid'
              }`}
            >
              <MetricStatCard
                label="Applications"
                value={totalApplications}
                color="var(--accent)"
              />
              <MetricStatCard
                label="Interviews"
                value={totalInterviews}
                color={statusBorderColors.Interview}
              />
              <MetricStatCard
                label="Offers"
                value={totalOffers}
                color={statusBorderColors.Offer}
              />
              <MetricStatCard
                label="Avg match score"
                value={`${averageMatchScore}%`}
                color={statusBorderColors.Applied}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Recent Applications List */}
            <div className="lg:col-span-2 bg-card border border-border">
              <div className="px-5 py-4 border-b border-border flex items-center justify-between">
                <span className="font-serif text-ink font-medium">Recent applications</span>
                <button
                  onClick={() => navigate('/applications')}
                  className="text-xs text-warmgray hover:text-ink underline"
                >
                  View all
                </button>
              </div>

              {recentApplications.map(applicationItem => (
                <div
                  key={applicationItem.id}
                  onClick={() => navigate(`/applications/${applicationItem.id}`)}
                  className="flex items-center justify-between px-5 py-4 border-b border-border last:border-b-0 hover:bg-paper cursor-pointer transition-colors"
                >
                  <div>
                    <div className="font-medium text-ink">{applicationItem.company}</div>
                    <div className="text-sm text-warmgray">{applicationItem.role}</div>
                  </div>
                  <div className="flex items-center gap-5">
                    <span className="text-sm text-warmgray">
                      {applicationItem.matchScore != null ? `${applicationItem.matchScore}% match` : 'Not scored'}
                    </span>
                    <span
                      className={`text-xs px-2.5 py-1 ${
                        statusStyles[applicationItem.status] ||
                        'bg-status-applied-bg text-status-applied-text'
                      }`}
                    >
                      {applicationItem.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Quick Status / Resume Overview */}
            <div className="bg-card border border-border p-5 flex flex-col justify-between">
              <div>
                <h3 className="font-serif text-lg text-ink mb-2">Resume Versions</h3>
                <p className="text-xs text-warmgray leading-relaxed mb-4">
                  You currently have {resumeVersions.length} versions (including base and tailored
                  variants).
                </p>

                <div className="space-y-2">
                  {resumeVersions.slice(0, 3).map(versionItem => (
                    <div
                      key={versionItem.id}
                      onClick={() => navigate(`/resume/editor?id=${versionItem.id}`)}
                      className="p-3 bg-paper border border-border text-sm flex items-center justify-between cursor-pointer hover:border-ink transition-colors"
                    >
                      <span className="text-ink font-medium truncate max-w-[170px]">
                        {versionItem.name}
                      </span>
                      <span className="text-xs text-warmgray">
                        {versionItem.isBase ? 'Base' : 'Tailored'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => navigate('/resumes')}
                className="w-full mt-5 text-sm py-2 border border-border text-ink hover:border-ink hover:bg-card transition-colors cursor-pointer"
              >
                Manage all resumes →
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

function MetricStatCard({ label, value, color }) {
  return (
    <div className="bg-card border border-border p-4" style={{ borderLeft: `3px solid ${color}` }}>
      <div className="text-xs text-warmgray uppercase tracking-wider">{label}</div>
      <div className="text-2xl text-ink font-serif font-medium mt-1">{value}</div>
    </div>
  )
}

export default Dashboard