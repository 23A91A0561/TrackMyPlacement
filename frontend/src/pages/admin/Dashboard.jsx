import { useState, useEffect } from 'react'
import {
  Users, Building2, GraduationCap, Briefcase,
  CalendarCheck, TrendingUp, ChevronRight, Globe
} from 'lucide-react'
import { StatCard } from '../../components/ui/StatCard'
import { getAdminDashboard, getAdminOpportunities } from '../../api/admin'
import toast from 'react-hot-toast'

export default function AdminDashboard() {
  const [data, setData]           = useState(null)
  const [opportunities, setOpps]  = useState([])
  const [loading, setLoading]     = useState(true)

  useEffect(() => {
    const load = async () => {
      try {
        const [dashRes, oppRes] = await Promise.all([
          getAdminDashboard(),
          getAdminOpportunities(),
        ])
        setData(dashRes.data)
        setOpps(oppRes.data.slice(0, 5))
      } catch {
        toast.error('Failed to load dashboard')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <svg className="animate-spin w-7 h-7 text-indigo-600" viewBox="0 0 24 24" fill="none">
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
      </svg>
    </div>
  )

  if (!data) return null

  const { totalStudents, totalProctors, totalOpportunities, openOpps, todayDeadlines, pendingCount, verifiedCount, totalRegistrations } = data

  const stats = [
    { label: 'Total Students',     value: totalStudents,      icon: GraduationCap, color: 'indigo', sub: 'Across all departments' },
    { label: 'Proctors',           value: totalProctors,      icon: Users,         color: 'purple', sub: 'Active proctors' },
    { label: 'Open Opportunities', value: openOpps,           icon: Briefcase,     color: 'green',  sub: 'Active drives' },
    { label: "Today's Deadlines",  value: todayDeadlines,     icon: CalendarCheck, color: 'amber',  sub: 'Closing in 3 days' },
    { label: 'Pending',            value: pendingCount,       icon: Building2,     color: 'red',    sub: 'Need follow-up' },
  ]

  const placementRate = totalRegistrations > 0
    ? Math.round((verifiedCount / totalRegistrations) * 100)
    : 0

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="text-sm text-gray-500 mt-1">Platform-wide overview of all placement activities.</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
        {stats.map((s, i) => <StatCard key={i} {...s} />)}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Drives */}
        <div className="lg:col-span-2 card">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-base font-semibold text-gray-900">Recent Placement Drives</h2>
          </div>
          <div className="space-y-3">
            {opportunities.length === 0 ? (
              <p className="text-sm text-gray-400 text-center py-8">No opportunities yet</p>
            ) : opportunities.map(opp => (
              <div key={opp._id} className="flex items-center gap-4 p-3 rounded-xl hover:bg-gray-50 transition-colors">
                <div className="w-10 h-10 bg-indigo-500 rounded-xl flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                  {opp.companyName.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-800 truncate">{opp.companyName}</span>
                    <span className="text-sm font-bold text-gray-900 ml-2 flex-shrink-0">{opp.registeredCount || 0}</span>
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs text-gray-500">{opp.type}</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${opp.status === 'Open' ? 'bg-green-50 text-green-600' : 'bg-gray-100 text-gray-500'}`}>
                      {opp.status}
                    </span>
                    <span className="text-xs text-gray-400">by {opp.proctorId?.name || 'Unknown'}</span>
                  </div>
                </div>
                <TrendingUp className="w-4 h-4 text-green-500 flex-shrink-0" />
              </div>
            ))}
          </div>
        </div>

        {/* Platform Stats */}
        <div className="card">
          <div className="flex items-center gap-2 mb-5">
            <Globe className="w-4 h-4 text-indigo-500" />
            <h2 className="text-base font-semibold text-gray-900">Platform Stats</h2>
          </div>
          <div className="space-y-4">
            {[
              { label: 'Total Registrations', value: totalRegistrations, icon: '📋', color: 'text-indigo-600 bg-indigo-50' },
              { label: 'Verification Rate',   value: `${placementRate}%`,  icon: '🎯', color: 'text-green-600 bg-green-50' },
              { label: 'Total Drives',        value: totalOpportunities,   icon: '🏢', color: 'text-blue-600 bg-blue-50' },
              { label: 'Verified',            value: verifiedCount,        icon: '✅', color: 'text-amber-600 bg-amber-50' },
            ].map(s => (
              <div key={s.label} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                <div className={`w-10 h-10 rounded-xl ${s.color} flex items-center justify-center text-xl flex-shrink-0`}>
                  {s.icon}
                </div>
                <div>
                  <p className="text-lg font-bold text-gray-900">{s.value}</p>
                  <p className="text-xs text-gray-500">{s.label}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
