import React, { useState, useEffect } from 'react'
import { Plus, Bell, Calendar, User, EyeOff } from 'lucide-react'
import { useForm } from 'react-hook-form'
import * as api from '../services/api'
import { PageHeader } from '../components/ui/PageHeader'
import { Button } from '../components/ui/Button'
import { Modal } from '../components/ui/Modal'
import { Input } from '../components/ui/Input'
import { Select } from '../components/ui/Select'
import { Badge } from '../components/ui/Badge'
import { toast } from 'react-hot-toast'
import { formatDistanceToNow } from 'date-fns'
import { useAuth } from '../context/AuthContext'

export const Notifications = () => {
  const { isAdmin, role, studentProfile } = useAuth()
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const { register, handleSubmit, reset, formState: { errors } } = useForm()

  useEffect(() => {
    loadNotifications()
  }, [])

  const loadNotifications = async () => {
    try {
      setLoading(true)
      const response = await api.getNotifications(0, 100)
      setNotifications(response.data || [])
    } catch (error) {
      console.error('Error loading notifications:', error)
      toast.error('Failed to load campus announcements.')
    } finally {
      setLoading(false)
    }
  }

  const onSubmit = async (data) => {
    try {
      await api.createNotification(data)
      toast.success('Campus announcement broadcasted successfully!')
      setModalOpen(false)
      reset()
      loadNotifications()
    } catch (error) {
      console.error('Error creating notification:', error)
      toast.error('Failed to register notification details.')
    }
  }

  const handleDeactivate = async (notif) => {
    if (window.confirm(`Deactivate broadcast for "${notif.title}"?`)) {
      try {
        await api.deactivateNotification(notif.id)
        toast.success('Broadcast deactivated!')
        loadNotifications()
      } catch (error) {
        console.error('Error deactivating notification:', error)
        toast.error('Deactivation action failed.')
      }
    }
  }

  const typeBadgeVariant = {
    fee_reminder: 'danger',
    exam: 'primary',
    event: 'info',
    general: 'neutral',
    placement: 'success',
  }

  const filteredNotifications = role === 'student'
    ? (studentProfile 
        ? notifications.filter(n => !n.target_department || n.target_department.toLowerCase() === studentProfile.department?.toLowerCase())
        : [])
    : notifications

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Campus Notifications & Announcements" 
        description="Verify active notice boards, post new alerts, schedule events, and de-list expired announcements."
      >
        {isAdmin && (
          <Button 
            onClick={() => setModalOpen(true)} 
            className="flex items-center gap-1.5 shadow-sm"
            size="sm"
          >
            <Plus size={15} />
            Create Alert Notice
          </Button>
        )}
      </PageHeader>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="enterprise-card p-6 space-y-4">
              <div className="flex justify-between items-start">
                <div className="space-y-2 flex-1">
                  <div className="skeleton h-5 w-3/4" />
                  <div className="skeleton h-3 w-1/2" />
                </div>
                <div className="skeleton h-4 w-12 rounded-full" />
              </div>
              <div className="skeleton h-12 w-full" />
              <div className="skeleton h-3 w-1/3" />
            </div>
          ))}
        </div>
      ) : filteredNotifications.length === 0 ? (
        <div className="text-center py-20 bg-white dark:bg-slate-800 border border-border dark:border-slate-700/60 rounded-xl">
          <Bell className="mx-auto text-slate-300 dark:text-slate-600 mb-4" size={40} />
          <h3 className="font-semibold text-slate-800 dark:text-slate-200">No notice records</h3>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">There are no active notices posted at the moment.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filteredNotifications.map((notif) => (
            <div 
              key={notif.id} 
              className={`enterprise-card p-6 border-border dark:border-slate-800 text-left transition-all duration-200 hover:shadow-card-hover flex flex-col justify-between ${
                !notif.is_active ? 'opacity-60 bg-slate-50/50 dark:bg-slate-800/20' : ''
              }`}
            >
              <div>
                <div className="flex justify-between items-start gap-4 mb-2">
                  <h3 className="text-base font-bold text-slate-800 dark:text-slate-100 line-clamp-1">{notif.title}</h3>
                  {notif.is_active ? (
                    isAdmin && (
                      <button
                        onClick={() => handleDeactivate(notif)}
                        className="text-xs text-red-500 hover:text-red-700 font-semibold flex items-center gap-0.5 hover:underline flex-shrink-0"
                      >
                        <EyeOff size={12} />
                        Deactivate
                      </button>
                    )
                  ) : (
                    <Badge variant="neutral" className="text-[9px] px-1 py-0">Inactive</Badge>
                  )}
                </div>

                <p className="text-xs text-slate-655 dark:text-slate-400 leading-relaxed mb-4">{notif.message}</p>
              </div>

              <div>
                <div className="flex gap-2 flex-wrap mb-4">
                  <Badge variant={typeBadgeVariant[notif.notification_type] || 'neutral'} className="text-[9px] px-2 py-0.5 font-bold uppercase tracking-wide">
                    {notif.notification_type?.replace('_', ' ')}
                  </Badge>
                  <Badge variant="neutral" className="text-[9px] px-2 py-0.5 font-bold">
                    {notif.target_department ? `${notif.target_department} Dept` : 'All Campus'}
                  </Badge>
                </div>

                <div className="text-[10px] text-slate-400 font-medium flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-3 border-t border-border dark:border-slate-700/60">
                  <span className="flex items-center gap-1">
                    <User size={12} className="opacity-80" />
                    By: {notif.created_by}
                  </span>
                  <span className="flex items-center gap-1">
                    <Calendar size={12} className="opacity-80" />
                    {notif.created_at
                      ? formatDistanceToNow(new Date(notif.created_at), { addSuffix: true })
                      : 'Just now'}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Notification Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Publish Notice Alert" size="lg">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 text-left">
          <Input 
            label="Notice Title Header" 
            placeholder="e.g. End Semester Exam Scheduling" 
            error={errors.title}
            {...register('title', { required: 'Title is required' })} 
          />

          <div className="w-full space-y-1">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-350 uppercase tracking-wider">
              Broadcast Message Content
            </label>
            <textarea 
              placeholder="Provide complete detail of notice including dates, syllabus criteria, venue descriptions, and requirements..."
              rows={4}
              className="block w-full rounded-lg border border-border dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 text-sm p-3 outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 transition-all"
              {...register('message', { required: 'Message content is required' })} 
            />
            {errors.message && <p className="text-xs text-red-500 font-medium">{errors.message.message}</p>}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Select 
              label="Alert Classification Category"
              placeholder="Select Category"
              options={[
                { value: 'fee_reminder', label: 'Fee Reminder Invoice Alert' },
                { value: 'exam', label: 'Academic Examination Notice' },
                { value: 'event', label: 'Cultural / Tech Campus Event' },
                { value: 'general', label: 'General Announcement Board' },
                { value: 'placement', label: 'Placement Recruiter Schedule' },
              ]}
              error={errors.notification_type}
              {...register('notification_type', { required: 'Classification type is required' })}
            />

            <Input 
              label="Target Department Audience" 
              placeholder="e.g. CS (leave blank for all departments)" 
              error={errors.target_department}
              {...register('target_department')} 
            />

            <Input 
              label="Publisher Coordinator Name" 
              placeholder="e.g. Admin Office" 
              error={errors.created_by}
              {...register('created_by', { required: 'Coordinator name is required' })} 
            />

            <Input 
              label="Expiration Timeline" 
              type="datetime-local"
              error={errors.expires_at}
              {...register('expires_at')} 
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-border dark:border-slate-800">
            <Button variant="secondary" size="md" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="md">
              Publish Notice
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
export default Notifications
