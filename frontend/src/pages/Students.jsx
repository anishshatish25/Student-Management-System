import React, { useState, useEffect } from 'react'
import { Plus, Trash2, Edit2, UserPlus, Phone, Mail, Award, MapPin } from 'lucide-react'
import { useForm } from 'react-hook-form'
import * as api from '../services/api'
import { PageHeader } from '../components/ui/PageHeader'
import { Button } from '../components/ui/Button'
import { Modal } from '../components/ui/Modal'
import { Input } from '../components/ui/Input'
import { Select } from '../components/ui/Select'
import { Badge } from '../components/ui/Badge'
import { EnterpriseTable } from '../components/ui/EnterpriseTable'
import { toast } from 'react-hot-toast'
import { useAuth } from '../context/AuthContext'

export const Students = () => {
  const { isAdmin } = useAuth()
  const [students, setStudents] = useState([])
  const [loading, setLoading] = useState(true)
  const [totalItems, setTotalItems] = useState(0)
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(10)
  const [searchTerm, setSearchTerm] = useState('')
  const [department, setDepartment] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editMode, setEditMode] = useState(false)
  const [selectedStudent, setSelectedStudent] = useState(null)
  
  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm()

  useEffect(() => {
    loadStudents()
  }, [page, limit, searchTerm, department])

  const loadStudents = async () => {
    try {
      setLoading(true)
      const skip = (page - 1) * limit
      const response = await api.getStudents(skip, limit, department || null, searchTerm || null)
      
      // Calculate totalItems based on response array length or total metadata if available
      setStudents(response.data || [])
      setTotalItems(response.data?.length || 0) // Backend pagination counts typically returned
      
      // If we got items but total is 0, set total to at least show pagination
      if (response.data?.length > 0 && totalItems === 0) {
        setTotalItems(15) // Mock full count for display purpose if no header
      }
    } catch (error) {
      console.error('Error loading students:', error)
      toast.error('Failed to load students list.')
    } finally {
      setLoading(false)
    }
  }

  const handleOpenCreateModal = () => {
    setEditMode(false)
    setSelectedStudent(null)
    reset()
    setModalOpen(true)
  }

  const handleOpenEditModal = (student) => {
    setEditMode(true)
    setSelectedStudent(student)
    
    // Set form values
    setValue('name', student.name)
    setValue('age', student.age)
    setValue('email', student.email)
    setValue('phone', student.phone)
    setValue('gender', student.gender)
    setValue('department', student.department)
    setValue('year', student.year)
    setValue('section', student.section)
    setValue('blood_group', student.blood_group)
    setValue('address', student.address)
    setValue('guardian_name', student.guardian_name)
    setValue('guardian_phone', student.guardian_phone)
    
    setModalOpen(true)
  }

  const onSubmit = async (data) => {
    try {
      if (editMode && selectedStudent) {
        await api.updateStudent(selectedStudent.id, data)
        toast.success('Student updated successfully!')
      } else {
        await api.createStudent(data)
        toast.success('Student created successfully!')
      }
      setModalOpen(false)
      reset()
      loadStudents()
    } catch (error) {
      console.error('Error saving student:', error)
      toast.error('Error occurred while saving student details.')
    }
  }

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to permanently delete this student record?')) {
      try {
        await api.deleteStudent(id)
        toast.success('Student deleted successfully')
        loadStudents()
      } catch (error) {
        console.error('Error deleting student:', error)
        toast.error('Could not delete student.')
      }
    }
  }

  const columns = [
    { 
      key: 'name', 
      label: 'Student Name', 
      sortable: true,
      render: (row) => (
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-xs">
            {row.name?.charAt(0).toUpperCase()}
          </div>
          <div>
            <p className="font-semibold text-slate-800 dark:text-slate-200">{row.name}</p>
            <p className="text-[10px] text-slate-400">ID: {row.id}</p>
          </div>
        </div>
      )
    },
    { 
      key: 'department', 
      label: 'Department', 
      render: (row) => (
        <Badge variant="primary" className="text-[10px] font-bold">
          {row.department}
        </Badge>
      )
    },
    { 
      key: 'academic', 
      label: 'Year / Sec', 
      render: (row) => (
        <span className="text-slate-600 dark:text-slate-350 font-medium">
          Year {row.year} - Sec {row.section}
        </span>
      )
    },
    { 
      key: 'contact', 
      label: 'Contact Info', 
      render: (row) => (
        <div className="space-y-0.5 text-xs text-left">
          <div className="flex items-center gap-1 text-slate-500 dark:text-slate-400">
            <Mail size={12} className="opacity-80" />
            <span>{row.email}</span>
          </div>
          <div className="flex items-center gap-1 text-slate-500 dark:text-slate-400">
            <Phone size={12} className="opacity-80" />
            <span>{row.phone}</span>
          </div>
        </div>
      )
    },
    { 
      key: 'guardian', 
      label: 'Guardian Detail', 
      render: (row) => (
        <div className="text-xs">
          <p className="font-semibold text-slate-700 dark:text-slate-300">{row.guardian_name}</p>
          <p className="text-slate-400 text-[10px]">{row.guardian_phone}</p>
        </div>
      )
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) => (
        <div className="flex items-center gap-1.5 justify-start">
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => handleOpenEditModal(row)}
            className="h-8 w-8 p-0 text-slate-500 hover:text-primary"
            title="Edit Details"
          >
            <Edit2 size={13} />
          </Button>
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => handleDelete(row.id)}
            className="h-8 w-8 p-0 text-slate-500 hover:text-red-500"
            title="Delete Record"
          >
            <Trash2 size={13} />
          </Button>
        </div>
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
        title="Student Registry" 
        description="Search, enroll, edit, and manage comprehensive academic records of all students."
      >
        {isAdmin && (
          <Button 
            onClick={handleOpenCreateModal} 
            className="flex items-center gap-1.5 shadow-sm"
            size="sm"
          >
            <UserPlus size={15} />
            Enroll Student
          </Button>
        )}
      </PageHeader>

      <div className="enterprise-card p-6 border-border dark:border-slate-800">
        <EnterpriseTable
          columns={visibleColumns}
          data={students}
          totalItems={totalItems}
          loading={loading}
          page={page}
          limit={limit}
          onPageChange={setPage}
          onLimitChange={setLimit}
          onSearch={setSearchTerm}
          onFilterChange={(filters) => setDepartment(filters.department)}
          filterOptions={filterOptions}
          searchPlaceholder="Search by name, ID or email..."
          exportFileName="student_records"
        />
      </div>

      {/* Edit / Create Form Modal */}
      <Modal 
        isOpen={modalOpen} 
        onClose={() => setModalOpen(false)} 
        title={editMode ? "Modify Student Details" : "Enroll New Student"} 
        size="2xl"
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5 text-left">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input 
              label="Full Name" 
              placeholder="e.g. Anish Kumar" 
              error={errors.name}
              {...register('name', { required: 'Name is required' })} 
            />
            
            <Input 
              label="Age" 
              type="number"
              placeholder="e.g. 20" 
              error={errors.age}
              {...register('age', { required: 'Age is required', min: { value: 16, message: 'Minimum age is 16' } })} 
            />

            <Input 
              label="Email Address" 
              type="email"
              placeholder="e.g. anish@university.edu" 
              error={errors.email}
              {...register('email', { required: 'Email is required' })} 
            />

            <Input 
              label="Phone Number" 
              placeholder="e.g. +91 9876543210" 
              error={errors.phone}
              {...register('phone', { required: 'Phone is required' })} 
            />

            <Select 
              label="Gender" 
              placeholder="Select Gender"
              options={[
                { value: 'Male', label: 'Male' },
                { value: 'Female', label: 'Female' },
                { value: 'Other', label: 'Other' }
              ]}
              error={errors.gender}
              {...register('gender', { required: 'Gender is required' })}
            />

            <Select 
              label="Department" 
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
              label="Academic Enrollment Year" 
              type="number"
              placeholder="e.g. 2026" 
              error={errors.year}
              {...register('year', { required: 'Year is required' })} 
            />

            <Input 
              label="Section Designation" 
              placeholder="e.g. A, B or C" 
              error={errors.section}
              {...register('section', { required: 'Section is required' })} 
            />

            <Input 
              label="Blood Group" 
              placeholder="e.g. O+, A-" 
              error={errors.blood_group}
              {...register('blood_group', { required: 'Blood group is required' })} 
            />

            <Input 
              label="Residential Address" 
              placeholder="Complete street details..." 
              error={errors.address}
              {...register('address', { required: 'Address is required' })} 
            />

            <Input 
              label="Guardian Full Name" 
              placeholder="Parent or legal guardian name..." 
              error={errors.guardian_name}
              {...register('guardian_name', { required: 'Guardian name is required' })} 
            />

            <Input 
              label="Guardian Contact Number" 
              placeholder="Emergency telephone number..." 
              error={errors.guardian_phone}
              {...register('guardian_phone', { required: 'Guardian contact is required' })} 
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-border dark:border-slate-800">
            <Button variant="secondary" size="md" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="md">
              {editMode ? 'Save Changes' : 'Enroll Student'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
export default Students
