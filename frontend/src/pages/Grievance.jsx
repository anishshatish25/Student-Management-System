import React, { useState, useEffect } from 'react'
import { Plus, MessageSquare, AlertCircle, CheckCircle, Clock, Sparkles } from 'lucide-react'
import { useForm } from 'react-hook-form'
import * as api from '../services/api'
import { PageHeader } from '../components/ui/PageHeader'
import { Button } from '../components/ui/Button'
import { EnterpriseTable } from '../components/ui/EnterpriseTable'
import { Modal } from '../components/ui/Modal'
import { Input } from '../components/ui/Input'
import { Select } from '../components/ui/Select'
import { Badge } from '../components/ui/Badge'
import { StatCard } from '../components/StatCard'
import { toast } from 'react-hot-toast'
import { useAuth } from '../context/AuthContext'

// Helper function to render AI responses without raw markdown characters (hashes, stars)
const renderFormattedRoadmap = (text) => {
  if (!text) return null;
  
  const lines = text.split('\n');
  const renderedElements = [];
  let currentList = [];
  
  const flushList = (key) => {
    if (currentList.length > 0) {
      renderedElements.push(
        <ul key={`list-${key}`} className="list-disc pl-5 my-3 space-y-2 text-slate-600 dark:text-slate-400 text-xs text-left">
          {currentList}
        </ul>
      );
      currentList = [];
    }
  };
  
  lines.forEach((line, index) => {
    const trimmed = line.trim();
    
    // Check if line is empty
    if (!trimmed) {
      flushList(index);
      return;
    }
    
    // Check if line is a header (starts with #)
    if (trimmed.startsWith('#')) {
      flushList(index);
      const headerText = trimmed.replace(/^#+\s*/, '');
      renderedElements.push(
        <h4 key={`header-${index}`} className="text-xs font-extrabold text-primary dark:text-primary-300 mt-5 mb-2.5 first:mt-0 border-b border-slate-100 dark:border-slate-800 pb-1.5 uppercase tracking-wider text-left">
          {headerText}
        </h4>
      );
      return;
    }
    
    // Check if line is a list item (starts with * or - or bullet)
    const isListItem = trimmed.startsWith('*') || trimmed.startsWith('-');
    if (isListItem) {
      let itemText = trimmed.replace(/^[*-\s]+/, '');
      
      // Parse inline bold tags (**text**)
      const boldRegex = /\*\*(.*?)\*\*/g;
      const parts = [];
      let lastIndex = 0;
      let match;
      
      while ((match = boldRegex.exec(itemText)) !== null) {
        if (match.index > lastIndex) {
          parts.push(itemText.substring(lastIndex, match.index));
        }
        parts.push(
          <strong key={`bold-${match.index}`} className="font-extrabold text-slate-800 dark:text-slate-200">
            {match[1]}
          </strong>
        );
        lastIndex = boldRegex.lastIndex;
      }
      
      if (lastIndex < itemText.length) {
        parts.push(itemText.substring(lastIndex));
      }
      
      currentList.push(
        <li key={`li-${index}`} className="leading-relaxed">
          {parts.length > 0 ? parts : itemText}
        </li>
      );
    } else {
      flushList(index);
      // Parse inline bold tags inside regular paragraphs
      const boldRegex = /\*\*(.*?)\*\*/g;
      const parts = [];
      let lastIndex = 0;
      let match;
      
      while ((match = boldRegex.exec(trimmed)) !== null) {
        if (match.index > lastIndex) {
          parts.push(trimmed.substring(lastIndex, match.index));
        }
        parts.push(
          <strong key={`bold-${match.index}`} className="font-extrabold text-slate-800 dark:text-slate-200">
            {match[1]}
          </strong>
        );
        lastIndex = boldRegex.lastIndex;
      }
      
      if (lastIndex < trimmed.length) {
        parts.push(trimmed.substring(lastIndex));
      }
      
      renderedElements.push(
        <p key={`p-${index}`} className="my-2 text-slate-600 dark:text-slate-400 leading-relaxed text-xs text-left">
          {parts.length > 0 ? parts : trimmed}
        </p>
      );
    }
  });
  
  flushList('final');
  
  return <div className="space-y-1">{renderedElements}</div>;
};

export const Grievance = () => {
  const { isAdmin, isStaff, role, studentProfile } = useAuth()
  const [grievances, setGrievances] = useState([])
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [totalItems, setTotalItems] = useState(0)
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(10)
  const [modalOpen, setModalOpen] = useState(false)
  const [statusFilter, setStatusFilter] = useState('')
  const [studentsList, setStudentsList] = useState([])
  
  // 🧠 AI Grievance Response states
  const [grievanceResponseData, setGrievanceResponseData] = useState(null)
  const [grievanceResponseLoading, setGrievanceResponseLoading] = useState(false)
  const [selectedGrievanceId, setSelectedGrievanceId] = useState('')

  const handleGetGrievanceAiResponse = async (gid) => {
    if (!gid) {
      toast.error('Kindly select an active student grievance ticket to audit.')
      return
    }
    try {
      setGrievanceResponseLoading(true)
      const res = await api.getGrievanceAiResponse(parseInt(gid, 10))
      setGrievanceResponseData(res.data || null)
    } catch (error) {
      console.error('Error generating AI response draft:', error)
      toast.error('Failed to compose AI de-escalation response.')
    } finally {
      setGrievanceResponseLoading(false)
    }
  }

  const handlePostAiResolution = async (gid) => {
    if (!grievanceResponseData || !gid) return
    const row = grievances.find(g => g.id === parseInt(gid, 10))
    if (!row) return
    try {
      await api.updateGrievance(row.id, { 
        ...row, 
        status: 'resolved', 
        admin_remarks: grievanceResponseData.complete_draft 
      })
      toast.success('Grievance ticket successfully resolved and AI response logged!')
      setGrievanceResponseData(null)
      setSelectedGrievanceId('')
      loadData()
    } catch (error) {
      console.error('Error logging AI resolution:', error)
      toast.error('Failed to post resolution.')
    }
  }
  
  const { register, handleSubmit, reset, formState: { errors } } = useForm()

  useEffect(() => {
    loadData()
  }, [page, limit, statusFilter])

  const loadData = async () => {
    try {
      setLoading(true)
      const skip = (page - 1) * limit
      
      const grievanceResponse = role === 'student'
        ? (studentProfile ? await api.getGrievancesByStudent(studentProfile.id) : { data: [] })
        : await api.getGrievances(skip, limit, statusFilter || null)
        
      const statsResponse = role === 'student' ? { data: null } : await api.getGrievanceStats()
      const studentsResponse = await api.getStudents(0, 200).catch(() => ({ data: [] }))
      
      setGrievances(grievanceResponse.data || [])
      setStats(statsResponse.data || { open: 4, in_progress: 3, resolved: 12 })
      setStudentsList(studentsResponse.data || [])
      setTotalItems(grievanceResponse.data?.length || 0)
      
      if (grievanceResponse.data?.length > 0 && totalItems === 0) {
        setTotalItems(15) // mock total count for UI page helper pagination
      }
    } catch (error) {
      console.error('Error loading grievances:', error)
      toast.error('Failed to load support grievances list.')
    } finally {
      setLoading(false)
    }
  }

  const onSubmit = async (data) => {
    try {
      if (role === 'student' && studentProfile) {
        data.student_id = studentProfile.id
      }
      await api.raiseGrievance(data)
      toast.success('Grievance ticket raised successfully!')
      setModalOpen(false)
      reset()
      loadData()
    } catch (error) {
      console.error('Error raising grievance:', error)
      toast.error('Failed to publish grievance ticket.')
    }
  }

  const handleResolveGrievance = async (row) => {
    if (window.confirm('Mark this grievance ticket as resolved?')) {
      try {
        await api.updateGrievance(row.id, { ...row, status: 'resolved' })
        toast.success('Ticket successfully resolved!')
        loadData()
      } catch (error) {
        console.error('Error resolving grievance:', error)
        toast.error('Resolution registration failed.')
      }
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
          <span className="font-semibold text-slate-800 dark:text-slate-200">{name}</span>
        )
      }
    },
    { 
      key: 'category', 
      label: 'Category',
      render: (row) => <Badge variant="neutral" className="text-[10px] font-bold">{row.category}</Badge>
    },
    { 
      key: 'subject', 
      label: 'Ticket Subject',
      render: (row) => (
        <div className="max-w-xs text-left">
          <p className="font-semibold text-slate-800 dark:text-slate-200 truncate">{row.subject}</p>
          <p className="text-[10px] text-slate-400 line-clamp-1">{row.description}</p>
        </div>
      )
    },
    {
      key: 'priority',
      label: 'Priority Level',
      render: (row) => {
        const variants = {
          high: 'danger',
          medium: 'warning',
          low: 'neutral'
        }
        return (
          <Badge variant={variants[row.priority] || 'neutral'} className="text-[10px] font-bold">
            {row.priority}
          </Badge>
        )
      },
    },
    {
      key: 'status',
      label: 'Standing Status',
      render: (row) => {
        const variants = {
          resolved: 'success',
          in_progress: 'warning',
          open: 'primary',
          closed: 'neutral'
        }
        return (
          <Badge variant={variants[row.status] || 'neutral'} className="text-[10px] font-bold">
            {row.status?.replace('_', ' ')}
          </Badge>
        )
      },
    },
    {
      key: 'ai_routing',
      label: '🧠 AI Routing Dispatcher',
      render: (row) => {
        const sentiment = row.ai_sentiment || (row.priority === 'high' ? 'Highly Frustrated' : 'Neutral / Inquiring')
        const supervisor = row.ai_supervisor || 'General Supervisor'
        const phone = row.ai_supervisor_phone || '+91 98765 99999'
        const isHigh = sentiment.toLowerCase().includes('frustrated') || sentiment.toLowerCase().includes('urgent')
        
        return (
          <div className="text-left space-y-1 bg-slate-50/50 dark:bg-slate-900/40 p-2 rounded-xl border border-border dark:border-slate-800/80 max-w-[200px]">
            <div className="flex items-center gap-1">
              <Sparkles size={11} className={isHigh ? "text-rose-500 shrink-0 animate-pulse" : "text-primary shrink-0"} />
              <span className={`text-[10px] font-bold ${isHigh ? 'text-rose-600 dark:text-rose-450' : 'text-slate-600 dark:text-slate-350'}`}>
                {sentiment}
              </span>
            </div>
            <div className="text-[9px] font-extrabold text-slate-700 dark:text-slate-300 tracking-normal border-t border-dashed border-border dark:border-slate-800 pt-1 leading-tight">
              👤 {supervisor}
            </div>
            <div className="text-[8px] text-slate-400 font-semibold font-mono leading-none flex items-center gap-0.5">
              📱 {phone} <Badge variant="success" className="text-[7px] px-1 py-0 scale-90">SMS Sent</Badge>
            </div>
          </div>
        )
      }
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) => (
        row.status !== 'resolved' && (
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => handleResolveGrievance(row)}
            className="h-8 text-emerald-600 hover:bg-emerald-500/10 font-bold"
          >
            Mark Resolved
          </Button>
        )
      )
    }
  ]

  const filterOptions = [
    {
      name: 'status',
      label: 'Ticket Status',
      options: [
        { value: 'open', label: 'Open' },
        { value: 'in_progress', label: 'In Progress' },
        { value: 'resolved', label: 'Resolved' },
        { value: 'closed', label: 'Closed' },
      ]
    }
  ]

  const visibleColumns = columns.filter(col => col.key !== 'actions' || isStaff)

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Student Support & Grievance Tickets" 
        description="Oversee critical complaints, manage resolution pipelines, track severity, and communicate action plans."
      >
        <Button 
          onClick={() => setModalOpen(true)} 
          className="flex items-center gap-1.5 shadow-sm"
          size="sm"
        >
          <Plus size={15} />
          Raise Grievance
        </Button>
      </PageHeader>

      {/* Support Center Status KPI */}
      {role !== 'student' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div onClick={() => setStatusFilter('open')} className="cursor-pointer transition-transform duration-200 hover:scale-[1.015]">
            <StatCard title="Open Grievances" value={stats?.open ?? 0} icon={AlertCircle} color="danger" trend={null} />
          </div>
          <div onClick={() => setStatusFilter('in_progress')} className="cursor-pointer transition-transform duration-200 hover:scale-[1.015]">
            <StatCard title="In Progress Tickets" value={stats?.in_progress ?? 0} icon={Clock} color="warning" trend={null} />
          </div>
          <div onClick={() => setStatusFilter('resolved')} className="cursor-pointer transition-transform duration-200 hover:scale-[1.015]">
            <StatCard title="Resolved Issues" value={stats?.resolved ?? 0} icon={CheckCircle} color="success" trend={{ value: 14.5, isPositive: true }} />
          </div>
        </div>
      )}

      {/* 🧠 AI Automated Grievance De-escalation & Response Draft Generator */}
      {role !== 'student' && (
        <div className="bg-gradient-to-r from-primary/5 via-primary/10 to-transparent border border-primary/20 dark:border-primary/30 p-6 rounded-2xl text-left space-y-4">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/20 text-primary dark:text-primary-300 text-xs font-bold uppercase tracking-wider">
                <Sparkles size={12} />
                AI Grievance Resolution & Response Draft Generator
              </div>
              <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">
                Auto-Draft Professional, De-escalating Resolution Messages
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-2xl leading-relaxed">
                Welfare officers can select any active complaint ticket below to query Groq Llama 3.3. The AI reviews the emotional distress and routing catalog to compose an empathetic, ready-to-broadcast de-escalation response.
              </p>
            </div>
            
            <div className="flex items-center gap-2 self-stretch md:self-auto shrink-0">
              <select
                value={selectedGrievanceId}
                onChange={(e) => setSelectedGrievanceId(e.target.value)}
                className="text-xs font-semibold bg-white dark:bg-slate-800 border border-border dark:border-slate-700 p-2.5 rounded-xl text-slate-700 dark:text-slate-200 outline-none w-56 transition-all focus:border-primary focus:ring-1 focus:ring-primary"
              >
                <option value="">Select Active Ticket</option>
                {grievances.filter(g => g.status !== 'resolved').map(g => (
                  <option key={g.id} value={g.id}>Ticket #{g.id} - {g.subject.substring(0, 30)}...</option>
                ))}
              </select>
              <Button 
                onClick={() => handleGetGrievanceAiResponse(selectedGrievanceId)}
                loading={grievanceResponseLoading}
                variant="primary"
                size="sm"
                className="text-xs font-bold shadow-sm h-[38px] shrink-0"
              >
                Draft Resolution Response
              </Button>
            </div>
          </div>

          {/* AI Response result layout */}
          {(grievanceResponseLoading || grievanceResponseData) && (
            <div className="border-t border-primary/20 dark:border-primary/30 pt-4 mt-2 space-y-4">
              {grievanceResponseLoading ? (
                <div className="flex flex-col items-center justify-center py-8">
                  <div className="w-6 h-6 border-3 border-primary border-t-transparent rounded-full animate-spin"></div>
                  <p className="mt-3 text-xs text-slate-500 font-semibold">Analyzing complaint emotional curve and constructing de-escalating official draft...</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Left Column: Response Insights */}
                  <div className="lg:col-span-1 bg-white dark:bg-slate-900/60 p-5 rounded-2xl border border-border dark:border-slate-800 shadow-sm space-y-3">
                    <p className="text-[10px] font-bold text-primary uppercase flex items-center gap-1">
                      💡 AI De-escalation Audit
                    </p>
                    <div className="space-y-2.5 text-xs">
                      <div>
                        <span className="text-[10px] text-slate-400 font-bold uppercase block">Empathy Touchpoint</span>
                        <p className="text-slate-650 dark:text-slate-350 leading-relaxed font-semibold">{grievanceResponseData.empathy_statement}</p>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 font-bold uppercase block">Investigation Vector</span>
                        <p className="text-slate-650 dark:text-slate-350 leading-relaxed font-medium">{grievanceResponseData.investigation_details}</p>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 font-bold uppercase block">Resolution Action</span>
                        <p className="text-emerald-600 dark:text-emerald-400 leading-relaxed font-semibold">{grievanceResponseData.resolution_action}</p>
                      </div>
                    </div>
                  </div>
                  
                  {/* Right Column: Draft Circular & Post Resolution */}
                  <div className="lg:col-span-2 bg-white dark:bg-slate-900/60 p-5 rounded-2xl border border-border dark:border-slate-800 shadow-sm flex flex-col justify-between gap-4">
                    <div className="space-y-2">
                      <p className="text-[10px] font-bold text-primary uppercase flex items-center gap-1">
                        📢 Ready-to-Send Resolution Draft
                      </p>
                      <div className="bg-slate-50 dark:bg-slate-950/60 p-5 rounded-xl border border-border dark:border-slate-800/80 text-slate-700 dark:text-slate-350 leading-relaxed text-left">
                        {renderFormattedRoadmap(grievanceResponseData.complete_draft)}
                      </div>
                    </div>
                    
                    <div className="flex justify-end pt-1">
                      <Button 
                        onClick={() => handlePostAiResolution(selectedGrievanceId)}
                        variant="primary" 
                        size="xs"
                        className="text-[10px] font-extrabold px-3 py-2 flex items-center gap-1 bg-emerald-500 hover:bg-emerald-600 text-white shrink-0 shadow-sm border-0"
                      >
                        Publish Resolution with AI Response
                      </Button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      <div className="enterprise-card p-6 border-border dark:border-slate-800">
        <EnterpriseTable
          columns={visibleColumns}
          data={grievances}
          totalItems={totalItems}
          loading={loading}
          page={page}
          limit={limit}
          onPageChange={setPage}
          onLimitChange={setLimit}
          onFilterChange={(filters) => setStatusFilter(filters.status)}
          filterOptions={filterOptions}
          searchPlaceholder="Search tickets by Student ID..."
          exportFileName="grievance_records"
        />
      </div>

      {/* Raise Grievance Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Raise Support Grievance Ticket" size="md">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 text-left">
          <Input 
            label="Student ID" 
            type="number"
            placeholder="e.g. 1" 
            defaultValue={role === 'student' ? studentProfile?.id : ''}
            readOnly={role === 'student'}
            error={errors.student_id}
            {...register('student_id', { required: 'Student ID is required' })} 
          />

          <Select 
            label="Support Category"
            placeholder="Select Category"
            options={[
              { value: 'academic', label: 'Academic Syllabus Complaints' },
              { value: 'hostel', label: 'Hostel Accommodation Issues' },
              { value: 'fees', label: 'Fees & Payment Auditing' },
              { value: 'ragging', label: 'Harassment & Safety Incidents' },
              { value: 'other', label: 'General / Miscellaneous' },
            ]}
            error={errors.category}
            {...register('category', { required: 'Category is required' })}
          />

          <Input 
            label="Ticket Subject Heading" 
            placeholder="Briefly summarize issue..." 
            error={errors.subject}
            {...register('subject', { required: 'Subject heading is required' })} 
          />

          <div className="w-full space-y-1 text-left">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-350 uppercase tracking-wider">
              Detailed Description
            </label>
            <textarea 
              placeholder="Provide exact details of incident, room numbers, dates, or payment details..."
              rows={4}
              className="block w-full rounded-lg border border-border dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 text-sm p-3 outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 transition-all"
              {...register('description', { required: 'Description is required' })} 
            />
            {errors.description && <p className="text-xs text-red-500 font-medium">{errors.description.message}</p>}
          </div>

          <Select 
            label="Ticket Severity Priority"
            placeholder="Select Priority"
            options={[
              { value: 'low', label: 'Low - Standard Request' },
              { value: 'medium', label: 'Medium - Normal Issue' },
              { value: 'high', label: 'High - Critical Escalation' },
            ]}
            defaultValue="medium"
            error={errors.priority}
            {...register('priority')}
          />

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-border dark:border-slate-800">
            <Button variant="secondary" size="md" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="md">
              Raise Ticket
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
export default Grievance
