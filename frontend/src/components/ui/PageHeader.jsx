import React from 'react'

export const PageHeader = ({ 
  title, 
  description, 
  children 
}) => {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
      <div className="text-left">
        <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 tracking-tight">{title}</h2>
        {description && (
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">{description}</p>
        )}
      </div>
      <div className="flex items-center gap-3 sm:self-center">
        {children}
      </div>
    </div>
  )
}
