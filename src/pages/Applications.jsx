import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAppData } from '../context/AppContext'

const statusStyles = {
  Applied: 'bg-status-applied-bg text-status-applied-text',
  Interview: 'bg-status-interview-bg text-status-interview-text',
  Offer: 'bg-status-offer-bg text-status-offer-text',
  Rejected: 'bg-status-rejected-bg text-status-rejected-text',
}

const statusBorderColors = {
  Applied: '#D9B368',
  Interview: '#2A5259',
  Offer: '#3A5C3C',
  Rejected: '#8A3D26',
}

const statusFilters = ['All', 'Applied', 'Interview', 'Offer', 'Rejected']

function Applications() {
  const { applications, addApplication } = useAppData()
  const [activeFilter, setActiveFilter] = useState('All')
  const [searchQuery, setSearchQuery] = useState('')
  const [isModalOpen, setIsModalOpen] = useState(false)

  const [companyName, setCompanyName] = useState('')
  const [roleTitle, setRoleTitle] = useState('')
  const [applicationStatus, setApplicationStatus] = useState('Applied')
  const [initialMatchScore, setInitialMatchScore] = useState(75)

  const navigate = useNavigate()

  const filteredApplications = applications.filter(applicationItem => {
    const matchesStatus =
      activeFilter === 'All' || applicationItem.status === activeFilter
    const matchesSearch =
      applicationItem.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
      applicationItem.role.toLowerCase().includes(searchQuery.toLowerCase())
    return matchesStatus && matchesSearch
  })

  const handleCreateApplication = (event) => {
    event.preventDefault()
    if (!companyName.trim() || !roleTitle.trim()) return

    const newApplicationItem = {
      id: Date.now(),
      company: companyName.trim(),
      role: roleTitle.trim(),
      status: applicationStatus,
      appliedOn: new Date().toISOString().slice(0, 10),
      matchScore: Number(initialMatchScore) || 70,
    }

    addApplication(newApplicationItem)
    setCompanyName('')
    setRoleTitle('')
    setApplicationStatus('Applied')
    setInitialMatchScore(75)
    setIsModalOpen(false)
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div>
          <h1 className="font-serif text-2xl text-ink">Applications</h1>
          <p className="text-sm text-warmgray mt-1">
            Track and tailor resumes for each opportunity.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <input
            type="text"
            placeholder="Search company or role"
            value={searchQuery}
            onChange={event => setSearchQuery(event.target.value)}
            className="border border-border px-3 py-1.5 text-sm w-full sm:w-64 bg-card text-ink focus:outline-none focus:border-accent"
          />
          <button
            onClick={() => setIsModalOpen(true)}
            className="text-sm px-4 py-1.5 border border-accent bg-accent text-paper whitespace-nowrap hover:opacity-90 transition-opacity"
          >
            + Add application
          </button>
        </div>
      </div>

      <div className="flex gap-2 mb-5 overflow-x-auto pb-1 -mx-4 px-4 md:mx-0 md:px-0">
        {statusFilters.map(filterLabel => (
          <button
            key={filterLabel}
            onClick={() => setActiveFilter(filterLabel)}
            className={`text-sm px-3 py-1.5 border ${
              activeFilter === filterLabel
                ? 'border-accent bg-accent text-paper'
                : 'border-border text-warmgray hover:border-ink'
            }`}
          >
            {filterLabel}
          </button>
        ))}
      </div>

      <div className="bg-card border border-border">
        {filteredApplications.length === 0 ? (
          <div className="px-5 py-10 text-center text-warmgray text-sm">
            No applications match that filter.
          </div>
        ) : (
          filteredApplications.map(applicationItem => (
            <div
              key={applicationItem.id}
              className="flex items-center justify-between px-5 py-4 border-b border-border last:border-b-0 hover:bg-paper cursor-pointer transition-colors"
              onClick={() => navigate(`/applications/${applicationItem.id}`)}
            >
              <div className="flex items-center gap-4">
                <div
                  className="w-1 h-10"
                  style={{
                    backgroundColor:
                      statusBorderColors[applicationItem.status] || '#D8583F',
                  }}
                />
                <div>
                  <div className="font-medium text-ink">
                    {applicationItem.company}
                  </div>
                  <div className="text-sm text-warmgray">
                    {applicationItem.role}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-6">
                <span className="text-sm text-warmgray">
                  {formatDate(applicationItem.appliedOn)}
                </span>
                <span className="text-sm text-warmgray">
                  {applicationItem.matchScore}% match
                </span>
                <span
                  className={`text-xs px-2.5 py-1 ${
                    statusStyles[applicationItem.status]
                  }`}
                >
                  {applicationItem.status}
                </span>
              </div>
            </div>
          ))
        )}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-card border border-border w-full max-w-md p-6 shadow-lg">
            <h2 className="font-serif text-xl text-ink mb-4">
              Add New Job Application
            </h2>
            <form onSubmit={handleCreateApplication}>
              <div className="mb-4">
                <label className="text-xs text-warmgray block mb-1">
                  Company Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Acme Corp"
                  value={companyName}
                  onChange={event => setCompanyName(event.target.value)}
                  className="w-full border border-border px-3 py-2 text-sm bg-card text-ink focus:outline-none focus:border-accent"
                />
              </div>

              <div className="mb-4">
                <label className="text-xs text-warmgray block mb-1">
                  Role Title
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Senior Frontend Engineer"
                  value={roleTitle}
                  onChange={event => setRoleTitle(event.target.value)}
                  className="w-full border border-border px-3 py-2 text-sm bg-card text-ink focus:outline-none focus:border-accent"
                />
              </div>

              <div className="grid grid-cols-2 gap-3 mb-6">
                <div>
                  <label className="text-xs text-warmgray block mb-1">
                    Status
                  </label>
                  <select
                    value={applicationStatus}
                    onChange={event => setApplicationStatus(event.target.value)}
                    className="w-full border border-border px-3 py-2 text-sm bg-card text-ink focus:outline-none focus:border-accent"
                  >
                    <option value="Applied">Applied</option>
                    <option value="Interview">Interview</option>
                    <option value="Offer">Offer</option>
                    <option value="Rejected">Rejected</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs text-warmgray block mb-1">
                    Initial Match Score (%)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="100"
                    value={initialMatchScore}
                    onChange={event => setInitialMatchScore(event.target.value)}
                    className="w-full border border-border px-3 py-2 text-sm bg-card text-ink focus:outline-none focus:border-accent"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="text-sm px-4 py-2 border border-border text-warmgray hover:border-ink hover:text-ink transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="text-sm px-4 py-2 border border-accent bg-accent text-paper hover:opacity-90 transition-opacity"
                >
                  Create Application
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

function formatDate(dateString) {
  return new Date(dateString).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  })
}

export default Applications