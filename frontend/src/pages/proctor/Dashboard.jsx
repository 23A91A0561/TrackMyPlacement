import { useState, useEffect } from 'react'
import { Users, Clock, Briefcase, CalendarCheck, ChevronRight, AlertTriangle } from 'lucide-react'
import { StatCard } from '../../components/ui/StatCard'
import { Badge }    from '../../components/ui/Badge'
import { getProctorDashboard } from '../../api/proctor'
import toast from 'react-hot-toast'
import clsx from 'clsx'

export default function ProctorDashboard() {
  const [data, setData]       = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await getProctorDashboard()
        setData(res.data)
      } catch {
        toast.error('Failed to load dashboard')
      } finally {
        setLoading(false)
      }
    }
    fetch()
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

  const { totalStudents, activeOpps, pendingCount, claimedCount, verifiedCount, todayDeadlines, recentActivity, closingSoon } = data

  const total = pendingCount + claimedCount + verifiedCount || 1

  const stats = [
    { label: 'Total Students',        value: totalStudents,  icon: Users,        color: 'indigo', sub: 'Under your proctor group' },
    { label: 'Pending Registrations', value: pendingCount,   icon: Clock,        color: 'red',    sub: 'Need follow-up' },
    { label: "Today's Deadlines",     value: todayDeadlines, icon: CalendarCheck, color: 'amber', sub: 'Closing soon' },
    { label: 'Active Opportunities',  value: activeOpps,     icon: Briefcase,    color: 'green',  sub: 'Open for registration' },
  ]

  const activityColors = {
    Verified: 'bg-green-100 text-green-600',
    Claimed:  'bg-amber-100 text-amber-600',
    Pending:  'bg-red-100 text-red-600',
  }

  const formatTime = (date) => {
    if (!date) return ''
    const diff = Date.now() - new Date(date).getTime()
    const mins = Math.floor(diff / 60000)
    if (mins < 60) return `${mins} mins ago`
    const hrs = Math.floor(mins / 60)
    if (hrs < 24) return `${hrs} hour${hrs > 1 ? 's' : ''} ago`
    return `${Math.floor(hrs / 24)} day${Math.floor(hrs / 24) > 1 ? 's' : ''} ago`
  }

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-sm text-gray-500 mt-1">Overview of your assigned students and placement activities.</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {stats.map((s, i) => <StatCard key={i} {...s} />)}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Activity */}
        <div className="lg:col-span-2 card">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-base font-semibold text-gray-900">Recent Activity</h2>
          </div>
          <div className="space-y-3">
            {recentActivity.length === 0 ? (
              <p className="text-sm text-gray-400 text-center py-8">No recent activity</p>
            ) : recentActivity.map((a, i) => (
              <div key={i} className="flex items-center gap-3 py-2.5 border-b border-gray-50 last:border-0">
                <div className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 ${activityColors[a.status] || 'bg-gray-100 text-gray-500'}`}>
                  <div className="w-2 h-2 rounded-full bg-current" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-gray-700 leading-snug">
                    <span className="font-medium">{a.studentId?.name || 'Student'}</span>
                    {' '}→ {a.opportunityId?.companyName || 'Opportunity'}
                    {' '}— <span className="capitalize">{a.status}</span>
                  </p>
                  <p className="text-xs text-gray-400 mt-0.5">{formatTime(a.updatedAt)}</p>
                </div>
                <span className={clsx(
                  'text-xs px-2 py-0.5 rounded-full font-medium',
                  a.status === 'Verified' ? 'bg-green-50 text-green-700' :
                  a.status === 'Claimed'  ? 'bg-amber-50 text-amber-700' :
                  'bg-red-50 text-red-600'
                )}>
                  {a.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Closing Soon */}
        <div className="card">
          <div className="flex items-center gap-2 mb-5">
            <AlertTriangle className="w-4 h-4 text-amber-500" />
            <h2 className="text-base font-semibold text-gray-900">Closing Soon</h2>
          </div>
          <div className="space-y-3">
            {closingSoon.length === 0 ? (
              <p className="text-sm text-gray-400 text-center py-4">No upcoming deadlines</p>
            ) : closingSoon.map(opp => {
              const daysLeft = Math.ceil((new Date(opp.deadline) - new Date()) / 86400000)
              return (
                <div key={opp._id} className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors cursor-pointer">
                  <div className="w-9 h-9 rounded-xl bg-indigo-500 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                    {opp.companyName.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-800 truncate">{opp.companyName}</p>
                    <p className="text-xs text-gray-500">{opp.type}</p>
                  </div>
                  <span className={`text-xs font-semibold px-2 py-1 rounded-lg ${daysLeft < 3 ? 'bg-red-50 text-red-600' : 'bg-amber-50 text-amber-600'}`}>
                    {daysLeft}d
                  </span>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* Registration Overview */}
      <div className="card">
        <h2 className="text-base font-semibold text-gray-900 mb-5">Registration Overview</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { label: 'Pending',  count: pendingCount,  color: 'bg-red-500',   pct: Math.round((pendingCount / total) * 100) },
            { label: 'Claimed',  count: claimedCount,  color: 'bg-amber-500', pct: Math.round((claimedCount / total) * 100) },
            { label: 'Verified', count: verifiedCount, color: 'bg-green-500', pct: Math.round((verifiedCount / total) * 100) },
          ].map(item => (
            <div key={item.label} className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600 font-medium">{item.label}</span>
                <span className="text-sm font-bold text-gray-900">{item.count}</span>
              </div>
              <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                <div className={`h-full rounded-full transition-all duration-700 ${item.color}`} style={{ width: `${item.pct}%` }} />
              </div>
              <p className="text-xs text-gray-400">{item.pct}% of total</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
