import React, { useState, useRef, useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { Sun, Moon, Bell, Search, ChevronDown, User, Settings, LogOut } from 'lucide-react'
import { useTheme } from '../../context/ThemeContext'
import { useAuth } from '../../context/AuthContext'
import { useWebSocket } from '../../context/WebSocketContext'
import { NotificationCenter } from './NotificationCenter'
import { CommandPalette } from './CommandPalette'

const ROUTE_LABELS = {
  '/dashboard': 'Dashboard',
  '/students': 'Students',
  '/fees': 'Fees & Payments',
  '/semester': 'Semester',
  '/hostel': 'Hostel',
  '/attendance': 'Attendance',
  '/courses': 'Courses',
  '/library': 'Library',
  '/placement': 'Placement',
  '/grievance': 'Grievance',
  '/notifications': 'Notifications',
}

const ROLE_COLORS = {
  admin: 'bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-400',
  staff: 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-400',
  student: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400',
}

export const Topbar = ({ sidebarWidth }) => {
  const { darkMode, toggleDarkMode } = useTheme()
  const { user, logout, role } = useAuth()
  const { liveData } = useWebSocket()
  const location = useLocation()

  const [notifOpen, setNotifOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const [cmdOpen, setCmdOpen] = useState(false)

  const profileRef = useRef(null)

  const pageLabel = ROUTE_LABELS[location.pathname] || 'Dashboard'
  const unreadCount = liveData?.new_notifications_count || 0

  // Close profile dropdown on outside click
  useEffect(() => {
    const handler = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  // Cmd+K opens command palette
  useEffect(() => {
    const handler = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        setCmdOpen(true)
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])

  const handleLogout = () => {
    logout()
    window.location.href = '/login'
  }

  return (
    <>
      <header
        className="fixed top-0 right-0 h-16 bg-white dark:bg-slate-900 border-b border-border dark:border-slate-700/60 flex items-center px-5 gap-4 z-30 transition-all duration-200"
        style={{ left: sidebarWidth }}
      >
        {/* Breadcrumb */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <span>EduManage Pro</span>
            <span>/</span>
            <span className="text-slate-700 dark:text-slate-200 font-medium">{pageLabel}</span>
          </div>
          <h1 className="text-base font-semibold text-slate-800 dark:text-slate-100 leading-tight mt-0.5">{pageLabel}</h1>
        </div>

        {/* Global Search */}
        <button
          onClick={() => setCmdOpen(true)}
          className="hidden sm:flex items-center gap-2 h-9 px-3 bg-slate-100 dark:bg-slate-800 border border-border dark:border-slate-700 rounded-lg text-sm text-slate-400 hover:border-primary transition-colors min-w-[200px]"
        >
          <Search size={14} />
          <span className="flex-1 text-left">Search...</span>
          <kbd className="text-[10px] bg-white dark:bg-slate-700 border border-border dark:border-slate-600 rounded px-1.5 py-0.5 font-mono text-slate-400">⌘K</kbd>
        </button>

        {/* Actions */}
        <div className="flex items-center gap-1.5">
          {/* Dark mode toggle */}
          <button
            onClick={toggleDarkMode}
            className="w-9 h-9 flex items-center justify-center rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            title={darkMode ? 'Light mode' : 'Dark mode'}
          >
            {darkMode ? <Sun size={16} /> : <Moon size={16} />}
          </button>

          {/* Notification bell */}
          <button
            onClick={() => { setNotifOpen(true); setProfileOpen(false) }}
            className="w-9 h-9 flex items-center justify-center rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors relative"
            title="Notifications"
          >
            <Bell size={16} />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-primary text-white text-[9px] font-bold rounded-full flex items-center justify-center">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>

          {/* Divider */}
          <div className="w-px h-6 bg-border dark:bg-slate-700 mx-1" />

          {/* Profile dropdown */}
          <div className="relative" ref={profileRef}>
            <button
              onClick={() => { setProfileOpen(p => !p); setNotifOpen(false) }}
              className="flex items-center gap-2.5 h-9 px-2.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <div className="w-7 h-7 rounded-full bg-primary flex items-center justify-center text-white text-xs font-semibold">
                {user?.username?.charAt(0)?.toUpperCase() || 'U'}
              </div>
              <div className="hidden md:block text-left">
                <p className="text-xs font-medium text-slate-700 dark:text-slate-200 leading-none">{user?.username || 'User'}</p>
                <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-full capitalize ${ROLE_COLORS[role] || ROLE_COLORS.student}`}>
                  {role}
                </span>
              </div>
              <ChevronDown size={12} className="text-slate-400 hidden md:block" />
            </button>

            {profileOpen && (
              <div className="absolute right-0 top-full mt-2 w-52 bg-white dark:bg-slate-800 border border-border dark:border-slate-700 rounded-xl shadow-dropdown py-1.5 animate-fade-in">
                <div className="px-3 py-2 border-b border-border dark:border-slate-700 mb-1">
                  <p className="text-xs font-semibold text-slate-800 dark:text-slate-100">{user?.username}</p>
                  <p className="text-[11px] text-slate-400 truncate">{user?.email}</p>
                </div>
                <button className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors">
                  <User size={14} /> Profile
                </button>
                <button className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors">
                  <Settings size={14} /> Settings
                </button>
                <div className="border-t border-border dark:border-slate-700 mt-1 pt-1">
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors"
                  >
                    <LogOut size={14} /> Sign out
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      <NotificationCenter open={notifOpen} onClose={() => setNotifOpen(false)} />
      <CommandPalette open={cmdOpen} onClose={() => setCmdOpen(false)} />
    </>
  )
}
