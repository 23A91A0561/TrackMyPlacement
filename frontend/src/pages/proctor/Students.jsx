import { useState, useEffect, useRef } from 'react'
import { Upload, Download, GraduationCap, Pencil, Trash2 } from 'lucide-react'
import { getStudents, importStudents, updateStudent, deleteStudent } from '../../api/proctor'
import { SearchBar } from '../../components/ui/SearchBar'
import { Button }    from '../../components/ui/Button'
import { Modal }     from '../../components/ui/Modal'
import toast from 'react-hot-toast'
import clsx from 'clsx'
import * as XLSX from 'xlsx'
import { saveAs } from 'file-saver'

function CGPABadge({ value }) {
  const v     = parseFloat(value) || 0
  const color = v >= 8.5 ? 'text-green-600 bg-green-50' : v >= 7 ? 'text-amber-600 bg-amber-50' : 'text-red-600 bg-red-50'
  return (
    <span className={clsx('px-2 py-0.5 rounded-lg text-xs font-semibold', color)}>
      {v.toFixed(2)}
    </span>
  )
}

function BacklogBadge({ value }) {
  const v = parseInt(value) || 0
  return (
    <span className={clsx('px-2 py-0.5 rounded-lg text-xs font-semibold',
      v === 0 ? 'text-green-600 bg-green-50' : 'text-red-600 bg-red-50')}>
      {v}
    </span>
  )
}

// ── Edit Student Modal ─────────────────────────────────────────────────────
function EditStudentModal({ student, onClose, onSaved }) {
  const [form, setForm] = useState({
    name:          student.name          || '',
    collegeEmail:  student.collegeEmail  || '',
    studentMobile: student.studentMobile || '',
    parentMobile:  student.parentMobile  || '',
    college:       student.college       || '',
    branch:        student.branch        || '',
    department:    student.department    || '',
    section:       student.section       || '',
    gender:        student.gender        || '',
    sscCgpa:       student.sscCgpa       ?? '',
    interPercent:  student.interPercent  ?? '',
    diplomaCgpa:   student.diplomaCgpa   ?? '',
    btechCgpa:     student.btechCgpa     ?? '',
    backlogs:      student.backlogs      ?? '',
  })
  const [saving, setSaving] = useState(false)

  const handleSave = async () => {
    setSaving(true)
    try {
      await updateStudent(student._id, form)
      toast.success('Student updated')
      onSaved()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed')
    } finally {
      setSaving(false)
    }
  }

  const field = (label, key, type = 'text') => (
    <div>
      <label className="block text-xs font-medium text-gray-600 mb-1">{label}</label>
      <input
        type={type}
        value={form[key]}
        onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
        className="input text-sm"
      />
    </div>
  )

  const select = (label, key, options) => (
    <div>
      <label className="block text-xs font-medium text-gray-600 mb-1">{label}</label>
      <select
        value={form[key]}
        onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
        className="input text-sm"
      >
        <option value="">— Select —</option>
        {options.map(o => <option key={o} value={o}>{o}</option>)}
      </select>
    </div>
  )

  return (
    <Modal isOpen onClose={onClose} title={`Edit — ${student.name}`} size="lg">
      <div className="p-6 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {field('Student Name',    'name')}
          {field('College Email',   'collegeEmail',  'email')}
          {field('Student Mobile',  'studentMobile', 'tel')}
          {field('Parent Mobile',   'parentMobile',  'tel')}
          {field('College',         'college')}
          {field('Branch',          'branch')}
          {field('Department',      'department')}
          {field('Section',         'section')}
          {select('Gender', 'gender', ['Male', 'Female', 'Other'])}
          {field('SSC CGPA (10th)', 'sscCgpa',      'number')}
          {field('Inter %',         'interPercent',  'number')}
          {field('Diploma CGPA',    'diplomaCgpa',   'number')}
          {field('B.Tech CGPA',     'btechCgpa',     'number')}
          {field('Backlogs (BL)',   'backlogs',      'number')}
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="secondary" size="sm" onClick={onClose}>Cancel</Button>
          <Button variant="primary"   size="sm" onClick={handleSave} disabled={saving}>
            {saving ? 'Saving…' : 'Save Changes'}
          </Button>
        </div>
      </div>
    </Modal>
  )
}

// ── Import Result Modal ────────────────────────────────────────────────────
function ImportResultModal({ result, onClose }) {
  return (
    <Modal isOpen onClose={onClose} title="Import Result">
      <div className="p-6 space-y-4">
        <div className="grid grid-cols-3 gap-3 text-center">
          <div className="p-4 bg-green-50 rounded-xl border border-green-100">
            <p className="text-2xl font-bold text-green-600">{result.inserted}</p>
            <p className="text-xs text-green-600 mt-1">Inserted</p>
          </div>
          <div className="p-4 bg-blue-50 rounded-xl border border-blue-100">
            <p className="text-2xl font-bold text-blue-600">{result.updated}</p>
            <p className="text-xs text-blue-600 mt-1">Updated</p>
          </div>
          <div className="p-4 bg-red-50 rounded-xl border border-red-100">
            <p className="text-2xl font-bold text-red-600">{result.failed}</p>
            <p className="text-xs text-red-600 mt-1">Failed</p>
          </div>
        </div>
        {result.errors?.length > 0 && (
          <div className="max-h-40 overflow-y-auto bg-gray-50 rounded-xl p-3 space-y-1">
            {result.errors.map((e, i) => (
              <p key={i} className="text-xs text-red-500">{e}</p>
            ))}
          </div>
        )}
        <div className="flex justify-end">
          <Button variant="primary" size="sm" onClick={onClose}>Done</Button>
        </div>
      </div>
    </Modal>
  )
}

// ── Main Page ──────────────────────────────────────────────────────────────
export default function ProctorStudents() {
  const [students, setStudents]         = useState([])
  const [loading, setLoading]           = useState(true)
  const [search, setSearch]             = useState('')
  const [editStudent, setEditStudent]   = useState(null)
  const [importResult, setImportResult] = useState(null)
  const [importing, setImporting]       = useState(false)
  const fileRef = useRef()

  const load = async () => {
    try {
      const res = await getStudents()
      setStudents(res.data)
    } catch {
      toast.error('Failed to load students')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const filtered = students.filter(s =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.rollNumber.toLowerCase().includes(search.toLowerCase()) ||
    s.collegeEmail.toLowerCase().includes(search.toLowerCase()) ||
    (s.branch || '').toLowerCase().includes(search.toLowerCase())
  )

  const handleFileUpload = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    setImporting(true)
    try {
      const res = await importStudents(file)
      setImportResult(res)
      await load()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Import failed')
    } finally {
      setImporting(false)
      e.target.value = ''
    }
  }

  const handleDelete = async (student) => {
    if (!confirm(`Delete ${student.name}? This cannot be undone.`)) return
    try {
      await deleteStudent(student._id)
      toast.success('Student deleted')
      setStudents(prev => prev.filter(s => s._id !== student._id))
    } catch {
      toast.error('Delete failed')
    }
  }

  const handleExportExcel = () => {
    const rows = filtered.map(s => ({
      'Roll.No':           s.rollNumber,
      'Student Name':      s.name,
      'COLLEGE':           s.college,
      'Branch':            s.branch,
      'Department':        s.department,
      'Section':           s.section,
      'Gender':            s.gender,
      'College Email Id':  s.collegeEmail,
      'Mobile.No':         s.studentMobile,
      'Parent Mobile':     s.parentMobile,
      'SSC CGPA':          s.sscCgpa,
      'Inter %':           s.interPercent,
      'Diploma':           s.diplomaCgpa,
      'B.TECH CGPA':       s.btechCgpa,
      'BL':                s.backlogs,
    }))
    const ws  = XLSX.utils.json_to_sheet(rows)
    const wb  = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, ws, 'Students')
    const buf = XLSX.write(wb, { type: 'array', bookType: 'xlsx' })
    saveAs(new Blob([buf], { type: 'application/octet-stream' }), 'students.xlsx')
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

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Students</h1>
          <p className="text-sm text-gray-500 mt-0.5">{students.length} students in your group</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {/* Hidden file input — accepts CSV, XLSX and XLS */}
          <input
            ref={fileRef}
            type="file"
            accept=".csv,.xlsx,.xls"
            className="hidden"
            onChange={handleFileUpload}
          />
          <Button variant="secondary" size="sm" onClick={() => fileRef.current.click()} disabled={importing} id="upload-csv-btn">
            <Upload className="w-4 h-4" />
            {importing ? 'Importing…' : 'Upload CSV / XLSX'}
          </Button>
          <Button variant="secondary" size="sm" onClick={handleExportExcel} id="export-excel-btn">
            <Download className="w-4 h-4" />
            Export Excel
          </Button>
        </div>
      </div>

      {/* Search */}
      <SearchBar
        placeholder="Search by name, roll number, email, branch…"
        value={search}
        onChange={e => setSearch(e.target.value)}
        className="flex-1"
      />

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Total',       value: students.length,                                                         color: 'text-gray-900' },
          { label: 'CGPA ≥ 8.5', value: students.filter(s => s.btechCgpa >= 8.5).length,                         color: 'text-green-600' },
          { label: 'CGPA 7–8.5', value: students.filter(s => s.btechCgpa >= 7 && s.btechCgpa < 8.5).length,      color: 'text-amber-600' },
          { label: 'No Backlogs', value: students.filter(s => !s.backlogs || s.backlogs === 0).length,            color: 'text-blue-600' },
        ].map(s => (
          <div key={s.label} className="bg-white border border-gray-100 rounded-xl px-4 py-3 shadow-card text-center">
            <p className={clsx('text-2xl font-bold', s.color)}>{s.value}</p>
            <p className="text-xs text-gray-500 mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="card p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50/80">
                {['Roll No', 'Name', 'Branch', 'Email', 'Mobile', 'SSC', 'Inter%', 'Diploma', 'B.Tech', 'BL', ''].map(col => (
                  <th key={col} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={11} className="text-center py-12 text-gray-400">
                    <GraduationCap className="w-8 h-8 mx-auto mb-2 opacity-30" />
                    No students found
                  </td>
                </tr>
              ) : filtered.map(s => (
                <tr key={s._id} className="table-row group">
                  <td className="px-4 py-3.5 font-mono text-xs text-gray-600 whitespace-nowrap">{s.rollNumber}</td>
                  <td className="px-4 py-3.5 font-medium text-gray-900 whitespace-nowrap">
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600 text-xs font-semibold flex-shrink-0">
                        {s.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                      </div>
                      <div>
                        <p className="leading-tight">{s.name}</p>
                        {s.gender && <p className="text-xs text-gray-400 font-normal">{s.gender}</p>}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-gray-500 text-xs whitespace-nowrap">{s.branch || s.department || '—'}</td>
                  <td className="px-4 py-3.5 text-gray-500 text-xs">{s.collegeEmail}</td>
                  <td className="px-4 py-3.5 text-gray-500 text-xs whitespace-nowrap">{s.studentMobile || '—'}</td>
                  <td className="px-4 py-3.5"><CGPABadge value={s.sscCgpa} /></td>
                  <td className="px-4 py-3.5 text-xs text-gray-600">{s.interPercent ? `${s.interPercent}%` : '—'}</td>
                  <td className="px-4 py-3.5 text-xs text-gray-600">{s.diplomaCgpa || '—'}</td>
                  <td className="px-4 py-3.5"><CGPABadge value={s.btechCgpa} /></td>
                  <td className="px-4 py-3.5"><BacklogBadge value={s.backlogs} /></td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-all">
                      <button
                        onClick={() => setEditStudent(s)}
                        className="p-1.5 rounded-lg text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(s)}
                        className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="px-4 py-3 border-t border-gray-100 bg-gray-50/50">
          <p className="text-xs text-gray-500">Showing {filtered.length} of {students.length} students</p>
        </div>
      </div>

      {/* Modals */}
      {editStudent && (
        <EditStudentModal
          student={editStudent}
          onClose={() => setEditStudent(null)}
          onSaved={() => { setEditStudent(null); load() }}
        />
      )}
      {importResult && (
        <ImportResultModal
          result={importResult}
          onClose={() => setImportResult(null)}
        />
      )}
    </div>
  )
}
