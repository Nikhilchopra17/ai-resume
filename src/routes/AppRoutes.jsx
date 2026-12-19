import { Routes, Route, Navigate } from 'react-router-dom'
import ProtectedRoute from '../components/common/ProtectedRoute'
import DashboardLayout from '../components/layout/DashboardLayout'

import Landing from '../pages/Landing'
import Login from '../pages/Login'
import Register from '../pages/Register'
import Dashboard from '../pages/Dashboard'
import Applications from '../pages/Applications'
import ApplicationDetails from '../pages/ApplicationDetails'
import ResumeList from '../pages/ResumeList'
import ResumeEditor from '../pages/ResumeEditor'
import ResumePreview from '../pages/ResumePreview'
import ResumeComparison from '../pages/ResumeComparison'
import TailorResume from '../pages/TailorResume'
import Settings from '../pages/Settings'
import Extension from '../pages/Extension'
import ExtensionConnect from '../pages/ExtensionConnect'

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route
        element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/applications" element={<Applications />} />
        <Route path="/applications/:id" element={<ApplicationDetails />} />
        <Route path="/tailor" element={<TailorResume />} />

        {/* Manage Resumes Routes */}
        <Route path="/resumes" element={<ResumeList />} />
        <Route path="/resume" element={<ResumeList />} />

        <Route path="/resume/edit" element={<ResumeEditor />} />
        <Route path="/resume/editor" element={<ResumeEditor />} />
        <Route path="/resume/preview" element={<ResumePreview />} />
        <Route path="/resume/compare" element={<ResumeComparison />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/extension" element={<Extension />} />
        <Route path="/extension/connect" element={<ExtensionConnect />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}

export default AppRoutes