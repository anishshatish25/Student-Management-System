import React, { useState } from 'react'
import { Outlet, Navigate } from 'react-router-dom'
import { Sidebar } from './Sidebar'
import { Topbar } from './Topbar'
import { useAuth } from '../../context/AuthContext'

export const AppLayout = () => {
  const { isAuthenticated, loading } = useAuth()
  const [collapsed, setCollapsed] = useState(false)

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex flex-col items-center justify-center">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
        <p className="mt-4 text-sm text-slate-500 dark:text-slate-400 font-medium">Loading EduManage...</p>
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  const sidebarWidth = collapsed ? 64 : 230

  return (
    <div className="min-h-screen bg-background dark:bg-slate-950 transition-colors duration-200">
      <Sidebar collapsed={collapsed} onToggle={() => setCollapsed(!collapsed)} />
      
      <div 
        className="transition-all duration-200 min-h-screen flex flex-col pt-16"
        style={{ paddingLeft: sidebarWidth }}
      >
        <Topbar sidebarWidth={sidebarWidth} />
        
        <main className="flex-1 p-6 overflow-y-auto page-enter">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
