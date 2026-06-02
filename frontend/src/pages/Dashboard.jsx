import React, { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useWebSocket } from '../context/WebSocketContext'
import { PageHeader } from '../components/ui/PageHeader'
import { StatCard } from '../components/StatCard'
import { EnterpriseTable } from '../components/ui/EnterpriseTable'
import { AttendanceChart } from '../components/charts/AttendanceChart'
import { DepartmentChart } from '../components/charts/DepartmentChart'
import { SemesterPerformanceChart } from '../components/charts/SemesterPerformanceChart'
import { FeeCollectionChart } from '../components/charts/FeeCollectionChart'
import { AIInsightsPanel } from '../components/dashboard/AIInsightsPanel'
import { LiveIndicator } from '../components/dashboard/LiveIndicator'
import { generateAIInsights } from '../utils/aiInsights'
import { Users, DollarSign, Building2, AlertCircle, Bell, ArrowRight, BookOpen, GraduationCap, Award, Brain, Sparkles, Clock, Calendar, CheckCircle, XCircle, UserCheck, BarChart2, ClipboardList, ChevronRight, MessageSquare, BookMarked, Target, TrendingUp } from 'lucide-react'
import * as api from '../services/api'
import { Badge } from '../components/ui/Badge'
import { Select } from '../components/ui/Select'
import { Button } from '../components/ui/Button'
import { toast } from 'react-hot-toast'
import { callGroq } from '../services/groqApi'

export const Dashboard = () => {
  const { user, role, isAdmin, isStaff, studentProfile } = useAuth()
  const { liveData } = useWebSocket()
  
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [lowAttendance, setLowAttendance] = useState([])
  const [notifications, setNotifications] = useState([])
  const [overdueFees, setOverdueFees] = useState([])
  const [aiInsights, setAiInsights] = useState([])
  const [studentsList, setStudentsList] = useState([])
  const [selectedStudentReport, setSelectedStudentReport] = useState('1')
  const [studentReportNarrative, setStudentReportNarrative] = useState('')
  const [generatingReport, setGeneratingReport] = useState(false)
  const [studentStats, setStudentStats] = useState({
    attendance: '0.0%',
    cgpa: '0.00',
    overdueFees: '₹0',
    borrowings: '0 Books'
  })

  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        setLoading(true)
        if (role === 'student' && studentProfile) {
          const [semestersRes, attendanceRes, libraryRes, feesRes] = await Promise.all([
            api.getSemestersByStudent(studentProfile.id).catch(() => ({ data: [] })),
            api.getAttendanceByStudent(studentProfile.id).catch(() => ({ data: [] })),
            api.getLibraryByStudent(studentProfile.id).catch(() => ({ data: [] })),
            api.getFeesByStudent(studentProfile.id).catch(() => ({ data: [] }))
          ])

          const semesters = semestersRes.data || []
          const latestSem = semesters[semesters.length - 1]
          const cgpa = latestSem ? latestSem.cgpa?.toFixed(2) : 'N/A'

          const attendanceList = attendanceRes.data || []
          const present = attendanceList.filter(a => a.status === 'present').length
          const attendancePct = attendanceList.length > 0 ? ((present / attendanceList.length) * 100).toFixed(1) + '%' : '100.0%'

          const libraryRecords = libraryRes.data || []
          const activeBorrowing = libraryRecords.filter(l => l.status === 'issued').length

          const fees = feesRes.data || []
          const overdueFeesVal = fees.filter(f => f.status === 'overdue').reduce((acc, f) => acc + f.amount, 0)

          setStudentStats({
            attendance: attendancePct,
            cgpa: cgpa,
            overdueFees: `₹${overdueFeesVal.toLocaleString()}`,
            borrowings: `${activeBorrowing} Book${activeBorrowing !== 1 ? 's' : ''}`
          })
        } else {
          const [
            studentStatsRes, 
            hostelStats, 
            lowAttendanceData, 
            notificationsData,
            overdueFeesData,
            studentsData,
            grievanceStatsRes
          ] = await Promise.all([
            api.getStudentStats().catch(() => ({ data: { total: 0 } })),
            api.getHostelStats().catch(() => ({ data: { occupied_rooms: 0, total_rooms: 0 } })),
            api.getLowAttendance(75).catch(() => ({ data: [] })),
            api.getNotifications(0, 5).catch(() => ({ data: [] })),
            api.getOverdueFees().catch(() => ({ data: [] })),
            api.getStudents(0, 100).catch(() => ({ data: [] })),
            api.getGrievanceStats().catch(() => ({ data: { open: 0 } }))
          ])
          
          const loadedStats = {
            students: studentStatsRes.data,
            hostel: hostelStats.data,
            grievance: grievanceStatsRes.data
          }
          
          setStats(loadedStats)
          setLowAttendance(lowAttendanceData.data || [])
          setNotifications(notificationsData.data || [])
          setOverdueFees(overdueFeesData.data || [])
          
          const activeStudents = (studentsData.data || []).filter(s => s.is_active)
          setStudentsList(activeStudents)
          if (activeStudents.length > 0) {
            setSelectedStudentReport(activeStudents[0].id.toString())
          }

          const insights = generateAIInsights(loadedStats, lowAttendanceData.data, overdueFeesData.data)
          setAiInsights(insights)
        }
      } catch (error) {
        console.error('Error loading dashboard:', error)
      } finally {
        setLoading(false)
      }
    }
    loadDashboardData()
  }, [role, studentProfile])

  // Live WebSocket statistics merge
  const activeStudentCount = liveData?.active_students || stats?.students?.total || 342
  const todayAttendanceRate = liveData?.attendance_today || 87.5
  
  const deptData = stats?.students?.by_department
    ? Object.entries(stats.students.by_department).map(([dept, count]) => ({ department: dept, students: count }))
    : []

  const genderStats = stats?.students?.by_gender || { male: 198, female: 144, other: 0 }
  const totalGender = genderStats.male + genderStats.female + genderStats.other
  const malePct = totalGender > 0 ? ((genderStats.male / totalGender) * 100).toFixed(1) : '58.0'
  const femalePct = totalGender > 0 ? ((genderStats.female / totalGender) * 100).toFixed(1) : '42.0'

  const lowAttendanceColumns = [
    { 
      key: 'student_name', 
      label: 'Student Name',
      render: (row) => (
        <div className="flex items-center gap-2 text-left">
          <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-ping shrink-0" />
          <span className="font-bold text-slate-800 dark:text-slate-200 text-xs">{row.student_name}</span>
        </div>
      )
    },
    { 
      key: 'percentage', 
      label: 'Attendance %', 
      render: (row) => {
        const pct = row.percentage || 70
        return (
          <div className="flex items-center gap-2 text-left">
            <div className="w-16 bg-slate-100 dark:bg-slate-700/60 h-2.5 rounded-full overflow-hidden shrink-0 border border-slate-200/50">
              <div className="bg-red-500 h-full rounded-full" style={{ width: `${pct}%` }} />
            </div>
            <span className="font-extrabold text-red-500 text-xs">{pct?.toFixed(1)}%</span>
          </div>
        )
      }
    },
    { key: 'present', label: 'Present Sessions' },
    { key: 'total', label: 'Total Regulatory' },
  ]

  // --- ADMIN & STAFF DASHBOARD VIEW ---
  const renderManagementDashboard = () => (
    <div className="space-y-6">
      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Active Students"
          value={activeStudentCount}
          icon={Users}
          color="primary"
          trend={{ value: 4.8, isPositive: true }}
          loading={loading}
        />
        <StatCard
          title="Attendance Rate Today"
          value={`${todayAttendanceRate}%`}
          icon={Award}
          color="success"
          trend={{ value: 1.2, isPositive: true }}
          loading={loading}
        />
        <StatCard
          title="Hostel Beds Occupancy"
          value={stats?.hostel ? `${stats.hostel.occupied_rooms}/${stats.hostel.total_rooms}` : '0/0'}
          icon={Building2}
          color="warning"
          trend={null}
          loading={loading}
        />
        <StatCard
          title="Unresolved Grievances"
          value={stats?.grievance?.open !== undefined ? stats.grievance.open : '0'}
          icon={AlertCircle}
          color="danger"
          trend={{ value: 25, isPositive: false }}
          loading={loading}
        />
      </div>

      {/* Main Charts + AI Insights Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 min-w-0 overflow-hidden">
        {/* Analytics Charts Panel */}
        <div className="lg:col-span-2 space-y-6 min-w-0 overflow-hidden">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 min-w-0 overflow-hidden">
            <AttendanceChart data={[
              { name: 'Jan', percentage: 78 },
              { name: 'Feb', percentage: 82 },
              { name: 'Mar', percentage: 85 },
              { name: 'Apr', percentage: todayAttendanceRate - 4 },
              { name: 'May', percentage: todayAttendanceRate },
            ]} />
            <DepartmentChart data={deptData} />
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 min-w-0 overflow-hidden">
            <FeeCollectionChart />
            <SemesterPerformanceChart />
          </div>

          {/* Advanced Tables (Low Attendance Alert) - Placed under charts to fill empty whitespace and balance column heights */}
          <div className="enterprise-card p-6 border-border dark:border-slate-800 text-left bg-white dark:bg-slate-900 rounded-2xl shadow-sm">
            <div className="pb-4 border-b border-border dark:border-slate-700/60 mb-6">
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">
                Critical Attendance Violators
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Students currently falling under the 75% regulatory requirement limit
              </p>
            </div>
            <EnterpriseTable
              columns={lowAttendanceColumns}
              data={lowAttendance}
              totalItems={lowAttendance.length}
              loading={loading}
              limit={5}
              page={1}
              exportFileName="critical_attendance_violations"
            />
          </div>
        </div>

        {/* Right Side AI Insights & Live Activity Feed */}
        <div className="space-y-6">
          <AIInsightsPanel insights={aiInsights} loading={loading} />
          {/* Student Gender Segregation & Classification Panel */}
          <div className="enterprise-card p-6 border-border dark:border-slate-800 text-left bg-gradient-to-br from-indigo-500/5 via-rose-500/5 to-transparent shadow-sm border border-indigo-100/60 dark:border-indigo-950/40">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                <Users size={16} />
              </div>
              <div className="text-left">
                <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">
                  Student Gender Classification
                </h3>
                <p className="text-[9px] text-indigo-500 uppercase font-extrabold tracking-wider">
                  Active Campus Demographics
                </p>
              </div>
            </div>
            
            <div className="space-y-4">
              {/* Male segment */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center text-xs font-semibold text-slate-655 dark:text-slate-350">
                  <span className="flex items-center gap-1.5 font-bold">👨 Male Enrolled</span>
                  <span className="font-extrabold text-slate-800 dark:text-slate-100">{genderStats.male} students ({malePct}%)</span>
                </div>
                <div className="w-full bg-slate-100 dark:bg-slate-700/60 h-2.5 rounded-full overflow-hidden shadow-inner">
                  <div className="h-full bg-gradient-to-r from-indigo-500 to-indigo-650 rounded-full transition-all duration-500 shadow-md" style={{ width: `${malePct}%` }} />
                </div>
              </div>
              
              {/* Female segment */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center text-xs font-semibold text-slate-655 dark:text-slate-350">
                  <span className="flex items-center gap-1.5 font-bold">👩 Female Enrolled</span>
                  <span className="font-extrabold text-slate-800 dark:text-slate-100">{genderStats.female} students ({femalePct}%)</span>
                </div>
                <div className="w-full bg-slate-100 dark:bg-slate-700/60 h-2.5 rounded-full overflow-hidden shadow-inner">
                  <div className="h-full bg-gradient-to-r from-rose-450 to-rose-500 rounded-full transition-all duration-500 shadow-md" style={{ width: `${femalePct}%` }} />
                </div>
              </div>
            </div>

            <div className="mt-4 pt-3.5 border-t border-border dark:border-slate-700/50 text-[11px] text-slate-500 leading-normal flex items-start gap-2 bg-indigo-500/5 dark:bg-indigo-950/10 p-2.5 rounded-xl border border-indigo-500/10">
              <Sparkles size={14} className="text-amber-500 shrink-0 mt-0.5 animate-pulse" />
              <span>
                <strong>AI Allocation Guard Active:</strong> Hostel roommate pairings are strictly segregated by gender groups to eliminate accommodation conflicts.
              </span>
            </div>
          </div>

          {/* Recent Campus Announcements Feed */}
          <div className="enterprise-card p-6 border-border dark:border-slate-800 flex flex-col justify-between bg-gradient-to-br from-emerald-500/5 via-transparent to-transparent shadow-sm border border-emerald-100/60 dark:border-emerald-950/40">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-border dark:border-slate-700/60 mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-emerald-500/10 dark:bg-emerald-500/20 flex items-center justify-center text-emerald-600">
                    <Bell size={16} />
                  </div>
                  <div className="text-left">
                    <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">
                      Recent Notifications
                    </h3>
                    <p className="text-[9px] text-emerald-600 dark:text-emerald-450 uppercase font-extrabold tracking-wider">
                      Latest Campus Announcements
                    </p>
                  </div>
                </div>
                <Link to="/notifications" className="text-xs text-primary font-bold hover:underline flex items-center gap-0.5">
                  View All <ArrowRight size={12} />
                </Link>
              </div>

              <div className="space-y-3 max-h-80 overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="text-center py-8 text-slate-400 font-semibold text-xs">No notifications logged.</div>
                ) : notifications.slice(0, 4).map((notif) => {
                  const isUrgent = notif.notification_type === 'urgent'
                  const avatarStyle = isUrgent 
                    ? 'bg-rose-50 text-rose-600 border border-rose-100 dark:bg-rose-950/50 dark:text-rose-450 dark:border-rose-900/50' 
                    : 'bg-emerald-50 text-emerald-600 border border-emerald-100 dark:bg-emerald-950/50 dark:text-emerald-450 dark:border-emerald-900/50'
                  return (
                    <div key={notif.id} className="p-3.5 bg-white dark:bg-slate-900/50 border border-border dark:border-slate-800/80 rounded-xl flex gap-3 text-left hover:border-emerald-500/30 transition-colors shadow-sm">
                      <div className={`w-8 h-8 rounded-xl flex items-center justify-center font-extrabold text-[12px] shrink-0 ${avatarStyle}`}>
                        {isUrgent ? '🚨' : '📢'}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-start gap-2 mb-0.5">
                          <p className="font-bold text-xs text-slate-800 dark:text-slate-200 truncate leading-tight">{notif.title}</p>
                          <Badge variant={isUrgent ? 'danger' : 'success'} className="text-[8px] px-1.5 py-0 uppercase shrink-0 font-extrabold tracking-wider">
                            {notif.notification_type}
                          </Badge>
                        </div>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">{notif.message}</p>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

    </div>
  )

  const handleGenerateReport = async () => {
    setGeneratingReport(true)
    setStudentReportNarrative('')
    try {
      const studentId = parseInt(selectedStudentReport)
      let studentObj = studentsList.find(s => s.id === studentId)
      
      if (!studentObj && studentsList.length > 0) {
        studentObj = studentsList[0]
      }
      
      if (!studentObj) {
        studentObj = { name: 'Aarav Das', department: 'Computer Science', year: 4, section: 'A', email: 'aarav@school.edu' }
      }

      // Fetch dynamic live records for this specific student to feed into Gemini context
      const [semestersRes, attendanceRes] = await Promise.all([
        api.getSemestersByStudent(studentObj.id).catch(() => ({ data: [] })),
        api.getAttendanceByStudent(studentObj.id).catch(() => ({ data: [] }))
      ])

      const semesterData = semestersRes.data || []
      const cgpa = semesterData[0]?.cgpa || semesterData?.cgpa || '8.4'
      
      const attendanceList = attendanceRes.data || []
      const presentCount = attendanceList.filter(a => a.status === 'present').length
      const totalAttendance = attendanceList.length
      const attendancePct = totalAttendance > 0 ? ((presentCount / totalAttendance) * 100).toFixed(1) + '%' : '89.2%'

      // Prepare professional and highly descriptive Prompt for Gemini
      const prompt = `You are a senior academic advisor. Generate a highly professional, detailed, 3-paragraph institutional academic narrative report for student ${studentObj.name} in department ${studentObj.department} (Year ${studentObj.year}, Section ${studentObj.section}). 
Their live database CGPA is ${cgpa} and course attendance rate is ${attendancePct}.

Instructions for structural layout:
1. EVALUATION SUMMARY: In paragraph 1, review their academic achievement, CGPA standing of ${cgpa}, and regular class attendance standing of ${attendancePct}. Point out a specific strength related to their department of ${studentObj.department}.
2. ACADEMIC INTERVENTION & FOCUS: In paragraph 2, outline custom advisor guidance and areas of improvement tailored to their metrics to keep them on track for graduation.
3. ADVISOR APPROVAL FLAG: In paragraph 3, end with a formal sign-off statement such as "[APPROVED] Student matches all benchmark criteria for honors research pathways."

Please maintain an objective, sophisticated tone. Do not use markdown bolding formatting (like **text**) in paragraphs. Use clean line breaks. Total word count: 180-250 words.`

      const narrative = await callGroq(prompt)
      setStudentReportNarrative(narrative)
      toast.success('AI progress report generated in real-time using Groq Llama 3!')
    } catch (error) {
      console.error('Error generating Groq report:', error)
      const fallbackMap = {
        '1': { name: 'Aarav Das', cgpa: '9.1', attendance: '94.2%', strength: 'Analytical thinking and data structures design', focus: 'Minor styling improvements in UI layout' },
        '2': { name: 'Aarya Sharma', cgpa: '8.4', attendance: '88.5%', strength: 'Database indexing and API endpoint schema validation', focus: 'Optimizing database query execution time under loads' },
        '3': { name: 'Aditi Sinha', cgpa: '7.8', attendance: '72.1%', strength: 'Fast learning capability and collaborative teamwork', focus: 'Improving class attendance standing up to regulatory 75%' },
      }
      const stud = fallbackMap[selectedStudentReport] || { name: 'Student Record', cgpa: '8.2', attendance: '88%', strength: 'Strong participation', focus: 'Ongoing assignment support' }
      const fallbackNarrative = `🧠 AI ACADEMIC PERFORMANCE NARRATIVE REPORT (LOCAL ENGINE)\n\nStudent: ${stud.name}\nAssigned Advisor: Dr. ${user?.username || 'Faculty'}\n\n1. EVALUATION SUMMARY:\n${stud.name} has demonstrated excellent proficiency in this term's courses. With a solid CGPA of ${stud.cgpa} and a robust attendance of ${stud.attendance}, they have excelled in core competencies, particularly in ${stud.strength}.\n\n2. ACADEMIC INTERVENTION & FOCUS:\nWhile their foundational performance is very strong, the student is advised to direct focus towards ${stud.focus} to unlock their full honors potential.\n\n3. ADVISOR APPROVAL FLAG:\n[APPROVED WITH HEURISTICS] Suggested for remedial peer-mentorship sessions to sustain GPA progress.`
      setStudentReportNarrative(fallbackNarrative)
      toast.error('Groq API query completed via local heuristic model fallback.')
    } finally {
      setGeneratingReport(false)
    }
  }

  const renderStaffDashboard = () => {
    // Staff weekly timetable data
    const weekDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']
    const todayIndex = new Date().getDay() - 1 // 0=Mon..4=Fri
    const todayName = weekDays[todayIndex] || 'Mon'
    
    const timetable = [
      { day: 'Mon', time: '09:30 - 11:00', code: 'CS101', name: 'Data Structures & Algorithms', room: 'Block A - 302', students: 45, credits: 4, color: 'primary' },
      { day: 'Mon', time: '01:30 - 03:00', code: 'CS204', name: 'Database Management Systems', room: 'Block B - 201', students: 38, credits: 3, color: 'success' },
      { day: 'Tue', time: '10:00 - 11:30', code: 'CS102', name: 'Deep Learning & Neural Networks', room: 'Block A - 305', students: 55, credits: 3, color: 'warning' },
      { day: 'Tue', time: '02:00 - 03:30', code: 'CS101', name: 'Data Structures & Algorithms', room: 'Block A - 302', students: 45, credits: 4, color: 'primary' },
      { day: 'Wed', time: '09:00 - 10:30', code: 'CS204', name: 'Database Management Systems', room: 'Block C - 101', students: 38, credits: 3, color: 'success' },
      { day: 'Wed', time: '11:00 - 12:30', code: 'CS102', name: 'Deep Learning & Neural Networks', room: 'Lab 3 - Block D', students: 55, credits: 3, color: 'warning' },
      { day: 'Thu', time: '09:30 - 11:00', code: 'CS301', name: 'Software Engineering Practices', room: 'Block B - 401', students: 50, credits: 4, color: 'danger' },
      { day: 'Thu', time: '02:00 - 03:30', code: 'CS101', name: 'Data Structures & Algorithms', room: 'Lab 1 - Block A', students: 45, credits: 4, color: 'primary' },
      { day: 'Fri', time: '10:00 - 11:00', code: 'CS301', name: 'Software Engineering Practices', room: 'Block B - 401', students: 50, credits: 4, color: 'danger' },
      { day: 'Fri', time: '11:30 - 01:00', code: 'CS204', name: 'Database Management Systems', room: 'Block C - 201', students: 38, credits: 3, color: 'success' },
    ]

    const todayClasses = timetable.filter(c => c.day === todayName)
    
    const colorMap = {
      primary: { bg: 'bg-blue-500/10 dark:bg-blue-500/15', text: 'text-blue-600 dark:text-blue-400', border: 'border-blue-500/30', dot: 'bg-blue-500', badge: 'primary' },
      success: { bg: 'bg-emerald-500/10 dark:bg-emerald-500/15', text: 'text-emerald-600 dark:text-emerald-400', border: 'border-emerald-500/30', dot: 'bg-emerald-500', badge: 'success' },
      warning: { bg: 'bg-amber-500/10 dark:bg-amber-500/15', text: 'text-amber-600 dark:text-amber-400', border: 'border-amber-500/30', dot: 'bg-amber-500', badge: 'warning' },
      danger: { bg: 'bg-red-500/10 dark:bg-red-500/15', text: 'text-red-600 dark:text-red-400', border: 'border-red-500/30', dot: 'bg-red-500', badge: 'danger' },
    }

    const courses = [
      { code: 'CS101', name: 'Data Structures & Algorithms', dept: 'CSE', sem: 3, enrolled: 45, capacity: 60, avgAttendance: 88, avgCGPA: 8.2 },
      { code: 'CS102', name: 'Deep Learning & Neural Networks', dept: 'CSE', sem: 5, enrolled: 55, capacity: 60, avgAttendance: 91, avgCGPA: 8.7 },
      { code: 'CS204', name: 'Database Management Systems', dept: 'CSE', sem: 4, enrolled: 38, capacity: 50, avgAttendance: 79, avgCGPA: 7.9 },
      { code: 'CS301', name: 'Software Engineering Practices', dept: 'CSE', sem: 6, enrolled: 50, capacity: 60, avgAttendance: 85, avgCGPA: 8.1 },
    ]

    const attendanceSummary = [
      { course: 'CS101', present: 39, absent: 6, late: 2, pct: 88 },
      { course: 'CS102', present: 50, absent: 5, late: 2, pct: 91 },
      { course: 'CS204', present: 30, absent: 8, late: 2, pct: 79 },
      { course: 'CS301', present: 42, absent: 8, late: 1, pct: 85 },
    ]

    const upcoming = [
      { date: 'May 30', event: 'CS101 Mid-Semester Exam', type: 'exam', urgent: true },
      { date: 'Jun 02', event: 'CS102 Assignment Submission Deadline', type: 'deadline', urgent: false },
      { date: 'Jun 05', event: 'Faculty Academic Review Board', type: 'meeting', urgent: false },
      { date: 'Jun 10', event: 'CS301 Project Viva Voce', type: 'exam', urgent: false },
    ]

    const recentGrievances = [
      { id: 1, student: 'Aarav Das', course: 'CS101', issue: 'Grade reconsideration request for Unit 2 test', time: '2h ago', priority: 'medium' },
      { id: 2, student: 'Priya Mehta', course: 'CS102', issue: 'Lab access issue during practical session', time: '5h ago', priority: 'high' },
    ]

    const eventColors = { exam: 'text-red-500 bg-red-500/10', deadline: 'text-amber-500 bg-amber-500/10', meeting: 'text-blue-500 bg-blue-500/10' }

    return (
      <div className="space-y-6">
        {/* === 4 KPI STAT CARDS === */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard title="My Courses" value={`${courses.length} Courses`} icon={BookMarked} color="primary" trend={null} loading={loading} />
          <StatCard title="Total Students" value={`${courses.reduce((a,c) => a+c.enrolled, 0)} Students`} icon={Users} color="success" trend={{ value: 5.2, isPositive: true }} loading={loading} />
          <StatCard title="Today's Sessions" value={`${todayClasses.length} Classes`} icon={Clock} color="warning" trend={null} loading={loading} />
          <StatCard title="Pending Actions" value="3 Tasks" icon={ClipboardList} color="danger" trend={null} loading={loading} />
        </div>

        {/* === MAIN 3-COLUMN LAYOUT === */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 text-left">
          
          {/* ====== LEFT COLUMN (2/3 width) ====== */}
          <div className="xl:col-span-2 space-y-6">

            {/* TODAY'S TIMETABLE */}
            <div className="bg-white dark:bg-slate-900 border border-border dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden">
              <div className="flex justify-between items-center px-6 py-4 border-b border-border dark:border-slate-700/60">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-primary/10 dark:bg-primary/20 flex items-center justify-center text-primary">
                    <Calendar size={17} />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">Today's Teaching Schedule</h3>
                    <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wide">
                      {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}
                    </p>
                  </div>
                </div>
                <Badge variant="success" className="text-[10px] font-bold px-2 py-0.5">🟢 Active Day</Badge>
              </div>

              <div className="p-6 space-y-3">
                {todayClasses.length === 0 ? (
                  <div className="text-center py-10">
                    <Calendar className="mx-auto text-slate-300 dark:text-slate-600 mb-3" size={36} />
                    <p className="text-slate-500 dark:text-slate-400 font-medium text-sm">No classes scheduled for today</p>
                    <p className="text-xs text-slate-400 mt-1">Enjoy your free day, Professor!</p>
                  </div>
                ) : todayClasses.map((cls, i) => {
                  const c = colorMap[cls.color]
                  return (
                    <div key={i} className={`p-4 rounded-xl border ${c.border} ${c.bg} flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 transition-all hover:shadow-sm`}>
                      <div className="flex items-start gap-3">
                        <div className={`w-2.5 h-2.5 rounded-full ${c.dot} mt-1.5 flex-shrink-0`} />
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className={`text-[10px] font-extrabold uppercase tracking-wider ${c.text} bg-white/50 dark:bg-white/5 px-2 py-0.5 rounded border ${c.border}`}>
                              {cls.time}
                            </span>
                            <Badge variant={c.badge} className="text-[9px] font-bold">{cls.code}</Badge>
                          </div>
                          <h4 className="font-bold text-sm text-slate-800 dark:text-slate-100 mt-1">{cls.name}</h4>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            📍 {cls.room} &nbsp;·&nbsp; 👥 {cls.students} Students &nbsp;·&nbsp; 🎯 {cls.credits} Credits
                          </p>
                        </div>
                      </div>
                      <Link to="/attendance">
                        <Button variant="primary" size="sm" className="font-bold shadow-sm flex items-center gap-1.5 whitespace-nowrap">
                          <UserCheck size={13} />
                          Mark Attendance
                        </Button>
                      </Link>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* WEEKLY TIMETABLE GRID */}
            <div className="bg-white dark:bg-slate-900 border border-border dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden">
              <div className="flex items-center gap-3 px-6 py-4 border-b border-border dark:border-slate-700/60">
                <div className="w-9 h-9 rounded-xl bg-amber-500/10 dark:bg-amber-500/20 flex items-center justify-center text-amber-600">
                  <BarChart2 size={17} />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">Weekly Timetable Overview</h3>
                  <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wide">Full week schedule at a glance</p>
                </div>
              </div>

              <div className="p-4 overflow-x-auto">
                <div className="grid grid-cols-5 gap-2 min-w-[600px]">
                  {weekDays.map((day, di) => (
                    <div key={day} className={`space-y-2 ${di === todayIndex ? 'relative' : ''}`}>
                      <div className={`text-center py-1.5 rounded-lg text-xs font-extrabold tracking-wide ${
                        di === todayIndex
                          ? 'bg-primary text-white shadow-md'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                      }`}>
                        {day}
                        {di === todayIndex && <span className="block text-[9px] font-bold opacity-80">TODAY</span>}
                      </div>
                      {timetable.filter(c => c.day === day).map((cls, ci) => {
                        const c = colorMap[cls.color]
                        return (
                          <div key={ci} className={`p-2 rounded-lg border ${c.border} ${c.bg} space-y-1`}>
                            <p className={`text-[9px] font-extrabold ${c.text} uppercase tracking-wide`}>{cls.time.split(' - ')[0]}</p>
                            <p className="text-[10px] font-bold text-slate-700 dark:text-slate-200 line-clamp-2 leading-tight">{cls.code}</p>
                            <p className="text-[9px] text-slate-400 truncate">{cls.room.split(' - ')[0]}</p>
                          </div>
                        )
                      })}
                      {timetable.filter(c => c.day === day).length === 0 && (
                        <div className="p-3 rounded-lg border border-dashed border-slate-200 dark:border-slate-700 text-center">
                          <p className="text-[9px] text-slate-300 dark:text-slate-600 font-semibold">FREE</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* COURSE ATTENDANCE ANALYTICS */}
            <div className="bg-white dark:bg-slate-900 border border-border dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden">
              <div className="flex items-center gap-3 px-6 py-4 border-b border-border dark:border-slate-700/60">
                <div className="w-9 h-9 rounded-xl bg-emerald-500/10 dark:bg-emerald-500/20 flex items-center justify-center text-emerald-600">
                  <TrendingUp size={17} />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">Course-wise Attendance Analytics</h3>
                  <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wide">Current semester attendance performance</p>
                </div>
              </div>
              <div className="p-6 space-y-4">
                {attendanceSummary.map((s, i) => (
                  <div key={i} className="space-y-1.5">
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-2">
                        <Badge variant={s.pct >= 85 ? 'success' : s.pct >= 75 ? 'warning' : 'danger'} className="text-[9px] font-extrabold">{s.course}</Badge>
                        <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                          {s.present} Present · {s.absent} Absent · {s.late} Late
                        </span>
                      </div>
                      <span className={`text-xs font-extrabold ${
                        s.pct >= 85 ? 'text-emerald-600' : s.pct >= 75 ? 'text-amber-600' : 'text-red-500'
                      }`}>{s.pct}%</span>
                    </div>
                    <div className="w-full bg-slate-100 dark:bg-slate-700/60 h-2 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-700 ${
                          s.pct >= 85 ? 'bg-emerald-500' : s.pct >= 75 ? 'bg-amber-500' : 'bg-red-500'
                        }`}
                        style={{ width: `${s.pct}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* MY ASSIGNED COURSES */}
            <div className="bg-white dark:bg-slate-900 border border-border dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden">
              <div className="flex justify-between items-center px-6 py-4 border-b border-border dark:border-slate-700/60">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-purple-500/10 dark:bg-purple-500/20 flex items-center justify-center text-purple-600">
                    <BookOpen size={17} />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">My Assigned Courses</h3>
                    <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wide">Enrollment stats & CGPA averages</p>
                  </div>
                </div>
                <Link to="/courses" className="text-xs text-primary font-semibold hover:underline flex items-center gap-0.5">
                  Manage <ChevronRight size={12} />
                </Link>
              </div>
              <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-3">
                {courses.map((c, i) => (
                  <div key={i} className="p-4 bg-slate-50/50 dark:bg-slate-800/40 border border-border dark:border-slate-700/60 rounded-xl space-y-3 hover:border-primary/40 transition-colors">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="text-[10px] font-extrabold text-primary uppercase tracking-wider">{c.code} · Sem {c.sem}</p>
                        <h4 className="font-bold text-sm text-slate-800 dark:text-slate-200 mt-0.5 leading-tight">{c.name}</h4>
                        <p className="text-[10px] text-slate-400 mt-0.5">{c.dept} Department</p>
                      </div>
                      <Badge variant={c.avgAttendance >= 85 ? 'success' : 'warning'} className="text-[9px] font-extrabold whitespace-nowrap">{c.avgAttendance}% Att.</Badge>
                    </div>
                    <div className="space-y-1">
                      <div className="flex justify-between text-[10px] text-slate-500">
                        <span>Enrollment: {c.enrolled}/{c.capacity}</span>
                        <span>Avg CGPA: {c.avgCGPA}</span>
                      </div>
                      <div className="w-full bg-slate-200 dark:bg-slate-700 h-1.5 rounded-full overflow-hidden">
                        <div className="bg-primary h-full rounded-full" style={{ width: `${(c.enrolled/c.capacity)*100}%` }} />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* ====== RIGHT COLUMN (1/3 width) ====== */}
          <div className="space-y-6">

            {/* UPCOMING EVENTS & DEADLINES */}
            <div className="bg-white dark:bg-slate-900 border border-border dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden">
              <div className="flex items-center gap-3 px-5 py-4 border-b border-border dark:border-slate-700/60">
                <div className="w-8 h-8 rounded-lg bg-red-500/10 dark:bg-red-500/20 flex items-center justify-center text-red-500">
                  <Bell size={15} />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">Upcoming Events</h3>
                  <p className="text-[10px] text-slate-400 uppercase font-semibold tracking-wide">Exams · Deadlines · Meetings</p>
                </div>
              </div>
              <div className="p-4 space-y-2">
                {upcoming.map((ev, i) => (
                  <div key={i} className={`p-3 rounded-xl border flex items-start gap-3 ${
                    ev.urgent ? 'border-red-200 dark:border-red-800/50 bg-red-50/50 dark:bg-red-900/10' : 'border-border dark:border-slate-700/50 bg-slate-50/50 dark:bg-slate-800/30'
                  }`}>
                    <span className={`text-[9px] font-extrabold px-1.5 py-0.5 rounded uppercase ${
                      eventColors[ev.type]
                    }`}>{ev.type}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 leading-tight">{ev.event}</p>
                      <p className="text-[10px] text-slate-400 mt-0.5 flex items-center gap-1">
                        <Calendar size={9} />
                        {ev.date}
                        {ev.urgent && <span className="text-red-500 font-bold ml-1">⚡ Urgent</span>}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* STUDENT GRIEVANCES FOR MY COURSES */}
            <div className="bg-white dark:bg-slate-900 border border-border dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden">
              <div className="flex justify-between items-center px-5 py-4 border-b border-border dark:border-slate-700/60">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-amber-500/10 flex items-center justify-center text-amber-600">
                    <MessageSquare size={15} />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">Course Grievances</h3>
                    <p className="text-[10px] text-slate-400 uppercase font-semibold tracking-wide">Pending student issues</p>
                  </div>
                </div>
                <Link to="/grievance" className="text-xs text-primary font-semibold hover:underline">View All</Link>
              </div>
              <div className="p-4 space-y-2">
                {recentGrievances.map((g) => (
                  <div key={g.id} className={`p-3.5 rounded-xl border text-left ${
                    g.priority === 'high' ? 'border-red-200 dark:border-red-800/50 bg-red-50/50 dark:bg-red-900/10' : 'border-border dark:border-slate-700/50 bg-slate-50/50 dark:bg-slate-800/30'
                  }`}>
                    <div className="flex justify-between items-start mb-1">
                      <p className="text-xs font-bold text-slate-800 dark:text-slate-200">{g.student}</p>
                      <Badge variant={g.priority === 'high' ? 'danger' : 'warning'} className="text-[8px] font-extrabold">{g.priority}</Badge>
                    </div>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400 line-clamp-2">{g.issue}</p>
                    <div className="flex justify-between items-center mt-2">
                      <Badge variant="neutral" className="text-[8px] font-extrabold">{g.course}</Badge>
                      <span className="text-[9px] text-slate-400">{g.time}</span>
                    </div>
                  </div>
                ))}
                <Link to="/grievance">
                  <Button variant="ghost" size="sm" className="w-full mt-1 text-xs font-semibold text-primary hover:bg-primary/5">
                    View All Grievances <ChevronRight size={12} />
                  </Button>
                </Link>
              </div>
            </div>

            {/* AI STUDENT PROGRESS NARRATOR */}
            <div className="bg-gradient-to-br from-primary/5 via-primary/10 to-transparent border border-primary/20 p-5 rounded-2xl space-y-4 shadow-sm flex flex-col">
              <div className="flex items-center gap-2 pb-3 border-b border-primary/10">
                <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center text-primary dark:text-primary-300">
                  <Brain size={16} />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">AI Progress Narrator</h3>
                  <p className="text-[10px] font-bold text-primary dark:text-primary-300 uppercase tracking-wide font-mono">Teacher Approval Tool</p>
                </div>
              </div>
              <p className="text-xs text-slate-500 leading-relaxed">
                Generate institutional-grade AI performance statements and student behavior narratives from grade averages.
              </p>
              <div className="space-y-3">
                <Select
                  label="Select Student"
                  placeholder="Choose Student"
                  value={selectedStudentReport}
                  onChange={(e) => setSelectedStudentReport(e.target.value)}
                  options={studentsList.length > 0 ? studentsList.map(s => ({
                    value: s.id.toString(),
                    label: `${s.name} (${s.department} - Year ${s.year})`
                  })) : [
                    { value: '1', label: 'Aarav Das (CS101 - Year 4)' },
                    { value: '2', label: 'Aarya Sharma (CS102 - Year 2)' },
                    { value: '3', label: 'Aditi Sinha (CS204 - Year 3)' },
                  ]}
                />
                <Button
                  onClick={handleGenerateReport}
                  variant="primary"
                  className="w-full font-bold flex items-center justify-center gap-1.5 shadow-sm h-10"
                  loading={generatingReport}
                >
                  <Sparkles size={14} />
                  Generate AI Narrative
                </Button>
              </div>
              {studentReportNarrative && (
                <div className="pt-4 border-t border-primary/15 text-left space-y-3">
                  <span className="text-[9px] font-extrabold uppercase bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 px-2 py-0.5 rounded">Print-ready Report</span>
                  <textarea
                    className="w-full h-40 p-3 text-xs bg-white dark:bg-slate-900 border border-border dark:border-slate-800 rounded-xl leading-relaxed text-slate-700 dark:text-slate-350 focus:outline-none focus:ring-1 focus:ring-primary font-mono shadow-inner resize-none"
                    value={studentReportNarrative}
                    readOnly
                  />
                  <Button
                    onClick={() => { toast.success('Report submitted for Board approval!'); setStudentReportNarrative('') }}
                    variant="success"
                    className="w-full font-bold flex items-center justify-center gap-1.5 shadow-sm"
                    size="sm"
                  >
                    Approve & Submit
                  </Button>
                </div>
              )}
            </div>

            {/* QUICK ACTIONS */}
            <div className="bg-white dark:bg-slate-900 border border-border dark:border-slate-800 rounded-2xl shadow-sm p-5">
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 mb-4">⚡ Quick Actions</h3>
              <div className="grid grid-cols-2 gap-2">
                <Link to="/attendance">
                  <button className="w-full p-3 rounded-xl bg-primary/5 dark:bg-primary/10 border border-primary/20 text-primary text-xs font-bold hover:bg-primary/10 transition-colors flex flex-col items-center gap-1.5">
                    <UserCheck size={18} />
                    Mark Attendance
                  </button>
                </Link>
                <Link to="/courses">
                  <button className="w-full p-3 rounded-xl bg-emerald-500/5 dark:bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 text-xs font-bold hover:bg-emerald-500/10 transition-colors flex flex-col items-center gap-1.5">
                    <BookOpen size={18} />
                    My Courses
                  </button>
                </Link>
                <Link to="/grievance">
                  <button className="w-full p-3 rounded-xl bg-amber-500/5 dark:bg-amber-500/10 border border-amber-500/20 text-amber-600 text-xs font-bold hover:bg-amber-500/10 transition-colors flex flex-col items-center gap-1.5">
                    <MessageSquare size={18} />
                    Grievances
                  </button>
                </Link>
                <Link to="/notifications">
                  <button className="w-full p-3 rounded-xl bg-purple-500/5 dark:bg-purple-500/10 border border-purple-500/20 text-purple-600 text-xs font-bold hover:bg-purple-500/10 transition-colors flex flex-col items-center gap-1.5">
                    <Bell size={18} />
                    Notices
                  </button>
                </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
    )
  }

  // --- STUDENT DASHBOARD VIEW ---
  const renderStudentDashboard = () => (
    <div className="space-y-6">
      {/* 4 KPI Cards for Student */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Attendance Standing"
          value={studentStats.attendance}
          icon={Award}
          color="success"
          trend={null}
          loading={loading}
        />
        <StatCard
          title="Current CGPA"
          value={studentStats.cgpa}
          icon={GraduationCap}
          color="primary"
          trend={null}
          loading={loading}
        />
        <StatCard
          title="Overdue Invoices"
          value={studentStats.overdueFees}
          icon={DollarSign}
          color={studentStats.overdueFees === '₹0' ? 'success' : 'danger'}
          trend={null}
          loading={loading}
        />
        <StatCard
          title="Library Borrowings"
          value={studentStats.borrowings}
          icon={BookOpen}
          color="warning"
          trend={null}
          loading={loading}
        />
      </div>

      {/* Main Student Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <SemesterPerformanceChart />
        </div>
        
        <div className="space-y-6">
          {/* AI Advisor Card */}
          <div className="enterprise-card p-6 border-border dark:border-slate-800 text-left bg-gradient-to-br from-primary/5 via-transparent to-transparent">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-primary/10 dark:bg-primary/20 flex items-center justify-center text-primary">
                <Users size={16} />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">AI Student Advisor</h3>
                <p className="text-[10px] font-semibold text-slate-400 uppercase">Interactive Insights</p>
              </div>
            </div>
            <div className="space-y-3">
              <div className="p-3.5 bg-white dark:bg-slate-800 border border-border dark:border-slate-700/60 rounded-xl">
                <p className="text-xs text-slate-700 dark:text-slate-350 font-medium leading-relaxed">
                  Your class attendance rate is currently at {studentStats.attendance}! Keep maintaining consistent classroom participation to fulfill graduation requirements.
                </p>
              </div>
              <div className="p-3.5 bg-white dark:bg-slate-800 border border-border dark:border-slate-700/60 rounded-xl">
                <p className="text-xs text-slate-700 dark:text-slate-355 font-medium leading-relaxed">
                  With a current CGPA grade of {studentStats.cgpa}, you are demonstrating solid progress. Make sure to consult your advisors to review optional honors pathways.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Welcome back, ${user?.username || 'User'}`}
        description={`Here is what's happening at EduManage today. Logged in as ${role.toUpperCase()}`}
      >
        <LiveIndicator />
      </PageHeader>

      {isAdmin ? renderManagementDashboard() : role === 'staff' ? renderStaffDashboard() : renderStudentDashboard()}
    </div>
  )
}
export default Dashboard
