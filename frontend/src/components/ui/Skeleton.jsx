import React from 'react'
import { clsx } from 'clsx'

export const Skeleton = ({ className, ...props }) => {
  return (
    <div
      className={clsx('skeleton bg-slate-200 dark:bg-slate-750', className)}
      {...props}
    />
  )
}

export const TableSkeleton = ({ rows = 5, cols = 4 }) => {
  return (
    <div className="w-full space-y-3.5">
      <div className="flex gap-4">
        {[...Array(cols)].map((_, i) => (
          <Skeleton key={i} className="h-4 flex-1" />
        ))}
      </div>
      <hr className="border-border dark:border-slate-700/60" />
      {[...Array(rows)].map((_, i) => (
        <div key={i} className="flex gap-4 items-center">
          {[...Array(cols)].map((_, j) => (
            <Skeleton key={j} className="h-6 flex-1" />
          ))}
        </div>
      ))}
    </div>
  )
}
