import { useState, useEffect } from 'react'
import { Calendar, AlertCircle, Briefcase } from 'lucide-react'
import { getAdminOpportunities } from '../../api/admin'
import { Badge } from '../../components/ui/Badge'
import { SearchBar } from '../../components/ui/SearchBar'
import toast from 'react-hot-toast'
import clsx from 'clsx'

export default function AdminOpportunities() {
  const [opportunities, setOpportunities] = useState([])
  const [loading, setLoading]             = useState(true)
  const [search, setSearch]               = useState('')

  useEffect(() => {
    const load = async () => {
      try {
        const res = await getAdminOpportunities()
        setOpportunities(res.data)
      } catch {
        toast.error('Failed to load opportunities')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const filtered = opportunities.filter(o =>
    o.companyName.toLowerCase().includes(search.toLowerCase()) ||
    (o.proctorId?.name || '').toLowerCase().includes(search.toLowerCase()) ||
    o.type.toLowerCase().includes(search.toLowerCase())
  )

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <svg className="animate-spin w-7 h-7 text-indigo-600" viewBox="0 0 24 24" fill="none">
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
      </svg>
    </div>
  )

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">All Opportunities</h1>
        <p className="text-sm text-gray-500 mt-1">{opportunities.length} placement drives across all proctors</p>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: 'Total',  value: opportunities.length,                           color: 'text-indigo-600 bg-indigo-50' },
          { label: 'Open',   value: opportunities.filter(o => o.status === 'Open').length, color: 'text-green-600 bg-green-50' },
          { label: 'Closed', value: opportunities.filter(o => o.status === 'Closed').length, color: 'text-gray-600 bg-gray-50' },
        ].map(s => (
          <div key={s.label} className={`rounded-xl px-4 py-3 text-center border ${s.color.includes('indigo') ? 'border-indigo-100' : s.color.includes('green') ? 'border-green-100' : 'border-gray-100'}`}>
            <p className={`text-2xl font-bold ${s.color.split(' ')[0]}`}>{s.value}</p>
            <p className="text-xs text-gray-500 mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      <SearchBar
        placeholder="Search by company, proctor, type…"
        value={search}
        onChange={e => setSearch(e.target.value)}
      />

      {filtered.length === 0 ? (
        <div className="card text-center py-16">
          <Briefcase className="w-12 h-12 mx-auto text-gray-200 mb-3" />
          <p className="text-gray-400 text-sm">No opportunities found</p>
        </div>
      ) : (
        <div className="card p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50/80">
                  {['Company', 'Type', 'Proctor', 'Eligible', 'Registered', 'Status', 'Deadline'].map(col => (
                    <th key={col} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.map(opp => {
                  const daysLeft  = Math.ceil((new Date(opp.deadline) - new Date()) / 86400000)
                  const dateStr   = new Date(opp.deadline).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
                  return (
                    <tr key={opp._id} className="table-row">
                      <td className="px-4 py-3.5 font-medium text-gray-900 whitespace-nowrap">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-lg bg-indigo-500 flex items-center justify-center text-white font-bold text-xs flex-shrink-0">
                            {opp.companyName.charAt(0)}
                          </div>
                          {opp.companyName}
                        </div>
                      </td>
                      <td className="px-4 py-3.5"><Badge color="blue">{opp.type}</Badge></td>
                      <td className="px-4 py-3.5 text-xs text-gray-500">{opp.proctorId?.name || '—'}</td>
                      <td className="px-4 py-3.5 text-xs text-gray-700 font-medium">{opp.eligibleRollNumbers?.length || 0}</td>
                      <td className="px-4 py-3.5 text-xs text-gray-700 font-medium">{opp.registeredCount || 0}</td>
                      <td className="px-4 py-3.5">
                        <span className={clsx(
                          'text-xs px-2.5 py-0.5 rounded-full font-medium',
                          opp.status === 'Open' ? 'bg-green-50 text-green-700' : 'bg-gray-100 text-gray-500'
                        )}>
                          {opp.status}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-gray-500 whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5" />
                          {dateStr}
                          {daysLeft >= 0 && daysLeft <= 3 && (
                            <span className="text-red-500 font-medium ml-1">({daysLeft}d)</span>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          <div className="px-4 py-3 border-t border-gray-100 bg-gray-50/50">
            <p className="text-xs text-gray-500">Showing {filtered.length} of {opportunities.length} opportunities</p>
          </div>
        </div>
      )}
    </div>
  )
}
