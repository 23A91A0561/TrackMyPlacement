import { Menu, Bell } from 'lucide-react'
import { Avatar } from '../ui/Avatar'
import { useAuth } from '../../context/AuthContext'

export function Header({ onMenuClick }) {
  const { user } = useAuth()

  const name     = user?.name     || 'User'
  const role     = user?.role     || ''
  const initials = name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
  const color    = role === 'admin' ? 'bg-indigo-600' : 'bg-blue-500'

  return (
    <header className="sticky top-0 z-20 bg-white/80 backdrop-blur-md border-b border-gray-100 px-4 sm:px-6 py-4">
      <div className="flex items-center justify-between">
        {/* Left: Hamburger */}
        <div className="flex items-center gap-3">
          <button
            onClick={onMenuClick}
            className="lg:hidden p-2 rounded-xl text-gray-500 hover:bg-gray-100 hover:text-gray-700 transition-colors"
            id="mobile-menu-btn"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-lg font-semibold text-gray-900 leading-tight capitalize">
              {role} Portal
            </h1>
            <p className="text-xs text-gray-500 leading-tight mt-0.5">Campus Placement AI</p>
          </div>
        </div>

        {/* Right: Bell + Avatar */}
        <div className="flex items-center gap-2">
          <button className="p-2 rounded-xl text-gray-500 hover:bg-gray-100 hover:text-gray-700 transition-colors relative">
            <Bell className="w-5 h-5" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-indigo-500 rounded-full" />
          </button>
          <div className="flex items-center gap-2.5 pl-2 border-l border-gray-100">
            <Avatar initials={initials} color={color} size="sm" />
            <div className="hidden sm:block">
              <p className="text-sm font-medium text-gray-900 leading-tight">{name}</p>
              <p className="text-xs text-gray-400 capitalize leading-tight">{role}</p>
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}
