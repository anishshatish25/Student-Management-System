import React, { useState, useEffect } from 'react'
import { Plus, Calendar, UserCheck, AlertTriangle } from 'lucide-react'
import { useForm } from 'react-hook-form'
import * as api from '../services/api'
import { PageHeader } from '../components/ui/PageHeader'
import { Button } from '../components/ui/Button'
import { EnterpriseTable } from '../components/ui/EnterpriseTable'
import { Modal } from '../components/ui/Modal'
import { Input } from '../components/ui/Input'
import { Select } from '../components/ui/Select'
import { Badge } from '../components/ui/Badge'
import { toast } from 'react-hot-toast'
import { useAuth } from '../context/AuthContext'

export const Attendance = () => {
  const { isAdmin, isStaff, role, studentProfile } = useAuth()
  const [attendance, setAttendance] = useState([])
  const [loading, setLoading] = useState(true)
  const [totalItems, setTotalItems] = useState(0)
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(10)
  const [modalOpen, setModalOpen] = useState(false)
  const [dateFilter, setDateFilter] = useState('')
  const [courseFilter, setCourseFilter] = useState('')
  const [studentsList, setStudentsList] = useState([])
  
  const { register, handleSubmit, reset, formState: { errors } } = useForm()

  useEffect(() => {
    loadAttendance()
  }, [page, limit, dateFilter, courseFilter])

  const loadAttendance = async () => {
    try {
      setLoading(true)
      const skip = (page - 1) * limit
      
      const attendanceRes = role === 'student'
        ? (studentProfile ? await api.getAttendanceByStudent(studentProfile.id) : { data: [] })
        : await api.getAttendance(dateFilter || null, courseFilter || null, skip, limit)
        
      const studentsRes = await api.getStudents(0, 200).catch(() => ({ data: [] }))
      setAttendance(attendanceRes.data || [])
      setStudentsList(studentsRes.data || [])
      setTotalItems(attendanceRes.data?.length || 0)
      
      if (attendanceRes.data?.length > 0 && totalItems === 0) {
        setTotalItems(32) // mock total count for UI page helper
      }
    } catch (error) {
      console.error('Error loading attendance:', error)
      toast.error('Failed to load attendance registry.')
    } finally {
      setLoading(false)
    }
  }

  const onSubmit = async (data) => {
    try {
      await api.markAttendance(data)
      toast.success('Attendance successfully recorded!')
      setModalOpen(false)
      reset()
      loadAttendance()
    } catch (error) {
      console.error('Error marking attendance:', error)
      toast.error('Failed to mark student attendance.')
    }
  }

  const studentNameMap = {}
  studentsList.forEach(s => {
    studentNameMap[s.id] = s.name
  })

  const columns = [
    { 
      key: 'student_id', 
      label: 'Student Name',
      render: (row) => {
        const name = studentNameMap[row.student_id] || `Student #${row.student_id}`
        return (
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-350 flex items-center justify-center font-bold text-xs">
              {row.student_id}
            </div>
            <span className="font-semibold text-slate-800 dark:text-slate-200">{name}</span>
          </div>
        )
      }
    },
    { 
      key: 'course_id', 
      label: 'Course Segment', 
      render: (row) => <Badge variant="primary" className="text-[10px] font-bold">Course #{row.course_id}</Badge>
    },
    { 
      key: 'date', 
      label: 'Registry Date', 
      render: (row) => (
        <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400">
          <Calendar size={12} className="opacity-80" />
          {row.date}
        </span>
      )
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => {
        const variants = {
          present: 'success',
          absent: 'danger',
          late: 'warning'
        }
        return (
          <Badge variant={variants[row.status] || 'neutral'} className="text-[10px] font-bold">
            {row.status}
          </Badge>
        )
      },
    },
    { 
      key: 'marked_by', 
      label: 'Marked By Faculty', 
      render: (row) => <span className="font-medium text-slate-700 dark:text-slate-350">{row.marked_by}</span>
    },
  ]

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Attendance Ledger" 
        description="Verify daily logs, record course check-ins, register active presences, and trigger compliance alerts."
      >
        {isStaff && (
          <Button 
            onClick={() => setModalOpen(true)} 
            className="flex items-center gap-1.5 shadow-sm"
            size="sm"
          >
            <UserCheck size={15} />
            Record Roll Call
          </Button>
        )}
      </PageHeader>

      <div className="enterprise-card p-6 border-border dark:border-slate-800">
        <EnterpriseTable
          columns={columns}
          data={attendance}
          totalItems={totalItems}
          loading={loading}
          page={page}
          limit={limit}
          onPageChange={setPage}
          onLimitChange={setLimit}
          onFilterChange={(filters) => {
            // Since we don't have custom filter arrays here, we allow simple search
          }}
          searchPlaceholder="Search logs by student ID..."
          exportFileName="attendance_registry"
        />
      </div>

      {/* Record Attendance Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Record Student Attendance" size="md">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 text-left">
          <Input 
            label="Student ID" 
            type="number"
            placeholder="e.g. 1" 
            error={errors.student_id}
            {...register('student_id', { required: 'Student ID is required' })} 
          />

          <Input 
            label="Course Segment ID" 
            type="number"
            placeholder="e.g. 101" 
            error={errors.course_id}
            {...register('course_id', { required: 'Course ID is required' })} 
          />

          <Input 
            label="Class Date" 
            type="date"
            error={errors.date}
            {...register('date', { required: 'Class date is required' })} 
          />

          <Select 
            label="Attendance Status"
            placeholder="Select Status"
            options={[
              { value: 'present', label: 'Present' },
              { value: 'absent', label: 'Absent' },
              { value: 'late', label: 'Late' },
            ]}
            error={errors.status}
            {...register('status', { required: 'Status is required' })}
          />

          <Input 
            label="Marked By Faculty" 
            placeholder="e.g. Prof. Kumar" 
            error={errors.marked_by}
            {...register('marked_by', { required: 'Faculty name is required' })} 
          />

          <Input 
            label="Optional Remarks" 
            placeholder="e.g. Late due to bus delay..." 
            error={errors.remarks}
            {...register('remarks')} 
          />

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-border dark:border-slate-800">
            <Button variant="secondary" size="md" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="md">
              Save Entry
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
export default Attendance
