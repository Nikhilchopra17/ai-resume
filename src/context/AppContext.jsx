import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { api } from '../api'
import { useAuth } from './AuthContext'

const normalize = (doc) => ({ ...doc, id: doc.id ?? doc._id })

const AppContext = createContext(null)

function toVersion({ content, ...meta }) {
  return { ...meta, updatedOn: meta.updatedAt }
}

export function AppProvider({ children }) {
  const { user } = useAuth()
  const userId = user?.id

  const [applications, setApplications] = useState([])
  const [resumeVersions, setResumeVersions] = useState([])
  const [resumeContent, setResumeContent] = useState({})
  const [loadResult, setLoadResult] = useState({ userId: null, failed: false })

  useEffect(() => {
    if (!userId) return
    Promise.all([api('/applications'), api('/resumes')])
      .then(([apps, resumes]) => {
        const normApps = apps.map(normalize)
        const normResumes = resumes.map(normalize)

        setApplications(normApps)
        setResumeVersions(normResumes.map(toVersion))
        setResumeContent(Object.fromEntries(normResumes.map(r => [r.id, r.content])))
        setLoadResult({ userId, failed: false })
      })
      .catch(() => setLoadResult({ userId, failed: true }))
  }, [userId])

  const ready = !!userId && loadResult.userId === userId && !loadResult.failed
  const failed = !!userId && loadResult.userId === userId && loadResult.failed
  const baseResumeId = resumeVersions.find(r => r.isBase)?.id

  const getApplication = (id) => applications.find(a => String(a.id) === String(id))

  const addApplication = async (fields) => {
    const created = normalize(await api('/applications', { method: 'POST', body: fields }))
    setApplications(prev => [created, ...prev])
    return created
  }

  const updateApplication = async (id, fields) => {
    const updated = normalize(await api(`/applications/${id}`, { method: 'PUT', body: fields }))
    setApplications(prev => prev.map(a => (a.id === updated.id ? updated : a)))
  }

  const replaceApplication = (updated) => {
    const next = normalize(updated)
    setApplications(prev => prev.map(a => (a.id === next.id ? next : a)))
  }

  const deleteApplication = async (id) => {
    await api(`/applications/${id}`, { method: 'DELETE' })
    setApplications(prev => prev.filter(a => a.id !== id))
  }

  const getResumeContent = useCallback((id) => resumeContent[id], [resumeContent])

  const addResume = (resume) => {
    setResumeVersions(prev => [toVersion(resume), ...prev])
    setResumeContent(prev => ({ ...prev, [resume.id]: resume.content }))
  }

  const createResume = async (fields) => {
    const created = normalize(await api('/resumes', { method: 'POST', body: fields }))
    addResume(created)
    return created
  }

  const updateResume = async (id, fields) => {
    const updated = normalize(await api(`/resumes/${id}`, { method: 'PUT', body: fields }))
    setResumeVersions(prev => prev.map(v => (v.id === updated.id ? toVersion(updated) : v)))
    setResumeContent(prev => ({ ...prev, [updated.id]: updated.content }))
  }

  const duplicateResumeVersion = async (id, name) => {
    const copy = normalize(await api(`/resumes/${id}/duplicate`, { method: 'POST', body: { name } }))
    addResume(copy)
    return copy
  }

  const deleteResumeVersion = async (id) => {
    const { newBaseId } = await api(`/resumes/${id}`, { method: 'DELETE' })
    setResumeVersions(prev =>
      prev
        .filter(v => v.id !== id)
        .map(v => (v.id === newBaseId ? { ...v, isBase: true } : v))
    )
    setResumeContent(prev => {
      const next = { ...prev }
      delete next[id]
      return next
    })
  }

  const value = {
    ready,
    failed,
    applications,
    getApplication,
    addApplication,
    updateApplication,
    replaceApplication,
    deleteApplication,
    resumeVersions,
    resumeContent,
    baseResumeId,
    getResumeContent,
    createResume,
    updateResume,
    duplicateResumeVersion,
    deleteResumeVersion,
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useAppData() {
  const context = useContext(AppContext)
  if (!context) {
    throw new Error('useAppData must be used within an AppProvider')
  }
  return context
}