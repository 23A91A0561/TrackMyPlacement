import clsx from 'clsx'

export function StatCard({ label, value, icon: Icon, color = 'indigo', trend, sub, className = '' }) {
  const colors = {
    indigo: { bg: 'bg-indigo-50', icon: 'text-indigo-600', text: 'text-indigo-600' },
    green:  { bg: 'bg-green-50',  icon: 'text-green-600',  text: 'text-green-600' },
    amber:  { bg: 'bg-amber-50',  icon: 'text-amber-600',  text: 'text-amber-600' },
    red:    { bg: 'bg-red-50',    icon: 'text-red-600',    text: 'text-red-600' },
    blue:   { bg: 'bg-blue-50',   icon: 'text-blue-600',   text: 'text-blue-600' },
    purple: { bg: 'bg-purple-50', icon: 'text-purple-600', text: 'text-purple-600' },
  }

  const c = colors[color]

  return (
    <div className={clsx('card card-hover animate-slide-up', className)}>
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <p className="text-sm text-gray-500 font-medium mb-1">{label}</p>
          <p className="text-3xl font-bold text-gray-900 tracking-tight">{value}</p>
          {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
          {trend && (
            <p className={clsx('text-xs font-medium mt-2', trend.up ? 'text-green-600' : 'text-red-500')}>
              {trend.up ? '↑' : '↓'} {trend.label}
            </p>
          )}
        </div>
        {Icon && (
          <div className={clsx('w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 ml-4', c.bg)}>
            <Icon className={clsx('w-5 h-5', c.icon)} />
          </div>
        )}
      </div>
    </div>
  )
}
