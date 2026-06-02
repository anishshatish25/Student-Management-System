import React, { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Bell, CheckCheck, Info, AlertTriangle, AlertCircle } from 'lucide-react'
import { getNotifications, deactivateNotification } from '../../services/api'
import { formatDistanceToNow } from 'date-fns'

const TYPE_CONFIG = {
  general:     { icon: Info,          color: 'text-blue-500',   bg: 'bg-blue-50 dark:bg-blue-500/10' },
  warning:     { icon: AlertTriangle, color: 'text-amber-500',  bg: 'bg-amber-50 dark:bg-amber-500/10' },
  urgent:      { icon: AlertCircle,   color: 'text-red-500',    bg: 'bg-red-50 dark:bg-red-500/10' },
  achievement: { icon: Bell,          color: 'text-emerald-500',bg: 'bg-emerald-50 dark:bg-emerald-500/10' },
}

export const NotificationCenter = ({ open, onClose }) => {
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (open) fetchNotifications()
  }, [open])

  const fetchNotifications = async () => {
    setLoading(true)
    try {
      const res = await getNotifications(0, 20)
      setNotifications(res.data || [])
    } catch { setNotifications([]) }
    finally { setLoading(false) }
  }

  const handleDismiss = async (id) => {
    try {
      await deactivateNotification(id)
      setNotifications(prev => prev.filter(n => n.id !== id))
    } catch {}
  }

  const handleMarkAllRead = async () => {
    setNotifications([])
  }

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-black/20 dark:bg-black/40"
          />
          {/* Panel */}
          <motion.div
            initial={{ x: '100%', opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: '100%', opacity: 0 }}
            transition={{ type: 'spring', damping: 28, stiffness: 300 }}
            className="fixed top-0 right-0 h-screen w-96 bg-white dark:bg-slate-900 border-l border-border dark:border-slate-700 z-50 flex flex-col shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 h-16 border-b border-border dark:border-slate-700 flex-shrink-0">
              <div className="flex items-center gap-2.5">
                <Bell size={17} className="text-primary" />
                <h2 className="font-semibold text-slate-800 dark:text-slate-100">Notifications</h2>
                {notifications.length > 0 && (
                  <span className="text-xs font-medium bg-primary text-white rounded-full px-2 py-0.5">{notifications.length}</span>
                )}
              </div>
              <div className="flex items-center gap-2">
                {notifications.length > 0 && (
                  <button onClick={handleMarkAllRead} className="text-xs text-primary hover:underline flex items-center gap-1">
                    <CheckCheck size={12} /> Mark all read
                  </button>
                )}
                <button onClick={onClose} className="w-8 h-8 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center text-slate-400">
                  <X size={16} />
                </button>
              </div>
            </div>

            {/* List */}
            <div className="flex-1 overflow-y-auto">
              {loading ? (
                <div className="p-5 space-y-3">
                  {[...Array(5)].map((_, i) => (
                    <div key={i} className="flex gap-3">
                      <div className="skeleton w-9 h-9 rounded-lg flex-shrink-0" />
                      <div className="flex-1 space-y-2">
                        <div className="skeleton h-3 w-3/4" />
                        <div className="skeleton h-2.5 w-full" />
                        <div className="skeleton h-2 w-1/3" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : notifications.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center px-6">
                  <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center mb-4">
                    <Bell size={24} className="text-slate-300 dark:text-slate-600" />
                  </div>
                  <p className="font-medium text-slate-700 dark:text-slate-300">All caught up!</p>
                  <p className="text-sm text-slate-400 mt-1">No new notifications</p>
                </div>
              ) : (
                <div className="divide-y divide-border dark:divide-slate-700/60">
                  {notifications.map((notif) => {
                    const config = TYPE_CONFIG[notif.notification_type] || TYPE_CONFIG.general
                    const Icon = config.icon
                    return (
                      <div key={notif.id} className="flex gap-3 p-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors group">
                        <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${config.bg}`}>
                          <Icon size={15} className={config.color} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-slate-800 dark:text-slate-200 leading-snug">{notif.title}</p>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-2">{notif.message}</p>
                          <p className="text-[11px] text-slate-400 mt-1">
                            {notif.created_at
                              ? formatDistanceToNow(new Date(notif.created_at), { addSuffix: true })
                              : 'Just now'}
                          </p>
                        </div>
                        <button
                          onClick={() => handleDismiss(notif.id)}
                          className="opacity-0 group-hover:opacity-100 w-6 h-6 flex items-center justify-center text-slate-300 hover:text-red-400 transition-all flex-shrink-0"
                        >
                          <X size={13} />
                        </button>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
