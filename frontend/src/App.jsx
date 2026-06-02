import React from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { ThemeProvider } from './context/ThemeContext'
import { WebSocketProvider } from './context/WebSocketContext'
import { AppLayout } from './components/layout/AppLayout'
import { Toaster } from 'react-hot-toast'

// Auth Pages
import { Login } from './pages/Login'
import { Register } from './pages/Register'

// Module Pages
import { Dashboard } from './pages/Dashboard'
import { Students } from './pages/Students'
import { Fees } from './pages/Fees'
import { Semester } from './pages/Semester'
import { Hostel } from './pages/Hostel'
import { Attendance } from './pages/Attendance'
import { Courses } from './pages/Courses'
import { Library } from './pages/Library'
import { Placement } from './pages/Placement'
import { Grievance } from './pages/Grievance'
import { Notifications } from './pages/Notifications'

function App() {
  return (
    <Router>
      <AuthProvider>
        <ThemeProvider>
          <WebSocketProvider>
            <Toaster 
              position="top-right" 
              toastOptions={{
                className: 'dark:bg-slate-800 dark:text-slate-100 dark:border dark:border-slate-700 text-sm font-semibold rounded-xl shadow-card',
                duration: 4000,
              }} 
            />
            <Routes>
              {/* Public Routes */}
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />

              {/* Protected Shell Layout Routes */}
              <Route element={<AppLayout />}>
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/students" element={<Students />} />
                <Route path="/fees" element={<Fees />} />
                <Route path="/semester" element={<Semester />} />
                <Route path="/hostel" element={<Hostel />} />
                <Route path="/attendance" element={<Attendance />} />
                <Route path="/courses" element={<Courses />} />
                <Route path="/library" element={<Library />} />
                <Route path="/placement" element={<Placement />} />
                <Route path="/grievance" element={<Grievance />} />
                <Route path="/notifications" element={<Notifications />} />
              </Route>

              {/* Catch-all redirect */}
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </WebSocketProvider>
        </ThemeProvider>
      </AuthProvider>
    </Router>
  )
}

export default App
