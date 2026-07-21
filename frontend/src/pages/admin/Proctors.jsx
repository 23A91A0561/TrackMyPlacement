import { useState, useEffect } from 'react'
import { Plus, Pencil, Trash2, Mail, Phone, Users } from 'lucide-react'
import { getProctors, createProctor, updateProctor, deleteProctor } from '../../api/admin'
import { Button }  from '../../components/ui/Button'
import { Modal }   from '../../components/ui/Modal'
import { SearchBar } from '../../components/ui/SearchBar'
import toast from 'react-hot-toast'
import clsx from 'clsx'

const COLORS = ['bg-blue-500','bg-purple-500','bg-green-500','bg-amber-500','bg-red-500','bg-indigo-500','bg-pink-500']

function getColor(idx) { return COLORS[idx % COLORS.length] }

function ProctorFormModal({ proctor, onClose, onSaved }) {
  const isEdit = !!proctor
  const [form, setForm] = useState({
    name:       proctor?.name       || '',
    email:      proctor?.email      || '',
    password:   '',
    department: proctor?.department || '',
    phone:      proctor?.phone      || '',
  })
  const [saving, setSaving] = useState(false)

  const handleSave = async () => {
    if (!form.name || !form.email) return toast.error('Name and email are required')
    if (!isEdit && !form.password) return toast.error('Password is required')
    setSaving(true)
    try {
      if (isEdit) {
        const payload = { ...form }
        if (!payload.password) delete payload.password
        await updateProctor(proctor._id, payload)
        toast.success('Proctor updated')
      } else {
        await createProctor(form)
        toast.success('Proctor account created')
      }
      onSaved()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed')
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
    <Modal isOpen onClose={onClose} title={isEdit ? `Edit — ${proctor.name}` : 'Create Proctor Account'}>
      <div className="p-6 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {f('Full Name', 'name', 'text', 'Dr. John Doe')}
          {f('Email', 'email', 'email', 'john@college.edu')}
          {f(isEdit ? 'New Password (leave blank to keep)' : 'Password', 'password', 'password', '••••••••')}
          {f('Department', 'department', 'text', 'CSE, ECE…')}
          {f('Phone', 'phone', 'tel', '9000000000')}
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="secondary" size="sm" onClick={onClose}>Cancel</Button>
          <Button variant="primary" size="sm" onClick={handleSave} disabled={saving}>
            {saving ? 'Saving…' : isEdit ? 'Update' : 'Create Account'}
          </Button>
        </div>
      </div>
    </Modal>
  )
}

export default function AdminProctors() {
  const [proctors, setProctors]   = useState([])
  const [loading, setLoading]     = useState(true)
  const [search, setSearch]       = useState('')
  const [editProctor, setEdit]    = useState(null)
  const [showCreate, setCreate]   = useState(false)

  const load = async () => {
    try {
      const res = await getProctors()
      setProctors(res.data)
    } catch {
      toast.error('Failed to load proctors')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const filtered = proctors.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.email.toLowerCase().includes(search.toLowerCase()) ||
    (p.department || '').toLowerCase().includes(search.toLowerCase())
  )

  const handleDelete = async (proctor) => {
    if (!confirm(`Delete proctor ${proctor.name}?`)) return
    try {
      await deleteProctor(proctor._id)
      toast.success('Proctor deleted')
      setProctors(prev => prev.filter(p => p._id !== proctor._id))
    } catch {
      toast.error('Delete failed')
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
          <h1 className="text-2xl font-bold text-gray-900">Proctors</h1>
          <p className="text-sm text-gray-500 mt-0.5">{proctors.length} proctors registered</p>
        </div>
        <Button variant="primary" size="sm" onClick={() => setCreate(true)} id="create-proctor-btn">
          <Plus className="w-4 h-4" /> Add Proctor
        </Button>
      </div>

      <SearchBar
        placeholder="Search by name, email, department…"
        value={search}
        onChange={e => setSearch(e.target.value)}
      />

      {filtered.length === 0 ? (
        <div className="card text-center py-16">
          <Users className="w-12 h-12 mx-auto text-gray-200 mb-3" />
          <p className="text-gray-500 text-sm">No proctors found</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((p, idx) => {
            const color    = getColor(idx)
            const initials = p.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
            return (
              <div key={p._id} className="card card-hover group">
                <div className="flex items-start gap-3 mb-4">
                  <div className={clsx('w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold text-lg flex-shrink-0', color)}>
                    {initials}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-gray-900 truncate">{p.name}</h3>
                    <p className="text-xs text-gray-500 truncate">{p.department || 'No department'}</p>
                  </div>
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-all">
                    <button onClick={() => setEdit(p)} className="p-1.5 rounded-lg text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors">
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button onClick={() => handleDelete(p)} className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-xs text-gray-500">
                    <Mail className="w-3.5 h-3.5 flex-shrink-0" />
                    <span className="truncate">{p.email}</span>
                  </div>
                  {p.phone && (
                    <div className="flex items-center gap-2 text-xs text-gray-500">
                      <Phone className="w-3.5 h-3.5 flex-shrink-0" />
                      <span>{p.phone}</span>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-3 gap-2 mt-4 pt-3 border-t border-gray-100">
                  <div className="text-center p-2 bg-indigo-50 rounded-xl">
                    <p className="text-lg font-bold text-indigo-600">{p.studentCount || 0}</p>
                    <p className="text-xs text-indigo-500 font-medium">Students</p>
                  </div>
                  <div className="text-center p-2 bg-red-50 rounded-xl">
                    <p className="text-lg font-bold text-red-500">{p.pendingCount || 0}</p>
                    <p className="text-xs text-red-400 font-medium">Pending</p>
                  </div>
                  <div className="text-center p-2 bg-green-50 rounded-xl">
                    <p className="text-lg font-bold text-green-600">{p.verifiedCount || 0}</p>
                    <p className="text-xs text-green-500 font-medium">Verified</p>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {showCreate && (
        <ProctorFormModal
          onClose={() => setCreate(false)}
          onSaved={() => { setCreate(false); load() }}
        />
      )}
      {editProctor && (
        <ProctorFormModal
          proctor={editProctor}
          onClose={() => setEdit(null)}
          onSaved={() => { setEdit(null); load() }}
        />
      )}
    </div>
  )
}
