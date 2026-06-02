import React from 'react'
import { clsx } from 'clsx'

export const Badge = ({ 
  children, 
  variant = 'neutral', 
  className,
  ...props 
}) => {
  const baseStyles = 'inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold tracking-wide capitalize'
  
  const variants = {
    neutral: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-350',
    primary: 'bg-primary/10 text-primary dark:bg-primary/20 dark:text-primary-300',
    success: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-450',
    warning: 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-450',
    danger: 'bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-450',
    info: 'bg-sky-100 text-sky-700 dark:bg-sky-500/20 dark:text-sky-450',
  }

  return (
    <span className={clsx(baseStyles, variants[variant], className)} {...props}>
      {children}
    </span>
  )
}
