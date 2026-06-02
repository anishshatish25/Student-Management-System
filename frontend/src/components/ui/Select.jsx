import React from 'react'
import { clsx } from 'clsx'
import { ChevronDown } from 'lucide-react'

export const Select = React.forwardRef(({ 
  className, 
  label, 
  error, 
  options = [], 
  placeholder = 'Select option...', 
  ...props 
}, ref) => {
  return (
    <div className="w-full space-y-1 text-left">
      {label && (
        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
          {label}
        </label>
      )}
      
      <div className="relative rounded-lg shadow-sm">
        <select
          ref={ref}
          className={clsx(
            'block w-full rounded-lg border text-sm transition-all duration-150 outline-none appearance-none',
            'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 pl-3 pr-10 py-2',
            error 
              ? 'border-red-500 focus:border-red-500 focus:ring-1 focus:ring-red-500/20' 
              : 'border-border dark:border-slate-700 focus:border-primary focus:ring-2 focus:ring-primary/10',
            className
          )}
          {...props}
        >
          {placeholder && <option value="">{placeholder}</option>}
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        
        <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-slate-400">
          <ChevronDown size={16} />
        </div>
      </div>
      
      {error && (
        <p className="text-xs text-red-500 font-medium">{error.message || error}</p>
      )}
    </div>
  )
})

Select.displayName = 'Select'
