import React from 'react'
import { Sparkles, BrainCircuit, Lightbulb, CheckCircle2, AlertTriangle, HelpCircle } from 'lucide-react'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { Skeleton } from '../ui/Skeleton'
import { clsx } from 'clsx'

export const AIInsightsPanel = ({ insights = [], loading = false }) => {
  if (loading) {
    return (
      <div className="enterprise-card p-6 space-y-4 border-border dark:border-slate-800">
        <div className="flex items-center gap-2">
          <Sparkles className="text-primary animate-pulse" size={18} />
          <Skeleton className="h-5 w-40" />
        </div>
        {[...Array(3)].map((_, i) => (
          <div key={i} className="p-4 border border-border dark:border-slate-800 rounded-xl space-y-2">
            <div className="flex justify-between">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-4 w-12 rounded-full" />
            </div>
            <Skeleton className="h-3.5 w-full" />
            <Skeleton className="h-3 w-5/6" />
          </div>
        ))}
      </div>
    )
  }

  const icons = {
    danger: <AlertTriangle size={15} className="text-red-600 dark:text-red-400" />,
    warning: <AlertTriangle size={15} className="text-amber-600 dark:text-amber-400" />,
    success: <CheckCircle2 size={15} className="text-emerald-600 dark:text-emerald-400" />,
    info: <Lightbulb size={15} className="text-primary dark:text-primary-400" />,
  }

  const badgeVariants = {
    danger: 'danger',
    warning: 'warning',
    success: 'success',
    info: 'primary',
  }

  const bgStyles = {
    danger: 'bg-gradient-to-br from-red-500/[0.03] to-transparent border-red-100 dark:border-red-950/40 shadow-sm',
    warning: 'bg-gradient-to-br from-amber-500/[0.03] to-transparent border-amber-100 dark:border-amber-950/40 shadow-sm',
    success: 'bg-gradient-to-br from-emerald-500/[0.03] to-transparent border-emerald-100 dark:border-emerald-950/40 shadow-sm',
    info: 'bg-gradient-to-br from-indigo-500/[0.03] to-transparent border-indigo-100 dark:border-indigo-950/40 shadow-sm',
  }

  return (
    <div className="bg-white dark:bg-slate-800 bg-gradient-to-br from-indigo-500/[0.02] to-transparent p-6 border border-slate-100 dark:border-slate-800/80 flex flex-col justify-between rounded-2xl shadow-sm">
      <div>
        <div className="flex items-center justify-between pb-4 border-b border-border dark:border-slate-700/60 mb-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-indigo-500/10 dark:bg-indigo-500/20 flex items-center justify-center text-indigo-650 dark:text-indigo-400">
              <BrainCircuit size={16} />
            </div>
            <div className="text-left">
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">
                AI Analytics Insights
              </h3>
              <p className="text-[9px] text-indigo-500 uppercase font-extrabold tracking-wider">
                Predictive Recommendations
              </p>
            </div>
          </div>
          <Sparkles size={16} className="text-indigo-500 animate-pulse" />
        </div>

        <div className="space-y-4 max-h-[460px] overflow-y-auto pr-1">
          {insights.map((item) => (
            <div 
              key={item.id} 
              className={clsx(
                'p-4 rounded-xl border transition-all duration-150 text-left hover:shadow-sm',
                bgStyles[item.type] || bgStyles.info
              )}
            >
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="flex items-center gap-1.5 text-xs font-bold text-slate-800 dark:text-slate-200">
                  {icons[item.type] || icons.info}
                  {item.title}
                </span>
                <Badge variant={badgeVariants[item.type] || 'primary'} className="text-[9px] px-1.5 py-0 font-extrabold uppercase tracking-wider">
                  {item.type === 'danger' ? 'High Risk' : item.type === 'warning' ? 'Action Required' : 'Optimized'}
                </Badge>
              </div>

              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-2.5">
                {item.description}
              </p>

              <div className="pl-3 border-l-2 border-indigo-500/30 dark:border-indigo-500/20 space-y-1 py-0.5 bg-indigo-500/[0.01] rounded-r-lg">
                <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                  Recommendation
                </p>
                <p className="text-xs text-slate-650 dark:text-slate-350 italic font-medium">
                  &ldquo;{item.recommendation}&rdquo;
                </p>
              </div>

              {item.impact && (
                <div className="mt-2.5 text-[9px] text-indigo-650 dark:text-indigo-400 font-extrabold uppercase tracking-wider flex items-center gap-1">
                  <span>Impact Flag:</span>
                  <span className="text-slate-700 dark:text-slate-300 capitalize font-bold tracking-normal">
                    {item.impact}
                  </span>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="mt-4 pt-4 border-t border-border dark:border-slate-700/60">
        <Button variant="secondary" size="sm" className="w-full flex items-center justify-center gap-1.5 font-bold shadow-inner">
          <BrainCircuit size={14} className="text-indigo-600 animate-pulse" />
          Run Deep Re-Model
        </Button>
      </div>
    </div>
  )
}
