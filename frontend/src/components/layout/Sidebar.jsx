import { NavLink, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, Users, Briefcase, Building2,
  GraduationCap, LogOut, ChevronRight, X
} from 'lucide-react'
import clsx from 'clsx'
import { useAuth } from '../../context/AuthContext'
import toast from 'react-hot-toast'

const navItems = {
  admin: [
    { to: '/admin/dashboard',     icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/admin/departments',   icon: Building2,       label: 'Departments' },
    { to: '/admin/proctors',      icon: Users,           label: 'Proctors' },
    { to: '/admin/opportunities', icon: Briefcase,       label: 'Opportunities' },
  ],
  proctor: [
    { to: '/proctor/dashboard',     icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/proctor/students',      icon: Users,           label: 'Students' },
    { to: '/proctor/opportunities', icon: Briefcase,       label: 'Opportunities' },
  ],
}

export function Sidebar({ role, mobileOpen, onMobileClose }) {
  const navigate = useNavigate()
  const { logout, user } = useAuth()
  const items = navItems[role] || []

  const handleLogout = () => {
    logout()
    toast.success('Logged out successfully')
    navigate('/login')
  }

  return (
    <>
      {/* Mobile Overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-30 lg:hidden animate-fade-in"
          onClick={onMobileClose}
        />
      )}

      {/* Sidebar Panel */}
      <aside className={clsx(
        'fixed top-0 left-0 h-full w-64 bg-white border-r border-gray-100 z-40',
        'flex flex-col transition-transform duration-300 ease-in-out',
        'lg:translate-x-0 lg:static lg:z-auto lg:flex',
        mobileOpen ? 'translate-x-0' : '-translate-x-full'
      )}>
        {/* Logo */}
        <div className="flex items-center justify-between px-5 py-5 border-b border-gray-100">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-indigo-600 rounded-xl flex items-center justify-center">
              <GraduationCap className="w-4 h-4 text-white" />
            </div>
            <div>
              <p className="text-sm font-bold text-gray-900 leading-tight">Campus</p>
              <p className="text-xs text-indigo-600 font-semibold leading-tight">Placement AI</p>
            </div>
          </div>
          <button
            onClick={onMobileClose}
            className="lg:hidden p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Role Badge + User */}
        <div className="px-5 py-3 border-b border-gray-50">
          <span className="inline-flex items-center px-2.5 py-1 bg-indigo-50 text-indigo-600 text-xs font-semibold rounded-full capitalize">
            {role} Portal
          </span>
          {user && (
            <p className="text-xs text-gray-500 mt-1.5 truncate">{user.name}</p>
          )}
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-2 space-y-0.5 overflow-y-auto">
          <p className="px-3 py-1.5 text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">
            Navigation
          </p>
          {items.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              onClick={onMobileClose}
              className={({ isActive }) =>
                clsx('sidebar-link group', isActive && 'active')
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    className={clsx('flex-shrink-0', isActive ? 'text-indigo-600' : 'text-gray-400 group-hover:text-gray-600')}
                    style={{ width: 18, height: 18 }}
                  />
                  <span className="flex-1">{label}</span>
                  {isActive && <ChevronRight className="w-3.5 h-3.5 text-indigo-400" />}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Footer */}
        <div className="px-3 py-4 border-t border-gray-100">
          <button
            onClick={handleLogout}
            className="sidebar-link w-full text-red-500 hover:bg-red-50 hover:text-red-600"
          >
            <LogOut className="w-4 h-4 flex-shrink-0" />
            <span>Log Out</span>
          </button>
        </div>
      </aside>
    </>
  )
}
