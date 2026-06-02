import React, { useState, useContext } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { loginUser, getMe } from '../services/api'
import { AuthContext } from '../context/AuthContext'
import { Mail, Lock, GraduationCap, ShieldCheck, Sparkles, Brain } from 'lucide-react'
import { Input } from '../components/ui/Input'
import { Button } from '../components/ui/Button'
import { toast } from 'react-hot-toast'

const schema = z.object({
  email: z.string().email('Please supply a valid email address'),
  password: z.string().min(4, 'Password must contain at least 4 characters'),
})

export const Login = () => {
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const { login } = useContext(AuthContext)
  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
  })

  const onSubmit = async (data) => {
    try {
      setLoading(true)
      const response = await loginUser(data)
      const token = response.data.access_token

      // Set temporary token in localStorage to fetch user info
      localStorage.setItem('access_token', token)
      
      const meResponse = await getMe()
      
      login(token, meResponse.data)
      toast.success('Successfully logged in!')
      navigate('/dashboard')
    } catch (err) {
      console.error(err)
      toast.error(err.response?.data?.detail || 'Authentication failed. Please verify credentials.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col md:flex-row justify-stretch items-stretch">
      {/* Brand Side Panel */}
      <div className="hidden md:flex md:w-1/2 bg-sidebar text-white flex-col justify-between p-12 relative overflow-hidden">
        {/* Glow Effects */}
        <div className="absolute top-0 left-0 w-96 h-96 bg-primary/10 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl translate-x-1/2 translate-y-1/2" />

        <div className="relative flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
            <GraduationCap size={20} className="text-white" />
          </div>
          <span className="font-bold text-lg tracking-tight">EduManage Pro</span>
        </div>

        <div className="relative max-w-md text-left space-y-6 my-auto">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/20 text-primary-300 text-xs font-bold uppercase tracking-wider">
            <Sparkles size={12} />
            Version 2.0 Enterprise SaaS
          </div>
          <h2 className="text-4xl font-extrabold tracking-tight leading-tight text-white">
            Unifying University Management through Intelligent Systems.
          </h2>
          <p className="text-slate-400 text-sm leading-relaxed">
            A production-grade, highly-secured ERP platform designed for modern academic institutions. Equipped with real-time WebSockets counters, AI predictive warnings, and dynamic syllabus controls.
          </p>

          <div className="grid grid-cols-2 gap-4 pt-4 border-t border-white/10">
            <div className="flex gap-2.5 items-start">
              <ShieldCheck size={16} className="text-primary mt-0.5" />
              <div className="text-xs">
                <p className="font-bold text-slate-200">JWT Gated Access</p>
                <p className="text-slate-500">Fully secured sessions</p>
              </div>
            </div>
            <div className="flex gap-2.5 items-start">
              <Brain size={16} className="text-primary mt-0.5" />
              <div className="text-xs">
                <p className="font-bold text-slate-200">AI Predictive Risk</p>
                <p className="text-slate-500">Student warning models</p>
              </div>
            </div>
          </div>
        </div>

        <p className="relative text-xs text-slate-500 font-medium">
          © {new Date().getFullYear()} EduManage Technologies Inc. All rights reserved.
        </p>
      </div>

      {/* Form Side Panel */}
      <div className="flex-1 flex flex-col justify-center items-center p-8 bg-white dark:bg-slate-900 border-l border-border dark:border-slate-800">
        <div className="w-full max-w-sm space-y-8 text-left">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-800 dark:text-slate-100 tracking-tight">
              Sign In to ERP
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1.5">
              Enter your institutional credentials below.
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Input 
              label="Institutional Email"
              type="email"
              placeholder="e.g. anish@university.edu"
              icon={Mail}
              error={errors.email}
              {...register('email')}
            />

            <div className="space-y-1">
              <div className="flex justify-between items-center">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-350 uppercase tracking-wider">
                  Secret Password
                </label>
                <a href="#forgot" className="text-xs text-primary font-semibold hover:underline">
                  Forgot Password?
                </a>
              </div>
              <Input 
                type="password"
                placeholder="••••••••"
                icon={Lock}
                error={errors.password}
                {...register('password')}
              />
            </div>

            <div className="flex items-center gap-2 py-1">
              <input 
                id="remember" 
                type="checkbox" 
                className="h-4 w-4 rounded border-border text-primary focus:ring-primary/20 dark:bg-slate-800 dark:border-slate-700" 
              />
              <label htmlFor="remember" className="text-xs text-slate-500 dark:text-slate-400 font-semibold select-none cursor-pointer">
                Remember my login session
              </label>
            </div>

            <Button 
              type="submit" 
              variant="primary" 
              className="w-full shadow-sm"
              loading={loading}
            >
              Sign In
            </Button>
          </form>

          <p className="text-center text-sm text-slate-500 dark:text-slate-400">
            First time logging in?{' '}
            <Link to="/register" className="text-primary font-bold hover:underline">
              Create an Account
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
export default Login
