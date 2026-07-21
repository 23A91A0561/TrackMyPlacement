import { useState, useEffect, useRef } from 'react'
import {
  Download, FileText, Bell, X, Plus,
  Users, Clock, CheckCircle2, Calendar, AlertCircle,
} from 'lucide-react'
import {
  getOpportunities, createOpportunity, deleteOpportunity,
  getOpportunityStudents, verifyRegistration, sendReminder,
} from '../../api/proctor'
import { Badge }   from '../../components/ui/Badge'
import { Button }  from '../../components/ui/Button'
import { Modal }   from '../../components/ui/Modal'
import toast from 'react-hot-toast'
import clsx from 'clsx'
import * as XLSX from 'xlsx'
import { saveAs } from 'file-saver'

// ─── Status helpers ───────────────────────────────────────────────────────────
const statusConfig = {
  Pending:  { label: 'Pending',  dot: 'bg-red-500',    badge: 'bg-red-50 text-red-700' },
  Claimed:  { label: 'Claimed',  dot: 'bg-amber-500',  badge: 'bg-amber-50 text-amber-700' },
  Verified: { label: 'Verified', dot: 'bg-green-500',  badge: 'bg-green-50 text-green-700' },
}

// ─── Opportunity Detail Modal ─────────────────────────────────────────────────
function OpportunityDetailModal({ opp, onClose }) {
  const [students, setStudents]   = useState([])
  const [loading, setLoading]     = useState(true)
  const [verifying, setVerifying] = useState(null)
  const [reminding, setReminding] = useState(null)

  useEffect(() => {
    if (!opp) return
    const fetch = async () => {
      try {
        const res = await getOpportunityStudents(opp._id)
        setStudents(res.data)
      } catch {
        toast.error('Failed to load students')
      } finally {
        setLoading(false)
      }
    }
    fetch()
  }, [opp])

  const handleVerify = async (student) => {
    if (!student.registrationId) return toast.error('Student has not registered yet')
    setVerifying(student._id)
    try {
      await verifyRegistration(student.registrationId)
      toast.success(`${student.name} verified!`)
      setStudents(prev => prev.map(s =>
        s._id === student._id ? { ...s, status: 'Verified' } : s
      ))
    } catch (err) {
      toast.error(err.response?.data?.message || 'Verify failed')
    } finally {
      setVerifying(null)
    }
  }

  const handleRemind = async (student) => {
    if (!student.registrationId) return toast.error('No registration to remind')
    setReminding(student._id)
    try {
      await sendReminder(student.registrationId)
      toast.success(`Reminder sent to ${student.name}`)
      setStudents(prev => prev.map(s =>
        s._id === student._id ? { ...s, lastReminder: new Date().toISOString() } : s
      ))
    } catch {
      toast.error('Failed to send reminder')
    } finally {
      setReminding(null)
    }
  }

  const handleExcelDownload = () => {
    const rows = students.map(s => ({
      'Roll Number': s.rollNumber,
      'Name': s.name,
      'Email': s.collegeEmail,
      'Phone': s.studentMobile,
      'Department': s.department,
      'BTech CGPA': s.cgpaBTech,
      'Status': s.status,
      'Last Reminder': s.lastReminder ? new Date(s.lastReminder).toLocaleDateString('en-IN') : '-',
    }))
    const ws  = XLSX.utils.json_to_sheet(rows)
    const wb  = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, ws, 'Eligible Students')
    const buf = XLSX.write(wb, { type: 'array', bookType: 'xlsx' })
    saveAs(new Blob([buf], { type: 'application/octet-stream' }), `${opp.companyName}_students.xlsx`)
  }

  if (!opp) return null

  const registered = students.filter(s => s.registrationId).length
  const claimed    = students.filter(s => s.status === 'Claimed').length
  const verified   = students.filter(s => s.status === 'Verified').length
  const pending    = Math.max(0, students.length - claimed - verified)
  const formattedDate = new Date(opp.deadline).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })

  return (
    <Modal isOpen={!!opp} onClose={onClose} title={`${opp.companyName} — Details`} size="lg">
      <div className="p-6 space-y-6">
        {/* Company Info */}
        <div className="flex items-start gap-4 p-4 bg-gray-50 rounded-xl">
          <div className="w-14 h-14 rounded-2xl bg-indigo-500 flex items-center justify-center text-white font-bold text-2xl flex-shrink-0">
            {opp.companyName.charAt(0)}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3 flex-wrap">
              <h3 className="text-lg font-bold text-gray-900">{opp.companyName}</h3>
              <Badge color="blue">{opp.type}</Badge>
              <Badge color={opp.status === 'Open' ? 'green' : 'gray'} dot>{opp.status}</Badge>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-gray-600 mt-2">
              <Calendar className="w-3.5 h-3.5 text-red-400" />
              <span>Closes {formattedDate}</span>
            </div>
            <div className="mt-1 flex items-center gap-1.5 text-xs text-gray-500">
              <AlertCircle className="w-3.5 h-3.5 text-amber-500" />
              {opp.eligibility}
            </div>
          </div>
        </div>

        {/* Progress Cards */}
        <div className="grid grid-cols-4 gap-3">
          {[
            { label: 'Eligible', count: students.length, color: 'bg-indigo-50 text-indigo-700 border-indigo-100', icon: Users },
            { label: 'Pending',  count: pending,         color: 'bg-red-50 text-red-600 border-red-100',         icon: Clock },
            { label: 'Claimed',  count: claimed,         color: 'bg-amber-50 text-amber-700 border-amber-100',   icon: CheckCircle2 },
            { label: 'Verified', count: verified,        color: 'bg-green-50 text-green-700 border-green-100',   icon: CheckCircle2 },
          ].map(({ label, count, color, icon: Icon }) => (
            <div key={label} className={clsx('border rounded-xl p-3 text-center', color)}>
              <Icon className="w-5 h-5 mx-auto mb-1 opacity-70" />
              <p className="text-2xl font-bold">{count}</p>
              <p className="text-xs font-medium opacity-80">{label}</p>
            </div>
          ))}
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" size="sm" onClick={handleExcelDownload} id="download-excel-btn">
            <Download className="w-4 h-4" /> Download Excel
          </Button>
        </div>

        {/* Student Table */}
        <div>
          <h4 className="text-sm font-semibold text-gray-900 mb-3">Eligible Students ({students.length})</h4>
          {loading ? (
            <div className="flex justify-center py-8">
              <svg className="animate-spin w-6 h-6 text-indigo-600" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
              </svg>
            </div>
          ) : students.length === 0 ? (
            <div className="text-center py-10 text-gray-400 text-sm">No eligible students found.</div>
          ) : (
            <div className="border border-gray-100 rounded-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-100">
                      {['Roll No', 'Name', 'Email', 'Phone', 'Status', 'Last Reminder', 'Actions'].map(col => (
                        <th key={col} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">
                          {col}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {students.map((s) => {
                      const sc = statusConfig[s.status] || statusConfig.Pending
                      return (
                        <tr key={s._id} className="table-row group">
                          <td className="px-4 py-3 text-xs font-mono text-gray-500">{s.rollNumber}</td>
                          <td className="px-4 py-3 font-medium text-gray-900 whitespace-nowrap text-sm">{s.name}</td>
                          <td className="px-4 py-3 text-xs text-gray-500">{s.collegeEmail}</td>
                          <td className="px-4 py-3 text-xs text-gray-500 whitespace-nowrap">{s.studentMobile}</td>
                          <td className="px-4 py-3">
                            <span className={clsx('inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium', sc.badge)}>
                              <span className={clsx('w-1.5 h-1.5 rounded-full', sc.dot)} />
                              {sc.label}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-xs text-gray-500 whitespace-nowrap">
                            {s.lastReminder ? new Date(s.lastReminder).toLocaleDateString('en-IN') : '—'}
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-1.5">
                              {s.status !== 'Verified' && (
                                <button
                                  onClick={() => handleVerify(s)}
                                  disabled={verifying === s._id}
                                  className="px-2 py-1 text-xs bg-green-50 text-green-700 rounded-lg hover:bg-green-100 font-medium disabled:opacity-50"
                                >
                                  {verifying === s._id ? '…' : 'Verify'}
                                </button>
                              )}
                              <button
                                onClick={() => handleRemind(s)}
                                disabled={reminding === s._id}
                                className="px-2 py-1 text-xs bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 font-medium disabled:opacity-50"
                              >
                                <Bell className="w-3 h-3 inline mr-1" />
                                {reminding === s._id ? '…' : 'Remind'}
                              </button>
                            </div>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </Modal>
  )
}

// ─── Create Opportunity Modal ─────────────────────────────────────────────────
function CreateOpportunityModal({ onClose, onCreated }) {
  const [form, setForm] = useState({
    companyName: '', type: 'Full-time', description: '',
    eligibility: '', deadline: '', registrationLink: '',
    documents: '', status: 'Open',
  })
  const [eligibleFile, setEligibleFile] = useState(null)
  const [saving, setSaving] = useState(false)
  const fileRef = useRef()

  const handleCreate = async () => {
    if (!form.companyName || !form.deadline) return toast.error('Company name and deadline are required')
    setSaving(true)
    try {
      const fd = new FormData()
      Object.entries(form).forEach(([k, v]) => fd.append(k, v))
      if (eligibleFile) fd.append('eligibleFile', eligibleFile)

      await createOpportunity(fd)
      toast.success('Opportunity created!')
      onCreated()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Create failed')
    } finally {
      setSaving(false)
    }
  }

  const f = (label, key, type = 'text', placeholder = '') => (
    <div>
      <label className="block text-xs font-medium text-gray-600 mb-1">{label}</label>
      <input
        type={type}
        value={form[key]}
        placeholder={placeholder}
        onChange={e => setForm(p => ({ ...p, [key]: e.target.value }))}
        className="input text-sm"
      />
    </div>
  )

  return (
    <Modal isOpen onClose={onClose} title="Create Placement Opportunity" size="lg">
      <div className="p-6 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {f('Company Name', 'companyName', 'text', 'Google, Amazon…')}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Type</label>
            <select value={form.type} onChange={e => setForm(p => ({ ...p, type: e.target.value }))} className="input text-sm">
              <option>Full-time</option>
              <option>Internship</option>
              <option>Contract</option>
              <option>Part-time</option>
            </select>
          </div>
          {f('Eligibility', 'eligibility', 'text', 'BTech CGPA ≥ 7.5, CSE/ECE…')}
          {f('Deadline', 'deadline', 'date')}
          {f('Registration Link', 'registrationLink', 'url', 'https://...')}
          {f('Documents (comma-separated)', 'documents', 'text', 'Resume, Transcript…')}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Status</label>
            <select value={form.status} onChange={e => setForm(p => ({ ...p, status: e.target.value }))} className="input text-sm">
              <option>Open</option>
              <option>Closed</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">Description</label>
          <textarea
            value={form.description}
            onChange={e => setForm(p => ({ ...p, description: e.target.value }))}
            rows={3}
            className="input text-sm resize-none"
            placeholder="Describe the role…"
          />
        </div>

        {/* Eligible Roll Numbers CSV */}
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">
            Eligible Students File <span className="text-gray-400">(CSV/Excel with Roll Numbers)</span>
          </label>
          <div
            onClick={() => fileRef.current.click()}
            className="border-2 border-dashed border-gray-200 rounded-xl p-4 text-center cursor-pointer hover:border-indigo-300 hover:bg-indigo-50/30 transition-colors"
          >
            {eligibleFile ? (
              <p className="text-sm text-indigo-600 font-medium">{eligibleFile.name}</p>
            ) : (
              <p className="text-sm text-gray-400">Click to upload CSV/Excel with roll numbers</p>
            )}
          </div>
          <input
            ref={fileRef}
            type="file"
            accept=".csv,.xlsx,.xls"
            className="hidden"
            onChange={e => setEligibleFile(e.target.files[0])}
          />
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="secondary" size="sm" onClick={onClose}>Cancel</Button>
          <Button variant="primary" size="sm" onClick={handleCreate} disabled={saving}>
            {saving ? 'Creating…' : 'Create Opportunity'}
          </Button>
        </div>
      </div>
    </Modal>
  )
}

// ─── Main Component ───────────────────────────────────────────────────────────
export default function ProctorOpportunities() {
  const [opportunities, setOpportunities] = useState([])
  const [loading, setLoading]             = useState(true)
  const [selected, setSelected]           = useState(null)
  const [showCreate, setShowCreate]       = useState(false)

  const load = async () => {
    try {
      const res = await getOpportunities()
      setOpportunities(res.data)
    } catch {
      toast.error('Failed to load opportunities')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const handleDelete = async (id, name, e) => {
    e.stopPropagation()
    if (!confirm(`Delete opportunity for ${name}?`)) return
    try {
      await deleteOpportunity(id)
      toast.success('Deleted')
      setOpportunities(prev => prev.filter(o => o._id !== id))
    } catch (err) {
      console.error('Delete opportunity failed:', err)
      const msg = err.response?.data?.message || 'Delete failed'
      toast.error(msg)
    }
  }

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
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Opportunities</h1>
          <p className="text-sm text-gray-500 mt-0.5">{opportunities.length} placement drives</p>
        </div>
        <Button variant="primary" size="sm" onClick={() => setShowCreate(true)} id="create-opp-btn">
          <Plus className="w-4 h-4" /> Create Opportunity
        </Button>
      </div>

      {opportunities.length === 0 ? (
        <div className="card text-center py-16">
          <div className="w-14 h-14 bg-indigo-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <FileText className="w-7 h-7 text-indigo-400" />
          </div>
          <p className="text-gray-500 text-sm">No opportunities yet. Create your first one!</p>
          <Button variant="primary" size="sm" className="mt-4" onClick={() => setShowCreate(true)}>
            <Plus className="w-4 h-4" /> Create Opportunity
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
          {opportunities.map(opp => {
            const daysLeft    = Math.ceil((new Date(opp.deadline) - new Date()) / 86400000)
            const formattedDate = new Date(opp.deadline).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })

            return (
              <div
                key={opp._id}
                onClick={() => setSelected(opp)}
                className="card card-hover cursor-pointer animate-slide-up"
                id={`opp-card-${opp._id}`}
              >
                <div className="flex items-start gap-3 mb-4">
                  <div className="w-12 h-12 rounded-xl bg-indigo-500 flex items-center justify-center text-white font-bold text-xl flex-shrink-0">
                    {opp.companyName.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-gray-900">{opp.companyName}</h3>
                    <div className="flex items-center gap-2 mt-0.5">
                      <Badge color="blue">{opp.type}</Badge>
                      <Badge color={opp.status === 'Open' ? 'green' : 'gray'} dot>{opp.status}</Badge>
                    </div>
                  </div>
                  <span className={clsx('text-xs font-semibold px-2 py-1 rounded-lg flex-shrink-0', daysLeft < 3 ? 'bg-red-50 text-red-600' : 'bg-amber-50 text-amber-700')}>
                    {daysLeft > 0 ? `${daysLeft}d left` : 'Expired'}
                  </span>
                </div>

                <p className="text-xs text-gray-500 mb-4 leading-relaxed line-clamp-2">{opp.description}</p>

                {/* Progress */}
                <div className="grid grid-cols-4 gap-1.5 text-center mb-4">
                  {[
                    { label: 'Eligible',  val: opp.eligibleRollNumbers?.length || 0, color: 'text-indigo-600' },
                    { label: 'Pending',   val: opp.pendingCount ?? Math.max(0, (opp.eligibleRollNumbers?.length || 0) - (opp.claimedCount || 0) - (opp.verifiedCount || 0)), color: 'text-red-500' },
                    { label: 'Claimed',   val: opp.claimedCount || 0,                 color: 'text-amber-600' },
                    { label: 'Verified',  val: opp.verifiedCount || 0,                color: 'text-green-600' },
                  ].map(stat => (
                    <div key={stat.label} className="bg-gray-50 rounded-xl py-2 px-1">
                      <p className={clsx('text-base font-bold', stat.color)}>{stat.val}</p>
                      <p className="text-[10px] text-gray-400 font-medium truncate">{stat.label}</p>
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between text-xs text-gray-400 pt-3 border-t border-gray-100">
                  <div className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5" /> Closes {formattedDate}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-indigo-600 font-medium">View details →</span>
                    <button
                      onClick={(e) => handleDelete(opp._id, opp.companyName, e)}
                      className="text-red-400 hover:text-red-600 font-medium"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      <OpportunityDetailModal opp={selected} onClose={() => setSelected(null)} />

      {showCreate && (
        <CreateOpportunityModal
          onClose={() => setShowCreate(false)}
          onCreated={() => { setShowCreate(false); load() }}
        />
      )}
    </div>
  )
}
