import React from 'react'
import { clsx } from 'clsx'

export const Input = React.forwardRef(({ 
  className, 
  label, 
  error, 
  icon: Icon, 
  type = 'text', 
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
        {Icon && (
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <Icon size={16} />
          </div>
        )}
        
        <input
          ref={ref}
          type={type}
          className={clsx(
            'block w-full rounded-lg border text-sm transition-all duration-150 outline-none',
            'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100',
            Icon ? 'pl-9' : 'pl-3',
            'pr-3 py-2',
            error 
              ? 'border-red-500 focus:border-red-500 focus:ring-1 focus:ring-red-500/20' 
              : 'border-border dark:border-slate-700 focus:border-primary focus:ring-2 focus:ring-primary/10',
            className
          )}
          {...props}
        />
      </div>
      
      {error && (
        <p className="text-xs text-red-500 font-medium">{error.message || error}</p>
      )}
    </div>
  )
})

Input.displayName = 'Input'
