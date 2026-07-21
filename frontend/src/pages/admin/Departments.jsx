import { useState, useEffect } from 'react'
import { getProctors } from '../../api/admin'
import { getStudents } from '../../api/proctor'
import toast from 'react-hot-toast'

const DEPT_COLORS = {
  'CSE':  'bg-blue-500',
  'ECE':  'bg-purple-500',
  'MECH': 'bg-amber-500',
  'EEE':  'bg-green-500',
  'CIVIL':'bg-red-500',
  'DS':   'bg-indigo-500',
}

function getColor(dept) {
  return DEPT_COLORS[dept?.toUpperCase()] || 'bg-gray-400'
}

export default function AdminDepartments() {
  const [proctors, setProctors]   = useState([])
  const [loading, setLoading]     = useState(true)

  useEffect(() => {
    const load = async () => {
      try {
        const res = await getProctors()
        setProctors(res.data)
      } catch {
        toast.error('Failed to load data')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  // Group proctors by department
  const deptMap = {}
  for (const p of proctors) {
    const dept = p.department || 'Unknown'
    if (!deptMap[dept]) {
      deptMap[dept] = { proctorCount: 0, studentCount: 0, pendingCount: 0, verifiedCount: 0 }
    }
    deptMap[dept].proctorCount  += 1
    deptMap[dept].studentCount  += p.studentCount  || 0
    deptMap[dept].pendingCount  += p.pendingCount   || 0
    deptMap[dept].verifiedCount += p.verifiedCount  || 0
  }

  const departments = Object.entries(deptMap).map(([name, data]) => ({ name, ...data }))
  const maxStudents = Math.max(...departments.map(d => d.studentCount), 1)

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
        <h1 className="text-2xl font-bold text-gray-900">Departments</h1>
        <p className="text-sm text-gray-500 mt-1">Overview of all departments derived from proctor assignments.</p>
      </div>

      {departments.length === 0 ? (
        <div className="card text-center py-16">
          <p className="text-gray-400 text-sm">No departments found. Add proctors with department assignments.</p>
        </div>
      ) : (
        <>
          {/* Summary Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {[
              { label: 'Departments', value: departments.length,                            color: 'text-indigo-600 bg-indigo-50' },
              { label: 'Proctors',    value: proctors.length,                               color: 'text-purple-600 bg-purple-50' },
              { label: 'Students',    value: departments.reduce((a, d) => a + d.studentCount, 0), color: 'text-blue-600 bg-blue-50' },
              { label: 'Pending',     value: departments.reduce((a, d) => a + d.pendingCount, 0), color: 'text-red-600 bg-red-50' },
              { label: 'Verified',    value: departments.reduce((a, d) => a + d.verifiedCount, 0), color: 'text-green-600 bg-green-50' },
            ].map(s => (
              <div key={s.label} className="bg-white border border-gray-100 rounded-xl px-4 py-3 text-center shadow-card">
                <p className={`text-2xl font-bold ${s.color.split(' ')[0]}`}>{s.value}</p>
                <p className="text-xs text-gray-500 mt-0.5">{s.label}</p>
              </div>
            ))}
          </div>

          {/* Department Cards */}
          <div className="card">
            <h2 className="text-base font-semibold text-gray-900 mb-5">Department Breakdown</h2>
            <div className="space-y-4">
              {departments.map(dept => {
                const pct   = Math.round((dept.studentCount / maxStudents) * 100)
                const color = getColor(dept.name)
                const abbr  = dept.name.slice(0, 3).toUpperCase()
                return (
                  <div key={dept.name} className="flex items-center gap-4 p-3 rounded-xl hover:bg-gray-50 transition-colors">
                    <div className={`w-10 h-10 ${color} rounded-xl flex items-center justify-center text-white text-xs font-bold flex-shrink-0`}>
                      {abbr}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-sm font-medium text-gray-800">{dept.name}</span>
                        <div className="flex items-center gap-3 text-xs text-gray-500 ml-2">
                          <span>{dept.proctorCount} proctors</span>
                          <span className="font-bold text-gray-900">{dept.studentCount} students</span>
                        </div>
                      </div>
                      <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${color} transition-all duration-700`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <div className="flex items-center gap-3 mt-1 text-xs">
                        {dept.pendingCount > 0 && (
                          <span className="text-red-500 font-medium">{dept.pendingCount} pending</span>
                        )}
                        {dept.verifiedCount > 0 && (
                          <span className="text-green-600 font-medium">{dept.verifiedCount} verified</span>
                        )}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </>
      )}
    </div>
  )
}
