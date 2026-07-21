import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { GraduationCap, Mail, Lock, Eye, EyeOff, ArrowRight, Sparkles, User } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'

export default function Login() {
  const navigate = useNavigate()
  const { login } = useAuth()

  const [form, setForm]       = useState({ email: '', password: '', remember: false })
  const [showPass, setShowPass] = useState(false)
  const [role, setRole]       = useState('student')
  const [loading, setLoading] = useState(false)
  const [errors, setErrors]   = useState({})

  const roles = [
    { id: 'admin',   label: 'Admin' },
    { id: 'proctor', label: 'Proctor' },
    { id: 'student', label: 'Student' },
  ]

  const validate = () => {
    const e = {}
    if (!form.email)    e.email    = 'Email is required'
    if (!form.password) e.password = 'Password is required'
    return e
  }

  const handleLogin = async (e) => {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length) { setErrors(errs); return }
    setErrors({})
    setLoading(true)
    try {
      const user = await login(form.email, form.password, role)
      toast.success(`Welcome back, ${user.name}!`)
      if (user.role === 'admin')   navigate('/admin/dashboard')
      else if (user.role === 'proctor') navigate('/proctor/dashboard')
      else navigate('/student/dashboard')
    } catch (err) {
      const msg = err.response?.data?.message || 'Invalid credentials'
      toast.error(msg)
      setErrors({ general: msg })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col lg:flex-row">
      {/* Left Panel — Branding */}
      <div className="hidden lg:flex flex-col justify-between w-[45%] bg-indigo-600 p-12 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 right-10 w-72 h-72 rounded-full bg-white/20 blur-3xl" />
          <div className="absolute bottom-20 left-10 w-56 h-56 rounded-full bg-white/20 blur-3xl" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full bg-white/10 blur-3xl" />
        </div>

        <div className="relative flex items-center gap-3">
          <div className="w-10 h-10 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm">
            <GraduationCap className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="text-white font-bold text-lg leading-tight">Campus Placement AI</p>
            <p className="text-indigo-200 text-xs">Powered by intelligence</p>
          </div>
        </div>

        <div className="relative space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-white/10 rounded-full text-indigo-100 text-xs font-medium backdrop-blur-sm border border-white/20">
            <Sparkles className="w-3.5 h-3.5" />
            Trusted by 200+ Universities
          </div>
          <h2 className="text-4xl font-bold text-white leading-snug">
            The smarter way to manage campus placements
          </h2>
          <p className="text-indigo-200 text-base leading-relaxed">
            Streamline student registrations, track opportunities, and drive placement outcomes — all from one unified platform.
          </p>

          <div className="grid grid-cols-3 gap-4 pt-4">
            {[
              { val: '50K+', label: 'Students' },
              { val: '1,200+', label: 'Companies' },
              { val: '94%', label: 'Placement Rate' },
            ].map(s => (
              <div key={s.label} className="text-center p-3 bg-white/10 rounded-xl backdrop-blur-sm border border-white/20">
                <p className="text-xl font-bold text-white">{s.val}</p>
                <p className="text-indigo-200 text-xs mt-0.5">{s.label}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="relative p-4 bg-white/10 rounded-2xl backdrop-blur-sm border border-white/20">
          <p className="text-indigo-100 text-sm leading-relaxed italic">
            "Campus Placement AI transformed how we manage placements. What used to take weeks now happens in hours."
          </p>
          <div className="flex items-center gap-3 mt-3">
            <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center text-white text-xs font-bold">VP</div>
            <div>
              <p className="text-white text-xs font-semibold">Dr. V. Prasad</p>
              <p className="text-indigo-300 text-xs">Placement Officer, IIT Hyderabad</p>
            </div>
          </div>
        </div>
      </div>

      {/* Right Panel — Login Form */}
      <div className="flex-1 flex items-center justify-center p-6 lg:p-12">
        <div className="w-full max-w-md animate-slide-up">
          <div className="flex items-center gap-2.5 mb-8 lg:hidden">
            <div className="w-9 h-9 bg-indigo-600 rounded-xl flex items-center justify-center">
              <GraduationCap className="w-4 h-4 text-white" />
            </div>
            <div>
              <p className="text-sm font-bold text-gray-900 leading-tight">Campus Placement AI</p>
              <p className="text-xs text-indigo-600 font-medium">Management Platform</p>
            </div>
          </div>

          <div className="mb-8">
            <h1 className="text-2xl font-bold text-gray-900 mb-1.5">Welcome back</h1>
            <p className="text-gray-500 text-sm">Sign in to your account to continue</p>
          </div>

          {/* Role Switcher */}
          <div className="flex p-1 bg-gray-100 rounded-xl mb-6 gap-1">
            {roles.map(r => (
              <button
                key={r.id}
                onClick={() => setRole(r.id)}
                className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all duration-200 ${
                  role === r.id
                    ? 'bg-white text-indigo-600 shadow-sm'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
                id={`role-${r.id}`}
              >
                {r.label}
              </button>
            ))}
          </div>

          {/* Hint for student login */}
          {role === 'student' && (
            <div className="mb-4 p-3 bg-indigo-50 border border-indigo-100 rounded-xl text-xs text-indigo-700">
              <p className="font-semibold mb-0.5">Student Login</p>
              <p>Email: <span className="font-mono">your college email</span></p>
              <p>Password: <span className="font-mono">your roll number</span></p>
            </div>
          )}

          {errors.general && (
            <div className="mb-4 p-3 bg-red-50 border border-red-100 rounded-xl text-xs text-red-600">
              {errors.general}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                {role === 'student' ? 'College Email' : 'Email'}
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                <input
                  id="email-input"
                  type="email"
                  autoComplete="email"
                  placeholder={role === 'student' ? 'you@college.edu' : 'admin@college.edu'}
                  value={form.email}
                  onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                  className={`input pl-10 ${errors.email ? 'border-red-400 focus:ring-red-400' : ''}`}
                />
              </div>
              {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email}</p>}
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                {role === 'student' ? 'Password (Roll Number)' : 'Password'}
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                <input
                  id="password-input"
                  type={showPass ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="••••••••"
                  value={form.password}
                  onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                  className={`input pl-10 pr-10 ${errors.password ? 'border-red-400 focus:ring-red-400' : ''}`}
                />
                <button
                  type="button"
                  onClick={() => setShowPass(v => !v)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && <p className="text-xs text-red-500 mt-1">{errors.password}</p>}
            </div>

            <button
              type="submit"
              id="login-btn"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 px-5 py-3 bg-indigo-600 text-white
                         text-sm font-semibold rounded-xl hover:bg-indigo-700 active:scale-[0.98]
                         transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-indigo-500
                         focus:ring-offset-2 disabled:opacity-60 disabled:pointer-events-none mt-2"
            >
              {loading ? (
                <>
                  <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
                  </svg>
                  Signing in…
                </>
              ) : (
                <>
                  Sign in
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <p className="text-center text-xs text-gray-400 mt-6 leading-relaxed">
            By signing in you agree to our{' '}
            <span className="text-indigo-500 cursor-pointer hover:underline">Terms of Service</span>
            {' '}and{' '}
            <span className="text-indigo-500 cursor-pointer hover:underline">Privacy Policy</span>.
          </p>
        </div>
      </div>
    </div>
  )
}
