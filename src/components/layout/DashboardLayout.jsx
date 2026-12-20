import { Outlet } from 'react-router-dom'
import Navbar from './Navbar'
import Sidebar from './Sidebar'
import PageContainer from './PageContainer'
import { useAppData } from '../../context/AppContext'
import { useState, useEffect } from 'react'
import { useAuth } from '../../context/AuthContext'
import OnboardingTour from '../OnboardingTour'

function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const { ready, failed } = useAppData()

  const { user } = useAuth()
  const [showTour, setShowTour] = useState(false)

const userId = user?.id || user?._id

useEffect(() => {
  if (!userId) return
  if (!localStorage.getItem(`onboarding_done_${userId}`)) {
    setShowTour(true)
  }
}, [userId])
  return (
    <div>
      <Navbar
        sidebarOpen={sidebarOpen}
        onMenuClick={() => setSidebarOpen(prev => !prev)}
      />
      <div className="flex min-h-[calc(100vh-60px)]">
        <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        <PageContainer>
          {failed ? (
            <p className="text-warmgray">Couldn't load your data. Check that the server is running, then refresh.</p>
) : ready ? (
  <Outlet />
) : (
  <p className="text-warmgray text-sm">Loading...</p>
)}
        </PageContainer>
      </div>
      {showTour && (
        <OnboardingTour userId={userId} onClose={() => setShowTour(false)} />
      )}
    </div>
  )
}

export default DashboardLayout