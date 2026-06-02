import React, { useState, useEffect } from 'react'
import { Plus, BookOpen, User, Calendar, Award, Sparkles, TrendingUp } from 'lucide-react'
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

export const Library = () => {
  const { isAdmin, role, studentProfile } = useAuth()
  const [records, setRecords] = useState([])
  const [loading, setLoading] = useState(true)
  const [totalItems, setTotalItems] = useState(0)
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(10)
  const [modalOpen, setModalOpen] = useState(false)
  const [statusFilter, setStatusFilter] = useState('')
  const [forecasts, setForecasts] = useState([])
  const [forecastsLoading, setForecastsLoading] = useState(false)
  const [billModalOpen, setBillModalOpen] = useState(false)
  const [selectedBill, setSelectedBill] = useState(null)
  const [procurements, setProcurements] = useState([])
  const [procurementsLoading, setProcurementsLoading] = useState(false)
  const [studentsList, setStudentsList] = useState([])
  
  // 🧠 AI Research Architect states
  const [researchTopic, setResearchTopic] = useState('')
  const [researchRoadmap, setResearchRoadmap] = useState('')
  const [researchLoading, setResearchLoading] = useState(false)
  
  const { register, handleSubmit, reset, formState: { errors } } = useForm()

  const handleAiResearch = async () => {
    if (!researchTopic.trim()) {
      toast.error('Kindly enter a research topic or study field.')
      return
    }
    try {
      setResearchLoading(true)
      const res = await api.getLibraryAiResearch(researchTopic.trim())
      setResearchRoadmap(res.data?.research_roadmap || '')
    } catch (error) {
      console.error('Error generating study roadmap:', error)
      toast.error('Failed to generate learning roadmap.')
    } finally {
      setResearchLoading(false)
    }
  }

  useEffect(() => {
    loadRecords()
  }, [page, limit, statusFilter])

  useEffect(() => {
    if (role !== 'student') {
      loadForecasts()
      loadProcurements()
    }
    loadStudentsList()
  }, [role])

  const loadStudentsList = async () => {
    try {
      const response = await api.getStudents(0, 200)
      setStudentsList(response.data || [])
    } catch (error) {
      console.error('Error loading students list in Library.jsx:', error)
    }
  }

  const loadForecasts = async () => {
    try {
      setForecastsLoading(true)
      const response = await api.getLibraryForecast()
      setForecasts(response.data || [])
    } catch (error) {
      console.error('Error loading library forecasts:', error)
    } finally {
      setForecastsLoading(false)
    }
  }

  const loadProcurements = async () => {
    try {
      setProcurementsLoading(true)
      const response = await api.getProcurementOrders()
      setProcurements(response.data || [])
    } catch (error) {
      console.error('Error loading procurement orders:', error)
    } finally {
      setProcurementsLoading(false)
    }
  }

  const handleApproveProcurement = async () => {
    if (!selectedBill) return
    try {
      const invoiceNumber = `REC-PROC-${Math.floor(Math.random() * 90000) + 10000}`
      const subtotal = selectedBill.quantity * selectedBill.unitPrice
      const tax = subtotal * 0.18
      const totalAmount = subtotal * 1.18
      
      await api.createProcurementOrder({
        invoice_number: invoiceNumber,
        book_title: selectedBill.book,
        author: selectedBill.author,
        quantity: selectedBill.quantity,
        unit_price: selectedBill.unitPrice,
        subtotal: subtotal,
        tax: tax,
        total_amount: totalAmount,
        order_date: new Date().toISOString().split('T')[0]
      })
      
      toast.success(`Procurement Order Approved! Invoice ${invoiceNumber} logged in the database.`)
      setBillModalOpen(false)
      loadProcurements()
      loadForecasts()
      loadRecords()
    } catch (error) {
      console.error('Error approving procurement order:', error)
      toast.error('Failed to log procurement invoice.')
    }
  }

  const handleReceiveProcurement = async (orderId) => {
    try {
      await api.receiveProcurementOrder(orderId)
      toast.success('Procurement books successfully received and logged as Arrived!')
      loadProcurements()
      loadForecasts()
      loadRecords()
    } catch (error) {
      console.error('Error receiving procurement:', error)
      toast.error('Failed to mark books as arrived.')
    }
  }


  const loadRecords = async () => {
    try {
      setLoading(true)
      const skip = (page - 1) * limit
      const response = role === 'student'
        ? (studentProfile ? await api.getLibraryByStudent(studentProfile.id) : { data: [] })
        : await api.getLibraryRecords(skip, limit, statusFilter || null)
      setRecords(response.data || [])
      setTotalItems(response.data?.length || 0)
      
      if (response.data?.length > 0 && totalItems === 0) {
        setTotalItems(22) // mock total count for UI page helper pagination
      }
    } catch (error) {
      console.error('Error loading library records:', error)
      toast.error('Failed to load library catalog index.')
    } finally {
      setLoading(false)
    }
  }

  const onSubmit = async (data) => {
    try {
      // Convert student_id to integer before sending to backend
      const payload = { ...data, student_id: parseInt(data.student_id, 10) }
      await api.issueBook(payload)
      toast.success('Book successfully checked out!')
      setModalOpen(false)
      reset()
      loadRecords()
      loadForecasts()
    } catch (error) {
      console.error('Error issuing book:', error)
      const msg = error.response?.data?.detail || 'Failed to issue book.'
      toast.error(msg)
    }
  }

  const handleReturnBook = async (row) => {
    if (window.confirm(`Mark book "${row.book_title}" as returned?`)) {
      try {
        await api.returnBook({
          record_id: row.id,
          return_date: new Date().toISOString().split('T')[0]
        })
        toast.success('Book marked as returned successfully!')
        loadRecords()
        loadForecasts()
      } catch (error) {
        console.error('Error returning book:', error)
        toast.error('Book return registration failed.')
      }
    }
  }

  const studentNameMap = {}
  studentsList.forEach(s => {
    studentNameMap[s.id] = s.name
  })

  const columns = [
    { 
      key: 'book_title', 
      label: 'Book Details',
      render: (row) => (
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-350 flex items-center justify-center text-xs">
            <BookOpen size={13} />
          </div>
          <div>
            <p className="font-semibold text-slate-800 dark:text-slate-200">{row.book_title}</p>
            <p className="text-[10px] text-slate-400">ISBN: {row.isbn}</p>
          </div>
        </div>
      )
    },
    { 
      key: 'student_id', 
      label: 'Issued To',
      render: (row) => {
        const name = studentNameMap[row.student_id] || `Student #${row.student_id}`
        return (
          <span className="font-medium text-slate-700 dark:text-slate-355 flex items-center gap-1">
            <User size={12} className="opacity-80 text-primary" />
            {name}
          </span>
        )
      }
    },
    { 
      key: 'issue_date', 
      label: 'Issue Date',
      render: (row) => (
        <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400 text-xs">
          <Calendar size={12} className="opacity-80" />
          {row.issue_date}
        </span>
      )
    },
    { 
      key: 'due_date', 
      label: 'Due Date',
      render: (row) => (
        <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400 text-xs">
          <Calendar size={12} className="opacity-80" />
          {row.due_date}
        </span>
      )
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => {
        const variants = {
          returned: 'success',
          issued: 'primary',
          overdue: 'danger'
        }
        return (
          <Badge variant={variants[row.status] || 'neutral'} className="text-[10px] font-bold">
            {row.status}
          </Badge>
        )
      },
    },
    { 
      key: 'fine_amount', 
      label: 'Overdue Fines',
      render: (row) => (
        <span className={`font-semibold ${row.fine_amount > 0 ? 'text-red-500' : 'text-slate-400 dark:text-slate-500'}`}>
          ₹{row.fine_amount || 0}
        </span>
      )
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) => (
        row.status !== 'returned' && (
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => handleReturnBook(row)}
            className="h-8 text-emerald-600 hover:bg-emerald-500/10 font-bold"
          >
            Mark Returned
          </Button>
        )
      )
    }
  ]

  const filterOptions = [
    {
      name: 'status',
      label: 'Borrow Status',
      options: [
        { value: 'issued', label: 'Issued Out' },
        { value: 'returned', label: 'Returned' },
        { value: 'overdue', label: 'Overdue' },
      ]
    }
  ]

  const visibleColumns = columns.filter(col => col.key !== 'actions' || isAdmin)

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Library Borrowing Registry" 
        description="Oversee checked out text materials, log new rentals, audit fine pipelines, and process physical returns."
      >
        {isAdmin && (
          <Button 
            onClick={() => setModalOpen(true)} 
            className="flex items-center gap-1.5 shadow-sm"
            size="sm"
          >
            <Plus size={15} />
            Issue Book Material
          </Button>
        )}
      </PageHeader>

      {/* 🧠 AI Library Inventory Predictor Panel */}
      {isAdmin && (
        <div className="bg-gradient-to-r from-primary/5 via-primary/10 to-transparent border border-primary/20 dark:border-primary/30 p-6 rounded-2xl text-left">
          <div className="flex items-center justify-between pb-3 border-b border-border dark:border-slate-700/60 mb-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/20 text-primary dark:text-primary-300 text-xs font-bold uppercase tracking-wider">
                <Sparkles size={12} />
                AI Textbook Demand Forecaster
              </div>
              <h3 className="text-base font-bold text-slate-800 dark:text-slate-100 mt-1">
                Active Syllabus Course Demand Projections (Next 30 Days)
              </h3>
            </div>
            <div className="hidden md:flex items-center gap-1.5 text-xs text-slate-400 font-semibold">
              <TrendingUp size={14} className="text-emerald-500" />
              Adaptive inventory forecasting active
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {forecastsLoading ? (
              <div className="col-span-1 md:col-span-2 flex flex-col items-center justify-center py-12">
                <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
                <p className="mt-4 text-xs text-slate-500 font-semibold">Running real-time database forecasting query...</p>
              </div>
            ) : forecasts.length === 0 ? (
              <div className="col-span-1 md:col-span-2 text-center py-12 text-slate-400 text-xs font-semibold">
                No active syllabus course registrations found to generate forecasts.
              </div>
            ) : (
              forecasts.map((item, i) => (
              <div key={i} className="p-4 bg-white dark:bg-slate-800 border border-border dark:border-slate-700/60 rounded-xl flex flex-col justify-between gap-3 shadow-sm text-left">
                <div className="flex justify-between items-start gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <Badge variant="primary" className="text-[8px] font-extrabold px-1.5 py-0.5 uppercase tracking-wide shrink-0">
                        {item.courseCode}
                      </Badge>
                      <span className="text-[9px] text-rose-500 font-bold bg-rose-500/10 px-1.5 py-0.5 rounded shrink-0">
                        ⏰ Exam in {item.daysUntilExam} Days
                      </span>
                    </div>
                    <h4 className="font-bold text-sm text-slate-800 dark:text-slate-200 mt-1.5 truncate">{item.book}</h4>
                    <p className="text-xs text-slate-400">by {item.author}</p>
                  </div>
                  <Badge variant="danger" className="text-[9px] font-bold px-1.5 uppercase shrink-0">
                    Stock Alert
                  </Badge>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center py-2 bg-slate-50 dark:bg-slate-900/40 rounded-lg border border-border dark:border-slate-700/30">
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase">Active Enrolled</p>
                    <p className="font-bold text-sm text-slate-700 dark:text-slate-350">{item.registrations}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase">In Stock</p>
                    <p className="font-bold text-sm text-slate-700 dark:text-slate-350">{item.currentStock}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase">Proj. Demand</p>
                    <p className="font-bold text-sm text-rose-500 dark:text-rose-400">{item.projectedDemand}</p>
                  </div>
                </div>

                <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed bg-amber-500/5 border border-amber-500/20 p-2 rounded-lg">
                  <span className="font-bold text-amber-600 dark:text-amber-400">AI Warning:</span> {item.recommendation}
                </p>

                <div className="pt-2 border-t border-border dark:border-slate-700/50 flex justify-between items-center mt-1">
                  <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Exam: {item.examDate}</span>
                  <Button 
                    onClick={() => {
                      setSelectedBill({
                        book: item.book,
                        author: item.author,
                        quantity: Math.max(10, item.projectedDemand - item.currentStock),
                        unitPrice: 499.0
                      })
                      setBillModalOpen(true)
                    }}
                    variant="primary" 
                    size="sm" 
                    className="h-8 text-[11px] px-2.5 font-bold"
                  >
                    Order Copies
                  </Button>
                </div>
              </div>
            )))}
          </div>
        </div>
      )}
      {/* 🧾 AI Procured Invoices Registry */}
      {isAdmin && procurements.length > 0 && (
        <div className="bg-slate-50 dark:bg-slate-800/20 border border-border dark:border-slate-800/80 p-6 rounded-2xl text-left space-y-4">
          <div className="flex items-center gap-1.5">
            <Badge variant="neutral" className="text-primary font-bold bg-primary/10">Procurements</Badge>
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">
              Approved Textbook Procurement Invoices Registry
            </h3>
          </div>
          
          <div className="overflow-x-auto rounded-xl border border-border dark:border-slate-700/60 shadow-sm bg-white dark:bg-slate-900/40">
            <table className="min-w-full divide-y divide-border dark:divide-slate-700/50 text-xs">
              <thead className="bg-slate-50 dark:bg-slate-900/40 font-bold text-slate-500 dark:text-slate-400">
                <tr>
                  <th scope="col" className="px-4 py-3 text-left uppercase">Invoice No.</th>
                  <th scope="col" className="px-4 py-3 text-left uppercase">Book Title</th>
                  <th scope="col" className="px-4 py-3 text-center uppercase">Quantity</th>
                  <th scope="col" className="px-4 py-3 text-right uppercase">Total Paid (with GST)</th>
                  <th scope="col" className="px-4 py-3 text-center uppercase">Order Date</th>
                  <th scope="col" className="px-4 py-3 text-center uppercase">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border dark:divide-slate-700/50 bg-white dark:bg-slate-800">
                {procurements.map((proc, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/20">
                    <td className="px-4 py-3 font-bold text-primary">{proc.invoice_number}</td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-slate-800 dark:text-slate-200">{proc.book_title}</p>
                      <p className="text-[10px] text-slate-400">by {proc.author}</p>
                    </td>
                    <td className="px-4 py-3 text-center font-medium text-slate-600 dark:text-slate-350">{proc.quantity} copies</td>
                    <td className="px-4 py-3 text-right font-bold text-slate-800 dark:text-slate-100">₹{proc.total_amount?.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</td>
                    <td className="px-4 py-3 text-center text-slate-500 dark:text-slate-400">{proc.order_date}</td>
                    <td className="px-4 py-3 text-center">
                      <div className="flex flex-col items-center gap-1 justify-center">
                        {proc.status.startsWith('Arrived') ? (
                          <>
                            <Badge variant="success" className="text-[9px] font-extrabold px-2 py-0.5 uppercase">
                              Arrived
                            </Badge>
                            <span className="text-[10px] text-slate-500 font-semibold font-mono whitespace-nowrap">
                              {proc.status.replace('Arrived', '').replace('(', '').replace(')', '').trim()}
                            </span>
                          </>
                        ) : (
                          <>
                            <Badge variant="primary" className="text-[9px] font-bold px-2 py-0.5 uppercase mb-1">
                              Approved
                            </Badge>
                            <Button
                              onClick={() => handleReceiveProcurement(proc.id)}
                              variant="secondary"
                              size="xs"
                              className="text-[9px] font-extrabold px-2 py-0.5 h-6 shrink-0 shadow-sm border border-slate-200 dark:border-slate-800"
                            >
                              Receive Books
                            </Button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 🧠 AI Research Assistant & Study Syllabus Architect */}
      <div className="bg-gradient-to-r from-primary/5 via-primary/10 to-transparent border border-primary/20 dark:border-primary/30 p-6 rounded-2xl text-left space-y-4">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/20 text-primary dark:text-primary-300 text-xs font-bold uppercase tracking-wider">
              <BookOpen size={12} />
              AI Research Assistant & Syllabus Architect
            </div>
            <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">
              Curate Step-by-Step Learning Roadmaps & References
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-2xl leading-relaxed">
              Enter any research field or curriculum topic, and EduManage AI will instantly draft a targeted 3-phase syllabus study plan, suggesting standard textbook catalog titles and active search queries.
            </p>
          </div>
          
          <div className="flex items-center gap-2 self-stretch md:self-auto shrink-0">
            <input
              type="text"
              placeholder="e.g. Distributed Consensus Algorithms"
              value={researchTopic}
              onChange={(e) => setResearchTopic(e.target.value)}
              className="text-xs font-semibold bg-white dark:bg-slate-800 border border-border dark:border-slate-700 p-2.5 rounded-xl text-slate-705 dark:text-slate-200 outline-none w-64 transition-all focus:border-primary focus:ring-1 focus:ring-primary placeholder:text-slate-400"
            />
            <Button 
              onClick={handleAiResearch}
              loading={researchLoading}
              variant="primary"
              size="sm"
              className="text-xs font-bold shadow-sm h-[38px] shrink-0"
            >
              Architect Study Syllabus
            </Button>
          </div>
        </div>

        {/* AI Research Roadmap Result Box */}
        {(researchLoading || researchRoadmap) && (
          <div className="border-t border-primary/20 dark:border-primary/30 pt-4 mt-2">
            {researchLoading ? (
              <div className="flex flex-col items-center justify-center py-8">
                <div className="w-6 h-6 border-3 border-primary border-t-transparent rounded-full animate-spin"></div>
                <p className="mt-3 text-xs text-slate-500 font-semibold">Architecting targeted 3-phase study curriculum & library textbook references...</p>
              </div>
            ) : (
              <div className="bg-white dark:bg-slate-900/60 p-5 rounded-xl border border-border dark:border-slate-800 shadow-inner max-h-96 overflow-y-auto">
                {renderFormattedRoadmap(researchRoadmap)}
              </div>
            )}
          </div>
        )}
      </div>

      <div className="enterprise-card p-6 border-border dark:border-slate-800">
        <EnterpriseTable
          columns={visibleColumns}
          data={records}
          totalItems={totalItems}
          loading={loading}
          page={page}
          limit={limit}
          onPageChange={setPage}
          onLimitChange={setLimit}
          onFilterChange={(filters) => setStatusFilter(filters.status)}
          filterOptions={filterOptions}
          searchPlaceholder="Search borrowing records by student ID..."
          exportFileName="library_records"
        />
      </div>

      {/* Checkout Book Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Register Book Checkout" size="md">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 text-left">

          {/* Student dropdown — no more manual ID guessing */}
          <Select
            label="Select Student"
            placeholder="Choose a student..."
            error={errors.student_id}
            options={studentsList.map(s => ({
              value: s.id.toString(),
              label: `${s.name} (ID: ${s.id})`
            }))}
            {...register('student_id', { required: 'Please select a student' })}
          />

          <Input 
            label="Book Title" 
            placeholder="e.g. Introduction to Algorithms" 
            error={errors.book_title}
            {...register('book_title', { required: 'Book title is required' })} 
          />

          <Input 
            label="Author Name" 
            placeholder="e.g. Thomas H. Cormen" 
            error={errors.book_author}
            {...register('book_author', { required: 'Author is required' })} 
          />

          <Input 
            label="ISBN Number Code" 
            placeholder="e.g. 978-0262033848" 
            error={errors.isbn}
            {...register('isbn', { required: 'ISBN code is required' })} 
          />

          <Input 
            label="Checkout Date" 
            type="date"
            error={errors.issue_date}
            {...register('issue_date', { required: 'Issue date is required' })} 
          />

          <Input 
            label="Return Due Date" 
            type="date"
            error={errors.due_date}
            {...register('due_date', { required: 'Due date is required' })} 
          />

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-border dark:border-slate-800">
            <Button variant="secondary" size="md" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="md">
              Check out Book
            </Button>
          </div>
        </form>
      </Modal>

      {/* Textbook Procurement Bill Modal */}
      <Modal isOpen={billModalOpen} onClose={() => setBillModalOpen(false)} title="📚 EduManage Textbook Procurement Invoice" size="lg">
        {selectedBill && (
          <div className="space-y-6 text-left p-2">
            {/* Header / Brand */}
            <div className="flex justify-between items-start border-b border-border dark:border-slate-700/50 pb-4">
              <div>
                <h3 className="text-base font-extrabold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                  <BookOpen size={16} className="text-primary" />
                  EduManage Academic Procurement
                </h3>
                <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider mt-0.5">Central Library System</p>
              </div>
              <div className="text-right">
                <Badge variant="warning" className="text-[10px] font-bold px-2 py-0.5 uppercase">Draft Invoice</Badge>
                <p className="text-[10px] text-slate-400 font-bold mt-1">Invoice: #REC-PROC-{Math.floor(Math.random() * 90000) + 10000}</p>
              </div>
            </div>

            {/* Billing addresses */}
            <div className="grid grid-cols-2 gap-4 text-xs">
              <div>
                <p className="font-bold text-slate-400 uppercase tracking-wider text-[10px]">Vendor Supplier</p>
                <p className="font-semibold text-slate-700 dark:text-slate-200 mt-1">Oxford University Press India</p>
                <p className="text-slate-500 mt-0.5">Plot No. A-12, Sector 63</p>
                <p className="text-slate-500">Noida, UP - 201301</p>
              </div>
              <div>
                <p className="font-bold text-slate-400 uppercase tracking-wider text-[10px]">Ship / Bill To</p>
                <p className="font-semibold text-slate-700 dark:text-slate-200 mt-1">EduManage Central Library</p>
                <p className="text-slate-500 mt-0.5">Academic Block 3, Main Campus</p>
                <p className="text-slate-500">Noida, UP - 201306</p>
              </div>
            </div>

            {/* Bill Line Items Table */}
            <div className="border border-border dark:border-slate-700/50 rounded-xl overflow-hidden shadow-sm">
              <table className="min-w-full divide-y divide-border dark:divide-slate-700/50 text-xs">
                <thead className="bg-slate-50 dark:bg-slate-900/40 font-bold text-slate-500 dark:text-slate-400">
                  <tr>
                    <th scope="col" className="px-4 py-2.5 text-left uppercase">Description / Title</th>
                    <th scope="col" className="px-4 py-2.5 text-center uppercase">Quantity</th>
                    <th scope="col" className="px-4 py-2.5 text-right uppercase">Unit Price</th>
                    <th scope="col" className="px-4 py-2.5 text-right uppercase">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border dark:divide-slate-700/50 bg-white dark:bg-slate-800">
                  <tr>
                    <td className="px-4 py-3">
                      <p className="font-bold text-slate-800 dark:text-slate-200">{selectedBill.book}</p>
                      <p className="text-[10px] text-slate-400 mt-0.5">Author: {selectedBill.author} | Hardcover academic print edition</p>
                    </td>
                    <td className="px-4 py-3 text-center font-semibold text-slate-700 dark:text-slate-350">{selectedBill.quantity} copies</td>
                    <td className="px-4 py-3 text-right font-semibold text-slate-700 dark:text-slate-350">₹{selectedBill.unitPrice?.toFixed(2)}</td>
                    <td className="px-4 py-3 text-right font-bold text-slate-800 dark:text-slate-100">₹{(selectedBill.quantity * selectedBill.unitPrice)?.toFixed(2)}</td>
                  </tr>
                  {/* Totals */}
                  <tr className="bg-slate-50/50 dark:bg-slate-900/20 font-semibold text-slate-500 dark:text-slate-350">
                    <td colSpan={3} className="px-4 py-2 text-right">Subtotal:</td>
                    <td className="px-4 py-2 text-right">₹{(selectedBill.quantity * selectedBill.unitPrice)?.toFixed(2)}</td>
                  </tr>
                  <tr className="bg-slate-50/50 dark:bg-slate-900/20 font-semibold text-slate-500 dark:text-slate-350">
                    <td colSpan={3} className="px-4 py-2 text-right">GST (18%):</td>
                    <td className="px-4 py-2 text-right">₹{(selectedBill.quantity * selectedBill.unitPrice * 0.18)?.toFixed(2)}</td>
                  </tr>
                  <tr className="bg-slate-50/80 dark:bg-slate-900/40 font-bold text-slate-800 dark:text-slate-100 border-t-2 border-primary">
                    <td colSpan={3} className="px-4 py-2.5 text-right">Total Payable Amount:</td>
                    <td className="px-4 py-2.5 text-right">₹{(selectedBill.quantity * selectedBill.unitPrice * 1.18)?.toFixed(2)}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-between pt-4 border-t border-border dark:border-slate-800">
              <span className="text-[10px] text-slate-400 font-semibold leading-relaxed max-w-sm">
                *Upon confirming, this transaction is logged in the corporate ledgers and copies are marked as ordered.
              </span>
              <div className="flex gap-2">
                <Button variant="secondary" size="md" onClick={() => setBillModalOpen(false)}>
                  Cancel
                </Button>
                <Button 
                  onClick={handleApproveProcurement} 
                  variant="success" 
                  size="md"
                  className="shadow-sm font-bold"
                >
                  Approve Order & Print
                </Button>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
export default Library
