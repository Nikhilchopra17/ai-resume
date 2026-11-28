import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import Navbar from './Navbar'
import Sidebar from './Sidebar'
import PageContainer from './PageContainer'

function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <div>
      <Navbar onMenuClick={() => setSidebarOpen(true)} />
      <div className="flex min-h-[calc(100vh-60px)]">
        <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        <PageContainer>
          <Outlet />
        </PageContainer>
      </div>
    </div>
  )
}

export default DashboardLayout