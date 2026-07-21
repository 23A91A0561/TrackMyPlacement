import clsx from 'clsx'

export function Button({ children, variant = 'primary', size = 'md', className = '', onClick, disabled, type = 'button', ...props }) {
  const base = 'inline-flex items-center justify-center gap-2 font-medium transition-all duration-150 active:scale-95 focus:outline-none disabled:opacity-50 disabled:pointer-events-none'

  const variants = {
    primary:   'bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2',
    secondary: 'bg-white text-gray-700 border border-gray-200 rounded-xl hover:bg-gray-50 focus:ring-2 focus:ring-gray-200 focus:ring-offset-2',
    danger:    'bg-red-50 text-red-600 border border-red-100 rounded-xl hover:bg-red-100',
    ghost:     'text-gray-500 rounded-xl hover:bg-gray-100 hover:text-gray-700',
    success:   'bg-green-50 text-green-700 border border-green-100 rounded-xl hover:bg-green-100',
    indigo:    'bg-indigo-50 text-indigo-700 border border-indigo-100 rounded-xl hover:bg-indigo-100',
  }

  const sizes = {
    sm:  'px-3 py-1.5 text-xs',
    md:  'px-4 py-2 text-sm',
    lg:  'px-5 py-2.5 text-sm',
    xl:  'px-6 py-3 text-base',
  }

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={clsx(base, variants[variant], sizes[size], className)}
      {...props}
    >
      {children}
    </button>
  )
}
