import { useState, useEffect } from 'react'
import {
  Calendar, Clock, FileText, CheckCircle2,
  ExternalLink, GraduationCap, Bell, LogOut,
  AlertCircle, CheckSquare, Square, Briefcase
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { getStudentDashboard, openRegistration, claimRegistration } from '../../api/student'
import { Badge }   from '../../components/ui/Badge'
import { Button }  from '../../components/ui/Button'
import { Avatar }  from '../../components/ui/Avatar'
import { useAuth } from '../../context/AuthContext'
import toast from 'react-hot-toast'
import clsx from 'clsx'

// ─── Status config ────────────────────────────────────────────────────────────
const statusConfig = {
  Pending:  { label: 'Pending',  dot: 'bg-red-500',    badge: 'bg-red-50 text-red-700' },
  Claimed:  { label: 'Claimed',  dot: 'bg-amber-500',  badge: 'bg-amber-50 text-amber-700' },
  Verified: { label: 'Verified', dot: 'bg-green-500',  badge: 'bg-green-50 text-green-700' },
}

// ─── Countdown ────────────────────────────────────────────────────────────────
function Countdown({ deadline }) {
  const [timeLeft, setTimeLeft] = useState('')
  const [isUrgent, setIsUrgent] = useState(false)

  useEffect(() => {
    const calc = () => {
      const diff = new Date(deadline) - new Date()
      if (diff <= 0) { setTimeLeft('Closed'); return }
      const days = Math.floor(diff / 86400000)
      const hrs  = Math.floor((diff % 86400000) / 3600000)
      const mins = Math.floor((diff % 3600000) / 60000)
      setIsUrgent(days < 3)
      setTimeLeft(days > 0 ? `${days}d ${hrs}h left` : `${hrs}h ${mins}m left`)
    }
    calc()
    const id = setInterval(calc, 60000)
    return () => clearInterval(id)
  }, [deadline])

  return (
    <span className={clsx(
      'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold',
      isUrgent ? 'bg-red-50 text-red-600' : 'bg-amber-50 text-amber-700'
    )}>
      <Clock className="w-3 h-3" />
      {timeLeft}
    </span>
  )
}

// ─── Opportunity Card ─────────────────────────────────────────────────────────
function OpportunityCard({ opportunity, onDataRefresh }) {
  const {
    _id, companyName, type, description,
    eligibility, deadline, registrationLink, documents, registration,
  } = opportunity

  const status  = registration?.status || null
  const sc      = status ? (statusConfig[status] || statusConfig.Pending) : null
  const [claiming, setClaiming] = useState(false)
  const [registering, setRegistering] = useState(false)

  const formattedDate = new Date(deadline).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })

  const handleOpenRegistration = async () => {
    setRegistering(true)
    try {
      const res = await openRegistration(_id)
      if (res.registrationLink) window.open(res.registrationLink, '_blank')
      else toast.success('Registration opened! Mark as completed when done.')
      onDataRefresh()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to open registration')
    } finally {
      setRegistering(false)
    }
  }

  const handleClaim = async () => {
    if (status === 'Verified') return toast('Registration already verified', { icon: '✅' })
    setClaiming(true)
    try {
      await claimRegistration(_id)
      toast.success(status === 'Claimed' ? 'Marked as Pending' : '✅ Marked as Completed!')
      onDataRefresh()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update status')
    } finally {
      setClaiming(false)
    }
  }

  const isClaimed = status === 'Claimed' || status === 'Verified'

  return (
    <div className="card card-hover animate-slide-up flex flex-col gap-4">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-indigo-500 flex items-center justify-center text-white font-bold text-lg flex-shrink-0">
            {companyName.charAt(0)}
          </div>
          <div>
            <h3 className="font-semibold text-gray-900 text-sm">{companyName}</h3>
            <div className="flex items-center gap-2 mt-0.5">
              <Badge color="blue">{type}</Badge>
            </div>
          </div>
        </div>
        {sc ? (
          <div className={clsx('inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold', sc.badge)}>
            <span className={clsx('w-1.5 h-1.5 rounded-full', sc.dot)} />
            {sc.label}
          </div>
        ) : (
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-500">
            Not Registered
          </div>
        )}
      </div>

      {/* Description */}
      <p className="text-xs text-gray-500 leading-relaxed line-clamp-2">{description}</p>

      {/* Eligibility */}
      <div className="p-3 bg-gray-50 rounded-xl">
        <p className="text-xs font-semibold text-gray-700 mb-1 flex items-center gap-1.5">
          <AlertCircle className="w-3.5 h-3.5 text-amber-500" /> Eligibility
        </p>
        <p className="text-xs text-gray-600 leading-relaxed">{eligibility}</p>
      </div>

      {/* Deadline + Countdown */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-xs text-gray-500">
          <Calendar className="w-3.5 h-3.5 text-gray-400" />
          Closes {formattedDate}
        </div>
        <Countdown deadline={deadline} />
      </div>

      {/* Required Documents */}
      {documents?.length > 0 && (
        <div>
          <p className="text-xs font-semibold text-gray-700 mb-2 flex items-center gap-1.5">
            <FileText className="w-3.5 h-3.5 text-indigo-500" /> Required Documents
          </p>
          <div className="flex flex-wrap gap-1.5">
            {documents.map(doc => (
              <span key={doc} className="px-2.5 py-1 bg-indigo-50 text-indigo-600 text-xs rounded-lg font-medium">
                {doc}
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="border-t border-gray-100" />

      {/* Action Buttons */}
      <div className="flex flex-col gap-2">
        <Button
          variant="primary"
          className="w-full justify-center"
          onClick={handleOpenRegistration}
          disabled={registering}
          id={`register-btn-${_id}`}
        >
          <ExternalLink className="w-4 h-4" />
          {registering ? 'Opening…' : 'Open Registration'}
        </Button>

        {status && (
          <button
            onClick={handleClaim}
            disabled={claiming || status === 'Verified'}
            className={clsx(
              'flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-xs font-medium transition-all duration-150 w-full',
              isClaimed
                ? 'bg-green-50 text-green-700 border border-green-200'
                : 'bg-gray-50 text-gray-600 border border-gray-200 hover:bg-gray-100',
              (claiming || status === 'Verified') && 'opacity-60 cursor-not-allowed'
            )}
            id={`claim-checkbox-${_id}`}
          >
            {isClaimed
              ? <CheckSquare className="w-4 h-4 text-green-600 flex-shrink-0" />
              : <Square className="w-4 h-4 flex-shrink-0" />
            }
            {status === 'Verified' ? '✅ Registration Verified by Proctor' :
             isClaimed ? '✔ I Have Completed Registration' : '☐ Mark as Completed'}
          </button>
        )}
      </div>
    </div>
  )
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function StudentDashboard() {
  const navigate = useNavigate()
  const { user, logout } = useAuth()

  const [opportunities, setOpportunities] = useState([])
  const [stats, setStats]                 = useState({ total: 0, pending: 0, claimed: 0, verified: 0 })
  const [loading, setLoading]             = useState(true)
  const [filter, setFilter]               = useState('All')

  const today = new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })

  const load = async () => {
    try {
      const res = await getStudentDashboard()
      setOpportunities(res.data)
      setStats(res.stats)
    } catch {
      toast.error('Failed to load dashboard')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const filtered = filter === 'All'
    ? opportunities
    : opportunities.filter(o => o.type === filter)

  const initials = user?.name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || 'ST'

  if (loading) return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <svg className="animate-spin w-8 h-8 text-indigo-600" viewBox="0 0 24 24" fill="none">
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
      </svg>
    </div>
  )

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="sticky top-0 z-20 bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-indigo-600 rounded-xl flex items-center justify-center">
              <GraduationCap className="w-4 h-4 text-white" />
            </div>
            <div className="hidden sm:block">
              <p className="text-sm font-bold text-gray-900 leading-tight">Campus Placement AI</p>
              <p className="text-xs text-indigo-500 leading-tight">Student Portal</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button className="p-2 rounded-xl text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors relative">
              <Bell className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 pl-3 border-l border-gray-100">
              <Avatar initials={initials} color="bg-indigo-500" size="sm" />
              <div className="hidden sm:block">
                <p className="text-sm font-semibold text-gray-900 leading-tight">{user?.name}</p>
                <p className="text-xs text-gray-400 leading-tight">{user?.rollNumber} · {user?.department}</p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="ml-1 p-2 rounded-xl text-gray-400 hover:bg-red-50 hover:text-red-500 transition-colors"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Banner */}
        <div className="mb-8 animate-fade-in">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
            <div>
              <p className="text-sm text-gray-500 mb-1">{today}</p>
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
                Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 17 ? 'afternoon' : 'evening'}, {user?.name?.split(' ')[0]} 👋
              </h1>
              <p className="text-gray-500 mt-1.5 text-sm">
                You have{' '}
                <span className="font-semibold text-indigo-600">{stats.pending} pending</span> and{' '}
                <span className="font-semibold text-amber-600">{stats.claimed} claimed</span> registrations.
              </p>
            </div>
          </div>
        </div>

        {/* Stats Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
          {[
            { label: 'Eligible Opportunities', value: stats.total,    color: 'text-indigo-600', bg: 'bg-indigo-50' },
            { label: 'Pending',                value: stats.pending,  color: 'text-red-600',    bg: 'bg-red-50' },
            { label: 'Claimed',                value: stats.claimed,  color: 'text-amber-600',  bg: 'bg-amber-50' },
            { label: 'Verified',               value: stats.verified, color: 'text-green-600',  bg: 'bg-green-50' },
          ].map((s, i) => (
            <div key={i} className="bg-white border border-gray-100 rounded-xl px-4 py-3 flex items-center gap-3 shadow-card animate-slide-up">
              <div className={clsx('w-9 h-9 rounded-xl flex items-center justify-center text-lg font-bold', s.bg, s.color)}>
                {s.value}
              </div>
              <p className="text-xs text-gray-500 font-medium leading-snug">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Filter */}
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Your Opportunities</h2>
            <p className="text-sm text-gray-500">{filtered.length} positions you're eligible for</p>
          </div>
          <select
            value={filter}
            onChange={e => setFilter(e.target.value)}
            className="text-xs border border-gray-200 rounded-xl px-3 py-2 bg-white text-gray-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
          >
            <option>All</option>
            <option>Full-time</option>
            <option>Internship</option>
          </select>
        </div>

        {filtered.length === 0 ? (
          <div className="card text-center py-16">
            <div className="w-14 h-14 bg-indigo-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Briefcase className="w-7 h-7 text-indigo-300" />
            </div>
            <p className="text-gray-500 text-sm">No eligible opportunities at this time.</p>
            <p className="text-gray-400 text-xs mt-1">Check back with your proctor.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
            {filtered.map(opp => (
              <OpportunityCard
                key={opp._id}
                opportunity={opp}
                onDataRefresh={load}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
