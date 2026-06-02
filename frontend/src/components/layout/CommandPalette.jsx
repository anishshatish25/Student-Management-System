import React, { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, X, LayoutDashboard, Users, DollarSign, BookOpen, Building2, CalendarCheck, BookMarked, Briefcase, MessageSquare, Bell, Library } from 'lucide-react'

const PAGES = [
  { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard, desc: 'Overview & KPIs' },
  { name: 'Students', path: '/students', icon: Users, desc: 'Manage student records' },
  { name: 'Fees', path: '/fees', icon: DollarSign, desc: 'Fee collection & payments' },
  { name: 'Semester', path: '/semester', icon: BookOpen, desc: 'Academic semesters' },
  { name: 'Hostel', path: '/hostel', icon: Building2, desc: 'Room allotment' },
  { name: 'Attendance', path: '/attendance', icon: CalendarCheck, desc: 'Mark & track attendance' },
  { name: 'Courses', path: '/courses', icon: BookMarked, desc: 'Course catalogue' },
  { name: 'Library', path: '/library', icon: Library, desc: 'Book issue & return' },
  { name: 'Placement', path: '/placement', icon: Briefcase, desc: 'Campus placement records' },
  { name: 'Grievance', path: '/grievance', icon: MessageSquare, desc: 'Student grievances' },
  { name: 'Notifications', path: '/notifications', icon: Bell, desc: 'Announcements' },
]

export const CommandPalette = ({ open, onClose }) => {
  const [query, setQuery] = useState('')
  const navigate = useNavigate()
  const inputRef = useRef(null)

  const filtered = query.trim()
    ? PAGES.filter(p =>
        p.name.toLowerCase().includes(query.toLowerCase()) ||
        p.desc.toLowerCase().includes(query.toLowerCase())
      )
    : PAGES

  useEffect(() => {
    if (open) {
      setQuery('')
      setTimeout(() => inputRef.current?.focus(), 80)
    }
  }, [open])

  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onClose])

  const go = (path) => {
    navigate(path)
    onClose()
  }

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm"
          />
          <div className="fixed inset-0 z-50 flex items-start justify-center pt-24 px-4 pointer-events-none">
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: -8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: -8 }}
              transition={{ duration: 0.15 }}
              className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-border dark:border-slate-700 overflow-hidden pointer-events-auto"
            >
              {/* Search input */}
              <div className="flex items-center gap-3 px-4 py-3.5 border-b border-border dark:border-slate-700">
                <Search size={16} className="text-slate-400 flex-shrink-0" />
                <input
                  ref={inputRef}
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                  placeholder="Search pages, actions..."
                  className="flex-1 bg-transparent text-sm text-slate-800 dark:text-slate-200 placeholder:text-slate-400 outline-none"
                />
                {query && (
                  <button onClick={() => setQuery('')} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300">
                    <X size={14} />
                  </button>
                )}
                <kbd className="text-[10px] border border-border dark:border-slate-700 rounded px-1.5 py-0.5 text-slate-400 font-mono">ESC</kbd>
              </div>

              {/* Results */}
              <div className="max-h-80 overflow-y-auto py-2">
                {filtered.length === 0 ? (
                  <div className="text-center py-8 text-sm text-slate-400">No results for &ldquo;{query}&rdquo;</div>
                ) : (
                  <>
                    <p className="px-4 py-1.5 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Pages</p>
                    {filtered.map(page => {
                      const Icon = page.icon
                      return (
                        <button
                          key={page.path}
                          onClick={() => go(page.path)}
                          className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors text-left"
                        >
                          <div className="w-8 h-8 rounded-lg bg-primary/10 dark:bg-primary/20 flex items-center justify-center flex-shrink-0">
                            <Icon size={15} className="text-primary" />
                          </div>
                          <div>
                            <p className="text-sm font-medium text-slate-800 dark:text-slate-200">{page.name}</p>
                            <p className="text-xs text-slate-400">{page.desc}</p>
                          </div>
                        </button>
                      )
                    })}
                  </>
                )}
              </div>

              <div className="border-t border-border dark:border-slate-700 px-4 py-2 flex items-center gap-4 text-[11px] text-slate-400">
                <span className="flex items-center gap-1"><kbd className="bg-slate-100 dark:bg-slate-800 border border-border dark:border-slate-700 rounded px-1 font-mono">↑↓</kbd> navigate</span>
                <span className="flex items-center gap-1"><kbd className="bg-slate-100 dark:bg-slate-800 border border-border dark:border-slate-700 rounded px-1 font-mono">↵</kbd> open</span>
                <span className="flex items-center gap-1"><kbd className="bg-slate-100 dark:bg-slate-800 border border-border dark:border-slate-700 rounded px-1 font-mono">ESC</kbd> close</span>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  )
}
