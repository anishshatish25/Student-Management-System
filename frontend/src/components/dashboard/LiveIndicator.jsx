import React from 'react'
import { useWebSocket } from '../../context/WebSocketContext'
import { Wifi, WifiOff } from 'lucide-react'
import { clsx } from 'clsx'

export const LiveIndicator = () => {
  const { isConnected } = useWebSocket()

  return (
    <div className={clsx(
      'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold select-none border transition-all duration-300',
      isConnected
        ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-450 dark:border-emerald-950/40'
        : 'bg-slate-100 text-slate-500 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700/60'
    )}>
      {isConnected ? (
        <>
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </span>
          <Wifi size={12} className="opacity-80" />
          <span>Live Connection</span>
        </>
      ) : (
        <>
          <span className="h-2 w-2 rounded-full bg-slate-400 dark:bg-slate-600"></span>
          <WifiOff size={12} className="opacity-80" />
          <span>Offline (Polling Mode)</span>
        </>
      )}
    </div>
  )
}
export default LiveIndicator
