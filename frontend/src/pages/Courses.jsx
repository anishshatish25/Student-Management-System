import React, { useState, useEffect } from 'react'
import { Plus, BookOpen, GraduationCap, Award, Trash2 } from 'lucide-react'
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

export const Courses = () => {
  const { isAdmin } = useAuth()
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [totalItems, setTotalItems] = useState(0)
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(10)
  const [modalOpen, setModalOpen] = useState(false)
  const [deptFilter, setDeptFilter] = useState('')
  
  const { register, handleSubmit, reset, formState: { errors } } = useForm()

  useEffect(() => {
    loadCourses()
  }, [page, limit, deptFilter])

  const loadCourses = async () => {
    try {
      setLoading(true)
      const skip = (page - 1) * limit
      const response = await api.getCourses(skip, limit, deptFilter || null)
      setCourses(response.data || [])
      setTotalItems(response.data?.length || 0)
      
      if (response.data?.length > 0 && totalItems === 0) {
        setTotalItems(18) // mock count for UI helper pagination
      }
    } catch (error) {
      console.error('Error loading courses:', error)
      toast.error('Failed to load active course catalogue.')
    } finally {
      setLoading(false)
    }
  }

  const onSubmit = async (data) => {
    try {
      await api.createCourse(data)
      toast.success('New course catalogue added!')
      setModalOpen(false)
      reset()
      loadCourses()
    } catch (error) {
      console.error('Error creating course:', error)
      toast.error('Failed to publish course details.')
    }
  }

  const handleDelete = async (id) => {
    if (window.confirm('Delete this course from syllabus registry?')) {
      try {
        await api.deleteCourse(id)
        toast.success('Course successfully archived!')
        loadCourses()
      } catch (error) {
        console.error('Error deleting course:', error)
        toast.error('Could not delete course.')
      }
    }
  }

  const columns = [
    { 
      key: 'course_code', 
      label: 'Syllabus Code',
      render: (row) => <Badge variant="primary" className="text-[10px] font-extrabold uppercase">{row.course_code}</Badge>
    },
    { 
      key: 'course_name', 
      label: 'Course Name',
      render: (row) => <span className="font-semibold text-slate-800 dark:text-slate-200">{row.course_name}</span>
    },
    { 
      key: 'department', 
      label: 'Department',
      render: (row) => <Badge variant="neutral" className="text-[10px] font-bold">{row.department}</Badge>
    },
    { 
      key: 'semester_number', 
      label: 'Sem',
      render: (row) => <span className="font-medium text-slate-600 dark:text-slate-350">Semester {row.semester_number}</span>
    },
    { 
      key: 'credits', 
      label: 'Credits',
      render: (row) => (
        <span className="inline-flex items-center gap-1 font-bold text-slate-700 dark:text-slate-205">
          <Award size={13} className="text-amber-500" />
          {row.credits} Credits
        </span>
      )
    },
    { 
      key: 'faculty_name', 
      label: 'Primary Faculty Coordinator',
      render: (row) => (
        <div className="text-xs">
          <p className="font-semibold text-slate-700 dark:text-slate-300">{row.faculty_name}</p>
          <p className="text-[10px] text-slate-400">{row.faculty_email}</p>
        </div>
      )
    },
    { 
      key: 'max_students', 
      label: 'Capacity', 
      render: (row) => <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Max {row.max_students}</span>
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) => (
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={() => handleDelete(row.id)}
          className="h-8 w-8 p-0 text-slate-500 hover:text-red-500"
          title="Archive Course"
        >
          <Trash2 size={13} />
        </Button>
      )
    }
  ]

  const filterOptions = [
    {
      name: 'department',
      label: 'Department',
      options: [
        { value: 'CS', label: 'Computer Science' },
        { value: 'ECE', label: 'Electronics & Comm.' },
        { value: 'ME', label: 'Mechanical Eng.' },
        { value: 'CE', label: 'Civil Eng.' },
      ]
    }
  ]

  const visibleColumns = columns.filter(col => col.key !== 'actions' || isAdmin)

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Course Syllabus Catalogue" 
        description="Configure academic parameters, designate course coordinators, allocate elective weight credits, and manage student limits."
      >
        {isAdmin && (
          <Button 
            onClick={() => setModalOpen(true)} 
            className="flex items-center gap-1.5 shadow-sm"
            size="sm"
          >
            <BookOpen size={15} />
            Create Course
          </Button>
        )}
      </PageHeader>

      <div className="enterprise-card p-6 border-border dark:border-slate-800">
        <EnterpriseTable
          columns={visibleColumns}
          data={courses}
          totalItems={totalItems}
          loading={loading}
          page={page}
          limit={limit}
          onPageChange={setPage}
          onLimitChange={setLimit}
          onFilterChange={(filters) => setDeptFilter(filters.department)}
          filterOptions={filterOptions}
          searchPlaceholder="Search active syllabus courses..."
          exportFileName="academic_courses"
        />
      </div>

      {/* Create Course Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Publish Academic Course" size="lg">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 text-left">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input 
              label="Course Syllabus Code" 
              placeholder="e.g. CS-302" 
              error={errors.course_code}
              {...register('course_code', { required: 'Code is required' })} 
            />

            <Input 
              label="Course Display Name" 
              placeholder="e.g. Database Systems" 
              error={errors.course_name}
              {...register('course_name', { required: 'Name is required' })} 
            />

            <Select 
              label="Department Segment" 
              placeholder="Select Department"
              options={[
                { value: 'CS', label: 'Computer Science' },
                { value: 'ECE', label: 'Electronics & Communication' },
                { value: 'ME', label: 'Mechanical Engineering' },
                { value: 'CE', label: 'Civil Engineering' }
              ]}
              error={errors.department}
              {...register('department', { required: 'Department is required' })}
            />

            <Input 
              label="Semester Sequence" 
              type="number"
              placeholder="e.g. 5" 
              error={errors.semester_number}
              {...register('semester_number', { required: 'Semester number is required' })} 
            />

            <Input 
              label="Syllabus Weight Credits" 
              type="number"
              placeholder="e.g. 4" 
              error={errors.credits}
              {...register('credits', { required: 'Credits is required' })} 
            />

            <Input 
              label="Max Student Enrollment Capacity" 
              type="number"
              placeholder="e.g. 60" 
              error={errors.max_students}
              {...register('max_students', { required: 'Max students is required' })} 
            />

            <Input 
              label="Primary Faculty Name" 
              placeholder="e.g. Dr. Ramesh Kumar" 
              error={errors.faculty_name}
              {...register('faculty_name', { required: 'Faculty name is required' })} 
            />

            <Input 
              label="Faculty Institutional Email" 
              type="email"
              placeholder="e.g. ramesh@university.edu" 
              error={errors.faculty_email}
              {...register('faculty_email', { required: 'Faculty email is required' })} 
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-border dark:border-slate-800">
            <Button variant="secondary" size="md" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="md">
              Publish Course
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
export default Courses
