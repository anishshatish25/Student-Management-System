import React from 'react'
import { Link, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuth } from '../context/AuthContext'
import {
  LayoutDashboard, Users, DollarSign, BookOpen, Building2,
  CalendarCheck, BookMarked, Briefcase, MessageSquare,
  Bell, LogOut, ChevronLeft, ChevronRight, GraduationCap,
  Library
} from 'lucide-react'

const NAV_GROUPS = [
  {
    label: 'OVERVIEW',
    items: [
      { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    ],
  },
  {
    label: 'ACADEMIC',
    items: [
      { name: 'Students', path: '/students', icon: Users },
      { name: 'Attendance', path: '/attendance', icon: CalendarCheck },
      { name: 'Courses', path: '/courses', icon: BookMarked },
      { name: 'Semester', path: '/semester', icon: BookOpen },
    ],
  },
  {
    label: 'FINANCE',
    items: [
      { name: 'Fees', path: '/fees', icon: DollarSign },
    ],
  },
  {
    label: 'CAMPUS',
    items: [
      { name: 'Hostel', path: '/hostel', icon: Building2 },
      { name: 'Library', path: '/library', icon: Library },
      { name: 'Placement', path: '/placement', icon: Briefcase },
    ],
  },
  {
    label: 'SUPPORT',
    items: [
      { name: 'Grievance', path: '/grievance', icon: MessageSquare },
      { name: 'Notifications', path: '/notifications', icon: Bell },
    ],
  },
]

export const Sidebar = ({ collapsed, onToggle }) => {
  const { user, logout, role } = useAuth()
  const location = useLocation()

  const handleLogout = () => {
    logout()
    window.location.href = '/login'
  }

  // Filter navigation items dynamically based on the user's role
  const filteredGroups = NAV_GROUPS.map(group => {
    const items = group.items.filter(item => {
      if (role === 'admin') return true

      if (role === 'staff') {
        const allowed = ['Dashboard', 'Students', 'Attendance', 'Courses', 'Semester', 'Grievance', 'Notifications']
        return allowed.includes(item.name)
      }

      if (role === 'student') {
        const allowed = ['Dashboard', 'Semester', 'Courses', 'Fees', 'Hostel', 'Library', 'Grievance', 'Notifications']
        return allowed.includes(item.name)
      }

      return false
    })

    return { ...group, items }
  }).filter(group => group.items.length > 0)

  return (
    <motion.aside
      animate={{ width: collapsed ? 64 : 230 }}
      transition={{ duration: 0.22, ease: 'easeInOut' }}
      className="fixed left-0 top-0 h-screen bg-[#ffffff] border-r border-[#f0f2f7] flex flex-col z-40 overflow-hidden shadow-[0_2px_24px_rgba(0,0,0,0.07)]"
    >
      {/* Logo */}
      <div className="flex items-center h-16 px-4 border-b border-[#f0f2f7] flex-shrink-0 bg-white">
        <div className="flex items-center gap-3 min-w-0">
          <div 
            className="w-9 h-9 flex items-center justify-center flex-shrink-0 text-white"
            style={{ 
              borderRadius: '10px', 
              backgroundColor: '#4f46e5', 
              boxShadow: '0 3px 10px rgba(79,70,229,0.35)' 
            }}
          >
            <GraduationCap size={18} />
          </div>
          <AnimatePresence>
            {!collapsed && (
              <motion.div
                initial={{ opacity: 0, width: 0 }}
                animate={{ opacity: 1, width: 'auto' }}
                exit={{ opacity: 0, width: 0 }}
                transition={{ duration: 0.18 }}
                className="flex flex-col text-left leading-none whitespace-nowrap overflow-hidden"
              >
                <span className="font-bold text-[14px] text-[#1a1d2e]">EduManage Pro</span>
                <span className="text-[10px] text-[#9b9fc4] mt-0.5">Management System</span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-4 px-2 space-y-5 bg-white scrollbar-thin">
        {filteredGroups.map((group) => (
          <div key={group.label} className="space-y-1">
            <AnimatePresence>
              {!collapsed && (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="text-[10px] font-bold text-[#b0b5d0] uppercase px-3.5 mb-1.5 text-left tracking-wider"
                  style={{ letterSpacing: '1.8px' }}
                >
                  {group.label}
                </motion.p>
              )}
            </AnimatePresence>
            <ul className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon
                const isActive = location.pathname === item.path
                return (
                  <li key={item.path}>
                    <Link
                      to={item.path}
                      title={collapsed ? item.name : undefined}
                      className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-all duration-150 group relative
                        ${isActive
                          ? 'bg-[#eef0ff] text-[#3730a3] font-semibold'
                          : 'text-[#6b7280] hover:text-[#4f46e5] hover:bg-[#f5f6ff]'
                        }
                        ${collapsed ? 'justify-center' : ''}
                      `}
                      style={isActive ? { boxShadow: 'inset 3px 0 0 #4f46e5' } : {}}
                    >
                      <Icon 
                        size={17} 
                        className={`flex-shrink-0 transition-colors duration-150
                          ${isActive ? 'text-[#4f46e5]' : 'text-[#b0b5d0] group-hover:text-[#4f46e5]'}
                        `} 
                      />
                      <AnimatePresence>
                        {!collapsed && (
                          <motion.span
                            initial={{ opacity: 0, width: 0 }}
                            animate={{ opacity: 1, width: 'auto' }}
                            exit={{ opacity: 0, width: 0 }}
                            transition={{ duration: 0.15 }}
                            className="whitespace-nowrap overflow-hidden text-left"
                          >
                            {item.name}
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </Link>
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* User section */}
      <div className="flex-shrink-0 border-t border-[#f0f2f7] p-3 bg-white">
        <AnimatePresence>
          {!collapsed && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex items-center gap-3 mb-3 px-1 text-left"
            >
              <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-[#4f46e5] to-[#818cf8] flex items-center justify-center text-white text-sm font-semibold flex-shrink-0 shadow-sm">
                {user?.username?.charAt(0)?.toUpperCase() || 'U'}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[#1a1d2e] text-[13px] font-semibold truncate leading-tight">{user?.username || 'User'}</p>
                <div className="mt-0.5">
                  <span className="inline-block text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#eef0ff] text-[#4f46e5] capitalize">
                    {role}
                  </span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <button
          onClick={handleLogout}
          title="Logout"
          className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg text-[#6b7280] hover:text-[#ef4444] hover:bg-[#fff1f2] transition-all text-sm group
            ${collapsed ? 'justify-center' : ''}`}
        >
          <LogOut size={16} className="text-slate-400 group-hover:text-[#ef4444] transition-colors" />
          <AnimatePresence>
            {!collapsed && (
              <motion.span
                initial={{ opacity: 0, width: 0 }}
                animate={{ opacity: 1, width: 'auto' }}
                exit={{ opacity: 0, width: 0 }}
                transition={{ duration: 0.15 }}
                className="whitespace-nowrap font-medium"
              >
                Logout
              </motion.span>
            )}
          </AnimatePresence>
        </button>
      </div>

      {/* Collapse toggle */}
      <button
        onClick={onToggle}
        className="absolute -right-3 top-20 w-6 h-6 bg-white border border-[#f0f2f7] rounded-full flex items-center justify-center text-slate-400 hover:text-[#4f46e5] hover:bg-[#f5f6ff] transition-colors z-50 shadow-sm"
      >
        {collapsed ? <ChevronRight size={12} /> : <ChevronLeft size={12} />}
      </button>
    </motion.aside>
  )
}
