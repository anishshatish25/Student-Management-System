import React from 'react'
import { TrendingUp, TrendingDown } from 'lucide-react'
import { Skeleton } from '../ui/Skeleton'
import { clsx } from 'clsx'

export const KPICard = ({
  title,
  value,
  icon: Icon,
  trend = null, // e.g. { value: 12.5, isPositive: true }
  loading = false,
  color = 'primary' // 'primary', 'success', 'warning', 'danger'
}) => {
  if (loading) {
    return (
      <div className="bg-white dark:bg-slate-800 border border-border dark:border-slate-700/60 p-6 flex flex-col justify-between h-36 rounded-2xl shadow-sm">
        <div className="flex justify-between items-start">
          <div className="space-y-2">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-8 w-20" />
          </div>
          <Skeleton className="h-10 w-10 rounded-xl" />
        </div>
        <Skeleton className="h-3.5 w-32" />
      </div>
    )
  }

  const colorStyles = {
    primary: {
      bg: 'bg-indigo-500/10 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-400',
      border: 'border-slate-100 hover:border-indigo-500/30 dark:border-slate-800 dark:hover:border-indigo-500/30 hover:shadow-indigo-500/5',
      gradient: 'from-indigo-500/[0.02] to-transparent',
      topLine: 'border-t-2 border-t-indigo-500/20'
    },
    success: {
      bg: 'bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400',
      border: 'border-slate-100 hover:border-emerald-500/30 dark:border-slate-800 dark:hover:border-emerald-500/30 hover:shadow-emerald-500/5',
      gradient: 'from-emerald-500/[0.02] to-transparent',
      topLine: 'border-t-2 border-t-emerald-500/20'
    },
    warning: {
      bg: 'bg-amber-500/10 text-amber-605 dark:bg-amber-500/20 dark:text-amber-400',
      border: 'border-slate-100 hover:border-amber-500/30 dark:border-slate-800 dark:hover:border-amber-500/30 hover:shadow-amber-500/5',
      gradient: 'from-amber-500/[0.02] to-transparent',
      topLine: 'border-t-2 border-t-amber-500/20'
    },
    danger: {
      bg: 'bg-rose-500/10 text-rose-600 dark:bg-rose-500/20 dark:text-rose-400',
      border: 'border-slate-100 hover:border-rose-500/30 dark:border-slate-800 dark:hover:border-rose-500/30 hover:shadow-rose-500/5',
      gradient: 'from-rose-500/[0.02] to-transparent',
      topLine: 'border-t-2 border-t-rose-500/20'
    }
  }

  const selectedColor = colorStyles[color] || colorStyles.primary

  return (
    <div className={clsx(
      'p-6 flex flex-col justify-between h-36 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg rounded-2xl border bg-white dark:bg-slate-800 bg-gradient-to-b group',
      selectedColor.border,
      selectedColor.gradient,
      selectedColor.topLine
    )}>
      <div className="flex items-start justify-between">
        <div className="space-y-1.5 text-left">
          <p className="text-[10px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-widest">
            {title}
          </p>
          <h3 className="text-3xl font-extrabold text-slate-800 dark:text-slate-150 tracking-tight leading-none">
            {value}
          </h3>
        </div>

        <div className={clsx(
          'w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-300 group-hover:scale-110 shadow-sm',
          selectedColor.bg
        )}>
          <Icon size={18} className="transition-transform duration-300 group-hover:rotate-6" />
        </div>
      </div>

      <div className="mt-4 flex items-center gap-1.5 text-xs text-left">
        {trend ? (
          <>
            <span className={clsx(
              'inline-flex items-center gap-0.5 font-bold px-1.5 py-0.5 rounded-md text-[10px] uppercase shadow-sm border border-black/5 dark:border-white/5',
              trend.isPositive 
                ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400' 
                : 'bg-red-50 text-red-700 dark:bg-red-500/15 dark:text-red-400'
            )}>
              {trend.isPositive ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
              {Math.abs(trend.value)}%
            </span>
            <span className="text-slate-400 dark:text-slate-500 font-semibold text-[10px]">vs last month</span>
          </>
        ) : (
          <span className="text-slate-400 dark:text-slate-500 font-semibold text-[10px] flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Live Syncing
          </span>
        )}
      </div>
    </div>
  )
}
