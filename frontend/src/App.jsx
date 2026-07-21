import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider, useAuth } from './context/AuthContext'

import Login from './pages/Login'

// Student
import StudentDashboard from './pages/student/Dashboard'

// Proctor pages
import ProctorDashboard    from './pages/proctor/Dashboard'
import ProctorStudents     from './pages/proctor/Students'
import ProctorOpportunities from './pages/proctor/Opportunities'

// Admin pages
import AdminDashboard    from './pages/admin/Dashboard'
import AdminDepartments  from './pages/admin/Departments'
import AdminProctors     from './pages/admin/Proctors'
import AdminOpportunities from './pages/admin/Opportunities'

// Layout
import { DashboardLayout } from './components/layout/DashboardLayout'

// ─── Protected Route ──────────────────────────────────────────────────────────
function ProtectedRoute({ children, allowedRole }) {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="flex flex-col items-center gap-3">
          <svg className="animate-spin w-8 h-8 text-indigo-600" viewBox="0 0 24 24" fill="none">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
          </svg>
          <p className="text-sm text-gray-500">Loading…</p>
        </div>
      </div>
    )
  }

  if (!user) return <Navigate to="/login" replace />
  if (allowedRole && user.role !== allowedRole) return <Navigate to="/login" replace />
  return children
}

// ─── App ──────────────────────────────────────────────────────────────────────
function AppRoutes() {
  const { user } = useAuth()

  return (
    <Routes>
      {/* Default redirect based on role */}
      <Route
        path="/"
        element={
          !user ? <Navigate to="/login" replace /> :
          user.role === 'admin'   ? <Navigate to="/admin/dashboard" replace /> :
          user.role === 'proctor' ? <Navigate to="/proctor/dashboard" replace /> :
          <Navigate to="/student/dashboard" replace />
        }
      />

      <Route path="/login" element={<Login />} />

      {/* Student */}
      <Route
        path="/student/dashboard"
        element={
          <ProtectedRoute allowedRole="student">
            <StudentDashboard />
          </ProtectedRoute>
        }
      />

      {/* Proctor Routes */}
      <Route
        path="/proctor"
        element={
          <ProtectedRoute allowedRole="proctor">
            <DashboardLayout role="proctor" />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard"     element={<ProctorDashboard />} />
        <Route path="students"      element={<ProctorStudents />} />
        <Route path="opportunities" element={<ProctorOpportunities />} />
      </Route>

      {/* Admin Routes */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRole="admin">
            <DashboardLayout role="admin" />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard"     element={<AdminDashboard />} />
        <Route path="departments"   element={<AdminDepartments />} />
        <Route path="proctors"      element={<AdminProctors />} />
        <Route path="opportunities" element={<AdminOpportunities />} />
      </Route>

      {/* Catch-all */}
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3000,
            style: { borderRadius: '12px', fontSize: '14px' },
            success: { iconTheme: { primary: '#4f46e5', secondary: '#fff' } },
          }}
        />
      </BrowserRouter>
    </AuthProvider>
  )
}
