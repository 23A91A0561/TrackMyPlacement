import { Search } from 'lucide-react'

export function SearchBar({ placeholder = 'Search...', value, onChange, className = '' }) {
  return (
    <div className={`relative ${className}`}>
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
      <input
        type="text"
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-gray-200 rounded-xl
                   placeholder-gray-400 text-gray-900 outline-none
                   focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-150"
      />
    </div>
  )
}
