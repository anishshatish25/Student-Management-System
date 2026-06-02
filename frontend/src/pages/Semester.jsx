import React, { useState, useEffect } from 'react'
import { Plus, BookOpen, GraduationCap, Award } from 'lucide-react'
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

export const Semester = () => {
  const { isAdmin, role, studentProfile } = useAuth()
  const [semesters, setSemesters] = useState([])
  const [loading, setLoading] = useState(true)
  const [totalItems, setTotalItems] = useState(0)
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(10)
  const [modalOpen, setModalOpen] = useState(false)
  const [yearFilter, setYearFilter] = useState('')
  const [studentsList, setStudentsList] = useState([])
  
  // 🧠 AI Semester Advisor states
  const [advisorReport, setAdvisorReport] = useState('')
  const [advisorLoading, setAdvisorLoading] = useState(false)
  const [targetStudentId, setTargetStudentId] = useState('')
  
  const { register, handleSubmit, reset, formState: { errors } } = useForm()

  useEffect(() => {
    loadSemesters()
  }, [page, limit, yearFilter])

  useEffect(() => {
    if (role === 'student' && studentProfile?.id) {
      loadAdvisorReport(studentProfile.id)
    }
  }, [role, studentProfile])

  const loadAdvisorReport = async (sid) => {
    if (!sid) {
      toast.error('Kindly input or select a Student ID for academic audit.')
      return
    }
    try {
      setAdvisorLoading(true)
      const res = await api.getSemesterAiAdvisor(parseInt(sid, 10))
      setAdvisorReport(res.data?.advisor_report || '')
    } catch (error) {
      console.error('Error generating AI strategic planning audit:', error)
      toast.error('Academic strategies projection failed.')
    } finally {
      setAdvisorLoading(false)
    }
  }

  const loadSemesters = async () => {
    try {
      setLoading(true)
      const skip = (page - 1) * limit
      
      const semestersRes = role === 'student'
        ? (studentProfile ? await api.getSemestersByStudent(studentProfile.id) : { data: [] })
        : await api.getSemesters(skip, limit, yearFilter || null)
        
      const studentsRes = await api.getStudents(0, 200).catch(() => ({ data: [] }))
      
      setSemesters(semestersRes.data || [])
      setStudentsList(studentsRes.data || [])
      setTotalItems(semestersRes.data?.length || 0)
      
      if (semestersRes.data?.length > 0 && totalItems === 0) {
        setTotalItems(15) // mock count for UI page helper pagination
      }
    } catch (error) {
      console.error('Error loading semesters:', error)
      toast.error('Failed to load academic semester records.')
    } finally {
      setLoading(false)
    }
  }

  const onSubmit = async (data) => {
    try {
      await api.createSemester(data)
      toast.success('Semester performance registry captured!')
      setModalOpen(false)
      reset()
      loadSemesters()
    } catch (error) {
      console.error('Error creating semester:', error)
      toast.error('Failed to save semester result.')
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
      key: 'semester_number', 
      label: 'Semester Term',
      render: (row) => <Badge variant="primary" className="text-[10px] font-bold">Term {row.semester_number}</Badge>
    },
    { 
      key: 'academic_year', 
      label: 'Academic Year',
      render: (row) => <span className="font-medium text-slate-600 dark:text-slate-400">{row.academic_year}</span>
    },
    { 
      key: 'cgpa', 
      label: 'CGPA Grade',
      render: (row) => (
        <span className="inline-flex items-center gap-1 font-bold text-slate-855 dark:text-slate-100">
          <GraduationCap size={14} className="text-primary" />
          {row.cgpa?.toFixed(2) || '0.00'}
        </span>
      )
    },
    { 
      key: 'sgpa', 
      label: 'SGPA Grade',
      render: (row) => (
        <span className="inline-flex items-center gap-1 font-bold text-slate-700 dark:text-slate-300">
          <Award size={14} className="text-amber-500" />
          {row.sgpa?.toFixed(2) || '0.00'}
        </span>
      )
    },
    {
      key: 'result',
      label: 'Standing Result',
      render: (row) => {
        const variants = {
          pass: 'success',
          fail: 'danger',
          pending: 'warning'
        }
        return (
          <Badge variant={variants[row.result] || 'neutral'} className="text-[10px] font-bold">
            {row.result}
          </Badge>
        )
      },
    },
    { 
      key: 'backlog_count', 
      label: 'Backlog Load',
      render: (row) => (
        <span className={`font-semibold ${row.backlog_count > 0 ? 'text-red-500' : 'text-slate-400 dark:text-slate-500'}`}>
          {row.backlog_count || 0} Backlogs
        </span>
      )
    },
  ]

  const filterOptions = [
    {
      name: 'academic_year',
      label: 'Academic Year',
      options: [
        { value: '2024-25', label: '2024-25 Term' },
        { value: '2023-24', label: '2023-24 Term' },
        { value: '2022-23', label: '2022-23 Term' },
      ]
    }
  ]

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Semester Grade Registry" 
        description="Verify SGPA indicators, audit accumulated CGPA grade standing, log backlogs, and track status results."
      >
        {isAdmin && (
          <Button 
            onClick={() => setModalOpen(true)} 
            className="flex items-center gap-1.5 shadow-sm"
            size="sm"
          >
            <Plus size={15} />
            Record Term GPA
          </Button>
        )}
      </PageHeader>

      {/* 🧠 AI Semester Advisor & GPA Forecaster */}
      <div className="bg-gradient-to-r from-primary/5 via-primary/10 to-transparent border border-primary/20 dark:border-primary/30 p-6 rounded-2xl text-left space-y-4">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/20 text-primary dark:text-primary-300 text-xs font-bold uppercase tracking-wider">
              <Award size={12} />
              AI Academic Strategy & GPA Projection Advisor
            </div>
            <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">
              GPA Curve Forecasting & Strategic Study Roadmap
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-2xl leading-relaxed">
              EduManage AI models historical SGPA/CGPA performance curves, credit allocation workloads, and backlogs to generate strategic GPA predictions and tailored semester success roadmaps.
            </p>
          </div>
          
          {/* Admin target student selector deck */}
          {!studentProfile && (
            <div className="flex items-center gap-2 self-stretch md:self-auto shrink-0">
              <select
                value={targetStudentId}
                onChange={(e) => setTargetStudentId(e.target.value)}
                className="text-xs font-semibold bg-white dark:bg-slate-800 border border-border dark:border-slate-700 p-2.5 rounded-xl text-slate-700 dark:text-slate-200 outline-none w-48 transition-all focus:border-primary focus:ring-1 focus:ring-primary"
              >
                <option value="">Select Student to Audit</option>
                {studentsList.map(s => (
                  <option key={s.id} value={s.id}>{s.name} (ID: {s.id})</option>
                ))}
              </select>
              <Button 
                onClick={() => loadAdvisorReport(targetStudentId)}
                loading={advisorLoading}
                variant="primary"
                size="sm"
                className="text-xs font-bold shadow-sm h-[38px]"
              >
                Run Strategic GPA Audit
              </Button>
            </div>
          )}
        </div>

        {/* Advisor Report Result Block */}
        {(advisorLoading || advisorReport) && (
          <div className="border-t border-primary/20 dark:border-primary/30 pt-4 mt-2">
            {advisorLoading ? (
              <div className="flex flex-col items-center justify-center py-8">
                <div className="w-6 h-6 border-3 border-primary border-t-transparent rounded-full animate-spin"></div>
                <p className="mt-3 text-xs text-slate-500 font-semibold">Running GPA projection curves and strategic study planning logs...</p>
              </div>
            ) : (
              <div className="bg-white dark:bg-slate-900/60 p-5 rounded-xl border border-border dark:border-slate-800 shadow-inner max-h-96 overflow-y-auto">
                {renderFormattedRoadmap(advisorReport)}
              </div>
            )}
          </div>
        )}
      </div>

      <div className="enterprise-card p-6 border-border dark:border-slate-800">
        <EnterpriseTable
          columns={columns}
          data={semesters}
          totalItems={totalItems}
          loading={loading}
          page={page}
          limit={limit}
          onPageChange={setPage}
          onLimitChange={setLimit}
          onFilterChange={(filters) => setYearFilter(filters.academic_year)}
          filterOptions={filterOptions}
          searchPlaceholder="Search term performance by student ID..."
          exportFileName="semester_performances"
        />
      </div>

      {/* Add Semester Result Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Record Student Grade Performance" size="md">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 text-left">
          <Input 
            label="Student ID" 
            type="number"
            placeholder="e.g. 1" 
            error={errors.student_id}
            {...register('student_id', { required: 'Student ID is required' })} 
          />

          <Input 
            label="Semester Term Number" 
            type="number"
            placeholder="e.g. 3" 
            error={errors.semester_number}
            {...register('semester_number', { required: 'Semester is required', min: 1, max: 8 })} 
          />

          <Input 
            label="Academic Term Year" 
            placeholder="e.g. 2024-25" 
            error={errors.academic_year}
            {...register('academic_year', { required: 'Academic year is required' })} 
          />

          <div className="grid grid-cols-2 gap-4">
            <Input 
              label="SGPA Grade" 
              type="number"
              step="0.01"
              placeholder="e.g. 8.45" 
              error={errors.sgpa}
              {...register('sgpa')} 
            />

            <Input 
              label="CGPA Grade" 
              type="number"
              step="0.01"
              placeholder="e.g. 8.20" 
              error={errors.cgpa}
              {...register('cgpa')} 
            />
          </div>

          <Select 
            label="Academic Final Result"
            placeholder="Select Status"
            options={[
              { value: 'pass', label: 'Pass Standing' },
              { value: 'fail', label: 'Fail Standing' },
              { value: 'pending', label: 'Pending Evaluation' },
            ]}
            error={errors.result}
            {...register('result', { required: 'Result status is required' })}
          />

          <Input 
            label="Active Backlog Count" 
            type="number"
            placeholder="e.g. 0" 
            error={errors.backlog_count}
            {...register('backlog_count')} 
          />

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-border dark:border-slate-800">
            <Button variant="secondary" size="md" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="md">
              Record Grade
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
export default Semester
