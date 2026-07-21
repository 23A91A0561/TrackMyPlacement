import clsx from 'clsx'

export function Avatar({ initials, color = 'bg-indigo-500', size = 'md', src, className = '' }) {
  const sizes = {
    xs:  'w-6 h-6 text-xs',
    sm:  'w-8 h-8 text-xs',
    md:  'w-10 h-10 text-sm',
    lg:  'w-12 h-12 text-base',
    xl:  'w-16 h-16 text-xl',
    '2xl': 'w-20 h-20 text-2xl',
  }

  if (src) {
    return (
      <img
        src={src}
        alt={initials}
        className={clsx('rounded-full object-cover', sizes[size], className)}
      />
    )
  }

  return (
    <div className={clsx(
      'rounded-full flex items-center justify-center text-white font-semibold select-none flex-shrink-0',
      color, sizes[size], className
    )}>
      {initials}
    </div>
  )
}
