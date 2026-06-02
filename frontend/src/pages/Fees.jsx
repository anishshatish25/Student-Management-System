import React, { useState, useEffect } from 'react'
import { Plus, DollarSign, Wallet, Calendar, AlertCircle } from 'lucide-react'
import { useForm } from 'react-hook-form'
import * as api from '../services/api'
import { PageHeader } from '../components/ui/PageHeader'
import { Button } from '../components/ui/Button'
import { StatCard } from '../components/StatCard'
import { EnterpriseTable } from '../components/ui/EnterpriseTable'
import { Modal } from '../components/ui/Modal'
import { Input } from '../components/ui/Input'
import { Select } from '../components/ui/Select'
import { Badge } from '../components/ui/Badge'
import { toast } from 'react-hot-toast'
import { useAuth } from '../context/AuthContext'

export const Fees = () => {
  const { isAdmin, role, studentProfile } = useAuth()
  const [fees, setFees] = useState([])
  const [feeStats, setFeeStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [totalItems, setTotalItems] = useState(0)
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(10)
  const [statusFilter, setStatusFilter] = useState('')
  const [feeTypeFilter, setFeeTypeFilter] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  
  const { register, handleSubmit, reset, formState: { errors } } = useForm()

  useEffect(() => {
    loadFees()
  }, [page, limit, statusFilter, feeTypeFilter])

  const loadFees = async () => {
    try {
      setLoading(true)
      const skip = (page - 1) * limit
      
      if (role === 'student') {
        const response = studentProfile ? await api.getFeesByStudent(studentProfile.id) : { data: [] }
        const data = response.data || []
        setFees(data)
        setTotalItems(data.length || 0)
      } else {
        const [feesResponse, statsResponse] = await Promise.all([
          api.getFees(skip, limit, statusFilter || null, feeTypeFilter || null),
          api.getFeeStats()
        ])
        const data = feesResponse.data || []
        setFees(data)
        setFeeStats(statsResponse.data || null)
        setTotalItems(data.length || 0)
        
        if (data.length > 0 && totalItems === 0) {
          setTotalItems(24) // mock total count for UI pagination helper
        }
      }
    } catch (error) {
      console.error('Error loading fees:', error)
      toast.error('Failed to load fee collection accounts.')
    } finally {
      setLoading(false)
    }
  }

  const onSubmit = async (data) => {
    try {
      await api.createFee(data)
      toast.success('Fee record generated successfully!')
      setModalOpen(false)
      reset()
      loadFees()
    } catch (error) {
      console.error('Error creating fee:', error)
      toast.error('Failed to register new fee invoice.')
    }
  }

  const handlePayFee = async (row) => {
    if (window.confirm(`Mark invoice of ₹${row.amount} for Student ID ${row.student_id} as Paid?`)) {
      try {
        await api.payFee({ fee_id: row.id, payment_mode: 'UPI' })
        toast.success('Payment successfully captured!')
        loadFees()
      } catch (error) {
        console.error('Error paying fee:', error)
        toast.error('Payment processing failed.')
      }
    }
  }

  const columns = [
    { 
      key: 'student_id', 
      label: 'Student',
      render: (row) => {
        const colors = [
          'bg-indigo-500/10 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-400',
          'bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400',
          'bg-purple-500/10 text-purple-600 dark:bg-purple-500/20 dark:text-purple-400',
          'bg-amber-500/10 text-amber-600 dark:bg-amber-500/20 dark:text-amber-400',
          'bg-rose-500/10 text-rose-600 dark:bg-rose-500/20 dark:text-rose-400'
        ]
        const avatarStyle = colors[row.student_id % colors.length]
        
        return (
          <div className="flex items-center gap-3">
            <div className={`w-8 h-8 rounded-xl font-extrabold text-xs flex items-center justify-center shadow-sm shrink-0 ${avatarStyle}`}>
              S{row.student_id}
            </div>
            <div className="text-left">
              <p className="font-extrabold text-slate-800 dark:text-slate-200 text-xs">Student ID: {row.student_id}</p>
              <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wide">Account #{1000 + row.id}</p>
            </div>
          </div>
        )
      }
    },
    { 
      key: 'fee_type', 
      label: 'Fee Category', 
      render: (row) => {
        const types = {
          tuition: { bg: 'bg-blue-50 text-blue-750 border-blue-200 dark:bg-blue-500/10 dark:text-blue-450 dark:border-blue-900/50', label: 'Tuition Fees' },
          hostel: { bg: 'bg-emerald-50 text-emerald-750 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-450 dark:border-emerald-900/50', label: 'Hostel Rent' },
          exam: { bg: 'bg-purple-50 text-purple-750 border-purple-200 dark:bg-purple-500/10 dark:text-purple-450 dark:border-purple-900/50', label: 'Exams Fee' },
          library: { bg: 'bg-amber-50 text-amber-750 border-amber-200 dark:bg-amber-500/10 dark:text-amber-450 dark:border-amber-900/50', label: 'Library Access' },
          transport: { bg: 'bg-indigo-50 text-indigo-750 border-indigo-200 dark:bg-indigo-500/10 dark:text-indigo-450 dark:border-indigo-900/50', label: 'Bus Transport' }
        }
        const current = types[row.fee_type.toLowerCase()] || { bg: 'bg-slate-50 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700', label: row.fee_type }
        return (
          <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase border ${current.bg}`}>
            {current.label}
          </span>
        )
      }
    },
    { 
      key: 'amount', 
      label: 'Amount Invoiced', 
      render: (row) => <span className="font-extrabold text-sm text-slate-800 dark:text-slate-100 tracking-tight">₹{row.amount?.toLocaleString()}</span>
    },
    { 
      key: 'due_date', 
      label: 'Due Date', 
      render: (row) => {
        const isOverdue = row.status === 'overdue'
        return (
          <span className={`inline-flex items-center gap-1 text-[11px] font-bold ${isOverdue ? 'text-red-500 font-extrabold animate-pulse' : 'text-slate-500 dark:text-slate-400'}`}>
            <Calendar size={12} className={isOverdue ? 'shrink-0 text-red-500' : 'opacity-80 shrink-0'} />
            {row.due_date}
            {isOverdue && <span className="text-[8px] bg-red-100 dark:bg-red-950 px-1 py-0.5 rounded-md font-extrabold uppercase ml-1">Past Due</span>}
          </span>
        )
      }
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => {
        const variants = {
          paid: 'success',
          pending: 'warning',
          overdue: 'danger'
        }
        return (
          <Badge variant={variants[row.status] || 'neutral'} className="text-[9px] font-extrabold uppercase tracking-wider">
            {row.status}
          </Badge>
        )
      },
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) => (
        row.status !== 'paid' ? (
          <Button 
            onClick={() => handlePayFee(row)}
            className="text-[10px] font-extrabold px-3 py-1.5 h-8 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg flex items-center gap-1 shadow-sm transition-all hover:scale-105 active:scale-95 border-0 shrink-0"
          >
            <DollarSign size={11} className="shrink-0" />
            Collect Payment
          </Button>
        ) : (
          <div className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-extrabold text-[10px] uppercase justify-start">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            Settled
          </div>
        )
      )
    }
  ]

  const filterOptions = [
    {
      name: 'status',
      label: 'Collection Status',
      options: [
        { value: 'paid', label: 'Paid' },
        { value: 'pending', label: 'Pending' },
        { value: 'overdue', label: 'Overdue' },
      ]
    },
    {
      name: 'fee_type',
      label: 'Category',
      options: [
        { value: 'tuition', label: 'Tuition' },
        { value: 'hostel', label: 'Hostel' },
        { value: 'exam', label: 'Exam' },
        { value: 'library', label: 'Library' },
        { value: 'transport', label: 'Transport' },
      ]
    }
  ]

  const paidTotal = fees.filter(f => f.status === 'paid').reduce((sum, f) => sum + f.amount, 0)
  const pendingTotal = fees.filter(f => f.status === 'pending').reduce((sum, f) => sum + f.amount, 0)
  const overdueTotal = fees.filter(f => f.status === 'overdue').reduce((sum, f) => sum + f.amount, 0)
  const visibleColumns = columns.filter(col => col.key !== 'actions' || isAdmin)

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Fee & Revenue Registry" 
        description="Monitor collections, invoice pending accounts, view target liquidity rates, and record payments."
      >
        {isAdmin && (
          <Button 
            onClick={() => setModalOpen(true)} 
            className="flex items-center gap-1.5 shadow-sm"
            size="sm"
          >
            <Plus size={15} />
            Create Invoice
          </Button>
        )}
      </PageHeader>

      {/* Modern Collections Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {role === 'student' ? (
          <>
            <StatCard title="Total Paid" value={`₹${paidTotal.toLocaleString()}`} icon={DollarSign} color="success" trend={null} />
            <StatCard title="Pending Fees" value={`₹${pendingTotal.toLocaleString()}`} icon={Wallet} color="warning" trend={null} />
            <StatCard title="Overdue Fees" value={`₹${overdueTotal.toLocaleString()}`} icon={AlertCircle} color="danger" trend={null} />
          </>
        ) : (
          <>
            <StatCard title="Total Collected" value={`₹${(feeStats?.total_collected || 0).toLocaleString()}`} icon={DollarSign} color="success" trend={{ value: 12.4, isPositive: true }} />
            <StatCard title="Pending Receivables" value={`₹${(feeStats?.pending_receivables || 0).toLocaleString()}`} icon={Wallet} color="warning" trend={{ value: 4.8, isPositive: false }} />
            <StatCard title="Critical Overdue Debt" value={`₹${(feeStats?.overdue_debt || 0).toLocaleString()}`} icon={AlertCircle} color="danger" trend={null} />
          </>
        )}
      </div>

      <div className="enterprise-card p-6 border-border dark:border-slate-800">
        <EnterpriseTable
          columns={visibleColumns}
          data={fees}
          totalItems={totalItems}
          loading={loading}
          page={page}
          limit={limit}
          onPageChange={setPage}
          onLimitChange={setLimit}
          onFilterChange={(filters) => {
            setStatusFilter(filters.status)
            setFeeTypeFilter(filters.fee_type)
          }}
          filterOptions={filterOptions}
          searchPlaceholder="Search invoices by Student ID..."
          exportFileName="fee_records"
        />
      </div>

      {/* Invoice Generation Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Generate Fee Invoice" size="md">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 text-left">
          <Input 
            label="Student ID" 
            type="number"
            placeholder="e.g. 1" 
            error={errors.student_id}
            {...register('student_id', { required: 'Student ID is required' })} 
          />

          <Select 
            label="Fee Category Type"
            placeholder="Select category"
            options={[
              { value: 'tuition', label: 'Tuition Electives' },
              { value: 'hostel', label: 'Hostel Accommodation' },
              { value: 'exam', label: 'Exam Certification' },
              { value: 'library', label: 'Library Facilities' },
              { value: 'transport', label: 'Campus Transport Bus' },
            ]}
            error={errors.fee_type}
            {...register('fee_type', { required: 'Category is required' })}
          />

          <Input 
            label="Billing Amount (INR)" 
            type="number"
            placeholder="e.g. 45000" 
            error={errors.amount}
            {...register('amount', { required: 'Amount is required' })} 
          />

          <Input 
            label="Payment Due Date" 
            type="date"
            error={errors.due_date}
            {...register('due_date', { required: 'Due date is required' })} 
          />

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-border dark:border-slate-800">
            <Button variant="secondary" size="md" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="md">
              Create Invoice
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
export default Fees
