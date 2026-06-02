import React, { createContext, useState, useEffect, useContext } from 'react'
import { getMe, getStudents } from '../services/api'

export const AuthContext = createContext()

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(null)
  const [loading, setLoading] = useState(true)
  const [studentProfile, setStudentProfile] = useState(null)

  useEffect(() => {
    const storedToken = localStorage.getItem('access_token')
    const storedUser = localStorage.getItem('user')
    const storedProfile = localStorage.getItem('student_profile')

    if (storedToken) {
      setToken(storedToken)
      if (storedUser) {
        try { setUser(JSON.parse(storedUser)) } catch {}
      }
      if (storedProfile) {
        try { setStudentProfile(JSON.parse(storedProfile)) } catch {}
      }
      verifyToken()
    } else {
      setLoading(false)
    }
  }, [])

  const resolveStudentProfile = async (userData) => {
    try {
      const response = await getStudents(0, 200)
      const list = response.data || []
      const matched = list.find(s => 
        s.email?.toLowerCase() === userData.email?.toLowerCase() ||
        s.name?.toLowerCase() === userData.username?.toLowerCase()
      )
      if (matched) {
        setStudentProfile(matched)
        localStorage.setItem('student_profile', JSON.stringify(matched))
        return matched
      } else {
        setStudentProfile(null)
        localStorage.removeItem('student_profile')
      }
    } catch (error) {
      console.error('Failed to resolve student profile:', error)
    }
    return null
  }

  const verifyToken = async () => {
    try {
      const response = await getMe()
      const userData = response.data
      setUser(userData)
      localStorage.setItem('user', JSON.stringify(userData))
      
      if (userData.role === 'student') {
        await resolveStudentProfile(userData)
      } else {
        setStudentProfile(null)
        localStorage.removeItem('student_profile')
      }
    } catch {
      localStorage.removeItem('access_token')
      localStorage.removeItem('user')
      localStorage.removeItem('student_profile')
      setToken(null)
      setUser(null)
      setStudentProfile(null)
    } finally {
      setLoading(false)
    }
  }

  const login = async (accessToken, userData) => {
    localStorage.setItem('access_token', accessToken)
    localStorage.setItem('user', JSON.stringify(userData))
    setToken(accessToken)
    setUser(userData)
    
    if (userData.role === 'student') {
      await resolveStudentProfile(userData)
    } else {
      setStudentProfile(null)
      localStorage.removeItem('student_profile')
    }
  }

  const logout = () => {
    localStorage.removeItem('access_token')
    localStorage.removeItem('user')
    localStorage.removeItem('student_profile')
    setToken(null)
    setUser(null)
    setStudentProfile(null)
  }

  // role helpers
  const role = user?.role || 'student'
  const isAdmin = role === 'admin'
  const isStaff = role === 'staff' || role === 'admin'
  const isAuthenticated = !!token

  return (
    <AuthContext.Provider value={{ user, token, login, logout, isAuthenticated, loading, role, isAdmin, isStaff, studentProfile }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
