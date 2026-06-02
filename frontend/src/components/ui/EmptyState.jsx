import React from 'react'
import { Inbox } from 'lucide-react'
import { Button } from './Button'

export const EmptyState = ({
  icon: Icon = Inbox,
  title = 'No records found',
  description = 'Add a new record to get started.',
  actionLabel,
  onAction,
}) => {
  return (
    <div className="flex flex-col items-center justify-center p-12 text-center border border-dashed border-border dark:border-slate-700/60 rounded-xl bg-white dark:bg-slate-800/30">
      <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center mb-4 text-slate-400 dark:text-slate-500">
        <Icon size={24} />
      </div>
      
      <h3 className="font-semibold text-slate-800 dark:text-slate-200">{title}</h3>
      <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-sm">{description}</p>
      
      {actionLabel && onAction && (
        <Button onClick={onAction} className="mt-4 shadow-sm" size="sm">
          {actionLabel}
        </Button>
      )}
    </div>
  )
}
