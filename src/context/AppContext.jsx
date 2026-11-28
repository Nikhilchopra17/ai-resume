import { createContext, useContext, useState, useEffect } from 'react'
import { applications as initialApplications } from '../data/applications'
import { resumeVersions as initialResumeVersions, resumeContent as initialResumeContent } from '../data/resume'

const AppContext = createContext(null)

const STORAGE_KEYS = {
  APPLICATIONS: 'ai_resume_applications',
  RESUME_VERSIONS: 'ai_resume_versions',
  RESUME_CONTENT: 'ai_resume_content',
  USER_PROFILE: 'ai_resume_user_profile',
}

const defaultUserProfile = {
  name: 'Alex Morgan',
  email: 'alex.morgan@email.com',
  location: 'Austin, TX',
  title: 'Frontend Engineer',
  bio: 'Frontend engineer building React applications, focused on performance and accessibility.',
  avatar: 'avatar_1',
}

function loadInitialState(storageKey, fallbackData) {
  try {
    const savedItem = localStorage.getItem(storageKey)
    if (savedItem !== null) {
      return JSON.parse(savedItem)
    }
  } catch (error) {
    console.error(`Failed to load ${storageKey} from localStorage:`, error)
  }
  return fallbackData
}

export function AppProvider({ children }) {
  const [applications, setApplications] = useState(() =>
    loadInitialState(STORAGE_KEYS.APPLICATIONS, initialApplications)
  )

  const [resumeVersions, setResumeVersions] = useState(() =>
    loadInitialState(STORAGE_KEYS.RESUME_VERSIONS, initialResumeVersions)
  )

  const [resumeContent, setResumeContent] = useState(() =>
    loadInitialState(STORAGE_KEYS.RESUME_CONTENT, initialResumeContent)
  )

  const [userProfile, setUserProfile] = useState(() =>
    loadInitialState(STORAGE_KEYS.USER_PROFILE, defaultUserProfile)
  )

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.APPLICATIONS, JSON.stringify(applications))
  }, [applications])

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.RESUME_VERSIONS, JSON.stringify(resumeVersions))
  }, [resumeVersions])

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.RESUME_CONTENT, JSON.stringify(resumeContent))
  }, [resumeContent])

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.USER_PROFILE, JSON.stringify(userProfile))
  }, [userProfile])

  const deleteResumeVersion = (id) => {
    setResumeVersions(prev => prev.filter(r => String(r.id) !== String(id)))
    setResumeContent(prev => {
      const updated = { ...prev }
      delete updated[id]
      return updated
    })
  }

  const duplicateResumeVersion = (id, newName) => {
    const source = (resumeVersions || []).find(r => String(r.id) === String(id)) || resumeVersions[0]
    const newId = String(Date.now())
    const newVersion = {
      ...source,
      id: newId,
      name: newName || `${source?.name || 'Resume'} (Copy)`,
      type: 'tailored',
      updatedAt: 'Just now',
    }

    // Copy the resume content for the new ID
    const sourceContent = resumeContent[id] || resumeContent['1'] || {}
    setResumeContent(prev => ({
      ...prev,
      [newId]: JSON.parse(JSON.stringify(sourceContent)),
    }))

    setResumeVersions(prev => [newVersion, ...prev])
    return newVersion
  }

  const getApplication = (targetApplicationId) => {
    return applications.find(
      applicationItem => String(applicationItem.id) === String(targetApplicationId)
    )
  }

  const getResumeContent = (targetResumeId) => {
    return resumeContent[targetResumeId] || resumeContent['1']
  }

  const updateResumeContent = (targetResumeId, updatedContent) => {
    setResumeContent(previousContent => ({
      ...previousContent,
      [targetResumeId]: {
        ...previousContent[targetResumeId],
        ...updatedContent,
      },
    }))
  }

  const addApplication = (newApplication) => {
    setApplications(previousApplications => [newApplication, ...previousApplications])
  }

  const updateApplication = (targetApplicationId, updatedFields) => {
    setApplications(previousApplications =>
      previousApplications.map(applicationItem =>
        String(applicationItem.id) === String(targetApplicationId)
          ? { ...applicationItem, ...updatedFields }
          : applicationItem
      )
    )
  }

  const deleteApplication = (targetApplicationId) => {
    setApplications(previousApplications =>
      previousApplications.filter(
        applicationItem => String(applicationItem.id) !== String(targetApplicationId)
      )
    )
  }

  const updateUserProfile = (updatedProfileFields) => {
    setUserProfile(previousProfile => ({
      ...previousProfile,
      ...updatedProfileFields,
    }))
  }

  const contextValue = {
    applications,
    setApplications,
    addApplication,
    updateApplication,
    deleteApplication,
    resumeVersions,
    setResumeVersions,
    resumeContent,
    updateResumeContent,
    getApplication,
    getResumeContent,
    userProfile,
    updateUserProfile,
    deleteResumeVersion,
    duplicateResumeVersion,
  }

  return (
    <AppContext.Provider value={contextValue}>
      {children}
    </AppContext.Provider>
  )
}

export function useAppData() {
  const context = useContext(AppContext)
  if (!context) {
    throw new Error('useAppData must be used within an AppProvider')
  }
  return context
}