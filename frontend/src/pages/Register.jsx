import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { registerUser } from '../services/api'
import { Mail, Lock, User, GraduationCap, ShieldCheck, Sparkles, Brain } from 'lucide-react'
import { Input } from '../components/ui/Input'
import { Select } from '../components/ui/Select'
import { Button } from '../components/ui/Button'
import { toast } from 'react-hot-toast'

const schema = z.object({
  username: z.string().min(3, 'Username must be at least 3 characters'),
  email: z.string().email('Invalid email address'),
  role: z.string().min(1, 'Role is required'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Passwords don\'t match',
  path: ['confirmPassword'],
})

export const Register = () => {
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
  })

  const onSubmit = async (data) => {
    try {
      setLoading(true)
      await registerUser({ username: data.username, email: data.email, password: data.password, role: data.role })
      toast.success('Registration successful! Please login.')
      navigate('/login')
    } catch (err) {
      console.error(err)
      toast.error(err.response?.data?.detail || 'Registration failed. Email or username might be taken.')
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
            Access The Modern University Hub
          </h2>
          <p className="text-slate-400 text-sm leading-relaxed">
            Create an account to gain secure, role-based ERP dashboard controls, interact with academic modules, pay invoices, and verify real-time class check-ins.
          </p>

          <div className="grid grid-cols-2 gap-4 pt-4 border-t border-white/10">
            <div className="flex gap-2.5 items-start">
              <ShieldCheck size={16} className="text-primary mt-0.5" />
              <div className="text-xs">
                <p className="font-bold text-slate-200">Robust Isolation</p>
                <p className="text-slate-500">FastAPI JWT security</p>
              </div>
            </div>
            <div className="flex gap-2.5 items-start">
              <Brain size={16} className="text-primary mt-0.5" />
              <div className="text-xs">
                <p className="font-bold text-slate-200">Resource Ledger</p>
                <p className="text-slate-500">10 Integrated modules</p>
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
        <div className="w-full max-w-sm space-y-6 text-left">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-800 dark:text-slate-100 tracking-tight">
              Create ERP Account
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1.5">
              Fill out your details to get enrolled.
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Input 
              label="Username Username"
              placeholder="e.g. anish_kumar"
              icon={User}
              error={errors.username}
              {...register('username')}
            />

            <Input 
              label="Institutional Email"
              type="email"
              placeholder="e.g. anish@university.edu"
              icon={Mail}
              error={errors.email}
              {...register('email')}
            />

            <Select 
              label="ERP Account Role"
              placeholder="Select your Role"
              options={[
                { value: 'student', label: 'Student Profile' },
                { value: 'staff', label: 'Staff Profile' },
                { value: 'admin', label: 'Admin Profile' }
              ]}
              error={errors.role}
              {...register('role')}
            />

            <Input 
              label="Secret Password"
              type="password"
              placeholder="••••••••"
              icon={Lock}
              error={errors.password}
              {...register('password')}
            />

            <Input 
              label="Confirm Secret Password"
              type="password"
              placeholder="••••••••"
              icon={Lock}
              error={errors.confirmPassword}
              {...register('confirmPassword')}
            />

            <Button 
              type="submit" 
              variant="primary" 
              className="w-full shadow-sm"
              loading={loading}
            >
              Sign Up
            </Button>
          </form>

          <p className="text-center text-sm text-slate-500 dark:text-slate-400">
            Already registered?{' '}
            <Link to="/login" className="text-primary font-bold hover:underline">
              Sign In Instead
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
export default Register
