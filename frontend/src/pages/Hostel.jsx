import React, { useState, useEffect } from 'react'
import { Plus, Home, Shield, DollarSign, Sparkles, Cpu, Users, BedDouble, CheckCircle2, XCircle, BarChart3 } from 'lucide-react'
import { StatCard } from '../components/StatCard'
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

export const Hostel = () => {
  const { isAdmin, role, studentProfile } = useAuth()
  const [rooms, setRooms] = useState([])
  const [hostelStats, setHostelStats] = useState(null)
  const [statsLoading, setStatsLoading] = useState(true)
  const [loading, setLoading] = useState(true)
  const [totalItems, setTotalItems] = useState(0)
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(10)
  const [modalOpen, setModalOpen] = useState(false)
  const [occupancyFilter, setOccupancyFilter] = useState('')
  const [roommateModalOpen, setRoommateModalOpen] = useState(false)
  const [roommateMatches, setRoommateMatches] = useState([])
  const [matchingLoading, setMatchingLoading] = useState(false)
  const [studentsList, setStudentsList] = useState([])
  
  // Allotment & Tenancy Action states
  const [allotModalOpen, setAllotModalOpen] = useState(false)
  const [selectedRoomToAllot, setSelectedRoomToAllot] = useState(null)
  const [allotStudentId, setAllotStudentId] = useState('')
  const [allotDate, setAllotDate] = useState(new Date().toISOString().split('T')[0])
  
  // 🧠 AI Hostel Event Planner states
  const [hostelEvent, setHostelEvent] = useState(null)
  const [hostelEventLoading, setHostelEventLoading] = useState(false)
  const [targetBlock, setTargetBlock] = useState('A')

  const handleGetHostelEvent = async (blockName) => {
    if (!blockName) {
      toast.error('Select a block segment to analyze.')
      return
    }
    try {
      setHostelEventLoading(true)
      const res = await api.getHostelAiEvents(`${blockName} Block`)
      setHostelEvent(res.data || null)
    } catch (error) {
      console.error('Error generating AI event mixer:', error)
      toast.error('Failed to plan custom block event.')
    } finally {
      setHostelEventLoading(false)
    }
  }

  const handleBroadcastHostelEvent = async () => {
    if (!hostelEvent) return
    try {
      await api.createNotification({
        title: `🎉 ${hostelEvent.title}`,
        message: hostelEvent.circular_message,
        notification_type: 'event',
        target_department: 'Hostel',
        created_by: 'Hostel Warden'
      })
      toast.success('AI Circular posted! Active notice sent to all block residents.')
      setHostelEvent(null)
    } catch (error) {
      console.error('Error broadcasting notice:', error)
      toast.error('Failed to post hostel circular.')
    }
  }
  
  const { register, handleSubmit, reset, formState: { errors } } = useForm()

  useEffect(() => {
    loadRooms()
    loadStats()
  }, [page, limit, occupancyFilter])

  useEffect(() => {
    loadStudentsList()
  }, [])

  const loadStudentsList = async () => {
    try {
      const response = await api.getStudents(0, 200)
      setStudentsList(response.data || [])
    } catch (error) {
      console.error('Error loading students list for hostel page:', error)
    }
  }

  const loadStats = async () => {
    if (role === 'student') {
      setStatsLoading(false)
      return
    }
    try {
      setStatsLoading(true)
      const response = await api.getHostelStats()
      setHostelStats(response.data)
    } catch (error) {
      console.error('Error loading hostel stats:', error)
    } finally {
      setStatsLoading(false)
    }
  }

  const loadRooms = async () => {
    try {
      setLoading(true)
      const occupied = occupancyFilter === '' ? null : occupancyFilter === 'occupied'
      const response = await api.getRooms(0, 100, occupied)
      setRooms(response.data || [])
      setTotalItems(response.data?.length || 0)
      
      if (response.data?.length > 0 && totalItems === 0) {
        setTotalItems(16) // mock count for UI page helper pagination
      }
    } catch (error) {
      console.error('Error loading rooms:', error)
      toast.error('Failed to load hostel accommodation records.')
    } finally {
      setLoading(false)
    }
  }

  const handleOpenRoommateMatching = async () => {
    setRoommateModalOpen(true)
    try {
      setMatchingLoading(true)
      const response = await api.getRoommateMatches()
      setRoommateMatches(response.data || [])
    } catch (error) {
      console.error('Error fetching roommate matches:', error)
      toast.error('Failed to calculate roommate compatibility.')
    } finally {
      setMatchingLoading(false)
    }
  }

  const handleAllotRoommates = async (match) => {
    if (!match.roomId) {
      toast.error('No vacant room is currently recommended/available for this pairing.')
      return
    }
    
    try {
      await api.allotRoommates({
        student1_id: match.student1_id,
        student2_id: match.student2_id,
        room1_id: match.roomId,
        room2_id: match.roomId2 || null,
        allotment_date: new Date().toISOString().split('T')[0]
      })
      toast.success('Roommate pairing successfully allotted to rooms!')
      setRoommateModalOpen(false)
      loadRooms()
    } catch (error) {
      console.error('Error alloting roommates:', error)
      toast.error(error.response?.data?.detail || 'Failed to allot roommate pairing.')
    }
  }


  const handleVacateRoom = async (bedRecordId) => {
    const todayStr = new Date().toISOString().split('T')[0]
    if (window.confirm("Are you sure you want to vacate this student from their bed slot?")) {
      try {
        await api.vacateRoom(bedRecordId, todayStr)
        toast.success("Bed slot successfully vacated!")
        loadRooms()
        loadStats()
      } catch (error) {
        console.error("Error vacating bed:", error)
        toast.error("Failed to vacate occupant.")
      }
    }
  }

  const handleOpenAllotModal = (roomRow) => {
    setSelectedRoomToAllot(roomRow)
    setAllotStudentId('')
    setAllotDate(new Date().toISOString().split('T')[0])
    setAllotModalOpen(true)
  }

  const handleAllotBedSubmit = async (e) => {
    e.preventDefault()
    if (!allotStudentId) {
      toast.error("Select a student to allot.")
      return
    }
    
    const vacantBed = selectedRoomToAllot?.beds?.find(b => !b.is_occupied)
    if (!vacantBed) {
      toast.error("No vacant bed slot is available in this room.")
      return
    }

    try {
      await api.allotRoom({
        hostel_id: vacantBed.id,
        student_id: parseInt(allotStudentId),
        allotment_date: allotDate
      })
      toast.success("Student successfully allotted to room bed slot!")
      setAllotModalOpen(false)
      loadRooms()
      loadStats()
    } catch (error) {
      console.error("Error allotting student to room:", error)
      toast.error(error.response?.data?.detail || "Failed to allot room.")
    }
  }


  const onSubmit = async (data) => {
    try {
      await api.createRoom(data)
      toast.success('New hostel room record registered!')
      setModalOpen(false)
      reset()
      loadRooms()
    } catch (error) {
      console.error('Error creating room:', error)
      toast.error('Failed to register hostel room.')
    }
  }

  const studentNameMap = {}
  studentsList.forEach(s => {
    studentNameMap[s.id] = s.name
  })

  const roomStatsMap = {}
  rooms.forEach(r => {
    const key = `${r.hostel_name.trim()}_${r.room_number.trim()}`
    if (!roomStatsMap[key]) {
      roomStatsMap[key] = {
        total: 0,
        occupied: 0,
        students: []
      }
    }
    roomStatsMap[key].total += 1
    if (r.is_occupied) {
      roomStatsMap[key].occupied += 1
    }
    if (r.student_id) {
      roomStatsMap[key].students.push(r.student_id)
    }
  })

  const columns = [
    { 
      key: 'hostel_name', 
      label: 'Hostel Name',
      render: (row) => (
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs">
            <Home size={13} />
          </div>
          <span className="font-semibold text-slate-800 dark:text-slate-200">{row.hostel_name}</span>
        </div>
      )
    },
    { 
      key: 'room_number', 
      label: 'Room No.',
      render: (row) => <Badge variant="neutral" className="text-[10px] font-bold">Room {row.room_number}</Badge>
    },
    { 
      key: 'room_type', 
      label: 'Accomm. Type',
      render: (row) => {
        const typeNames = {
          single: 'Single Occupancy',
          double: 'Double Sharing',
          triple: 'Triple Sharing'
        }
        return <span className="font-semibold text-slate-650 dark:text-slate-350 capitalize">{typeNames[row.room_type.toLowerCase()] || `${row.room_type} Sharing`}</span>
      }
    },
    { 
      key: 'block', 
      label: 'Hostel Block', 
      render: (row) => <span className="font-medium text-slate-700 dark:text-slate-300">Block {row.block}</span>
    },
    { 
      key: 'monthly_rent', 
      label: 'Monthly Rent',
      render: (row) => <span className="font-bold text-slate-800 dark:text-slate-100">₹{row.monthly_rent?.toLocaleString()}</span>
    },
    {
      key: 'is_occupied',
      label: 'Occupancy Status',
      render: (row) => {
        const total = row.total_beds
        const occupied = row.occupied_beds
        
        if (occupied === 0) {
          return (
            <Badge variant="success" className="text-[10px] font-bold">
              Vacant ({total} beds free)
            </Badge>
          )
        } else if (occupied === total) {
          return (
            <Badge variant="danger" className="text-[10px] font-bold">
              Fully Occupied
            </Badge>
          )
        } else {
          const remaining = total - occupied
          return (
            <Badge variant="warning" className="text-[10px] font-bold">
              {occupied}/{total} Beds Occupied
            </Badge>
          )
        }
      },
    },
    {
      key: 'occupants',
      label: 'Current Occupants',
      render: (row) => {
        if (row.occupant_details.length === 0) {
          return <span className="text-xs text-slate-405 font-medium italic">No occupants</span>
        }
        return (
          <div className="flex flex-col gap-1.5 justify-start">
            {row.occupant_details.map(oc => {
              const name = studentNameMap[oc.student_id] || `Student #${oc.student_id}`
              return (
                <div key={oc.bed_record_id} className="inline-flex items-center justify-between gap-3 p-2 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-border dark:border-slate-700/60 w-56 text-left">
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-slate-700 dark:text-slate-200 truncate">{name}</p>
                    <p className="text-[9px] text-slate-400 font-semibold uppercase tracking-wide">Allotted: {oc.allotment_date || 'N/A'}</p>
                  </div>
                  {isAdmin && (
                    <button
                      onClick={() => handleVacateRoom(oc.bed_record_id)}
                      className="text-[9px] font-extrabold text-red-500 hover:text-red-650 bg-red-500/5 hover:bg-red-500/10 px-2 py-1 rounded-lg border border-red-200 dark:border-red-900/40 transition-colors shrink-0"
                      title="Vacate Bed Slot"
                    >
                      Vacate
                    </button>
                  )}
                </div>
              )
            })}
          </div>
        )
      }
    },
    {
      key: 'actions',
      label: 'Tenancy Actions',
      render: (row) => {
        const hasFreeBeds = row.total_beds > row.occupied_beds
        return (
          isAdmin && hasFreeBeds ? (
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => handleOpenAllotModal(row)}
              className="h-8 text-primary hover:bg-primary/10 font-bold text-xs"
            >
              + Allot Bed
            </Button>
          ) : (
            <span className="text-xs text-slate-400">-</span>
          )
        )
      }
    }
  ]

  const filterOptions = [
    {
      name: 'occupancy',
      label: 'Occupancy Filter',
      options: [
        { value: 'occupied', label: 'Occupied' },
        { value: 'vacant', label: 'Vacant' },
      ]
    }
  ]

  const studentRoom = studentProfile ? rooms.find(r => r.student_id === studentProfile.id) : null
  const filteredRooms = role === 'student'
    ? (studentProfile && studentRoom 
        ? rooms.filter(r => r.hostel_name === studentRoom.hostel_name && r.room_number === studentRoom.room_number) 
        : [])
    : rooms

  // Consolidated room listing logic to eliminate duplicates in view
  const consolidatedRooms = []
  const seenRooms = new Set()
  
  filteredRooms.forEach(room => {
    const key = `${room.hostel_name.trim()}_${room.room_number.trim()}`
    if (!seenRooms.has(key)) {
      seenRooms.add(key)
      const beds = filteredRooms.filter(r => r.hostel_name.trim() === room.hostel_name.trim() && r.room_number.trim() === room.room_number.trim())
      consolidatedRooms.push({
        ...room,
        beds: beds,
        total_beds: beds.length,
        occupied_beds: beds.filter(b => b.is_occupied).length,
        occupant_details: beds.filter(b => b.is_occupied).map(b => ({
          bed_record_id: b.id,
          student_id: b.student_id,
          allotment_date: b.allotment_date
        }))
      })
    }
  })

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Hostel Accommodation Registry" 
        description="Oversee residential halls, allocate rooms, view tenancy stats, and schedule room cleaning updates."
      >
        {isAdmin && (
          <Button 
            onClick={() => setModalOpen(true)} 
            className="flex items-center gap-1.5 shadow-sm"
            size="sm"
          >
            <Plus size={15} />
            Register Room
          </Button>
        )}
      </PageHeader>

      {/* 📊 Hostel KPI Stat Cards */}
      {isAdmin && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 text-left">
          <StatCard 
            title="Total Bed Slots" 
            value={hostelStats?.total_rooms || 0} 
            icon={Home} 
            color="primary" 
            loading={statsLoading} 
          />
          <StatCard 
            title="Occupied Beds" 
            value={hostelStats?.occupied_rooms || 0} 
            icon={CheckCircle2} 
            color="danger" 
            loading={statsLoading} 
          />
          <StatCard 
            title="Available Beds" 
            value={hostelStats?.vacant_rooms || 0} 
            icon={XCircle} 
            color="success" 
            loading={statsLoading} 
          />
          <StatCard 
            title="Occupancy Rate" 
            value={hostelStats?.total_rooms ? `${((hostelStats.occupied_rooms / hostelStats.total_rooms) * 100).toFixed(1)}%` : '0%'} 
            icon={BarChart3} 
            color="warning" 
            loading={statsLoading} 
          />
        </div>
      )}

      {/* 🧠 AI Roommate & Utility Optimizer Panel */}
      {isAdmin && (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-left">
          {/* Roommate Optimizer Card */}
          <div className="lg:col-span-2 bg-gradient-to-r from-primary/5 via-primary/10 to-transparent border border-primary/20 dark:border-primary/30 p-6 rounded-2xl flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/20 text-primary dark:text-primary-300 text-xs font-bold uppercase tracking-wider">
                <Sparkles size={12} />
                AI Roommate Compatibility Matcher
              </div>
              <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">
                Auto-Optimize Roommate Compatibility
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-xl leading-relaxed">
                EduManage AI parses student sleeping patterns, academic departments, study hours, and behavioral logs to generate ideal roommate pairings, reducing residential hall conflicts.
              </p>
            </div>
            <Button 
              onClick={handleOpenRoommateMatching}
              variant="primary" 
              className="flex items-center gap-1.5 whitespace-nowrap self-stretch md:self-auto justify-center"
            >
              <Users size={14} />
              Find Match Pairings
            </Button>
          </div>

          {/* Utility Energy Optimizer Card */}
          <div className="bg-slate-50 dark:bg-slate-800/40 border border-border dark:border-slate-700/60 p-6 rounded-2xl flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 text-xs font-bold uppercase tracking-wider">
                <Cpu size={12} />
                AI Utility Energy Forecast
              </div>
              <div className="flex items-baseline gap-2 pt-1 text-left">
                <span className="text-2xl font-extrabold text-slate-800 dark:text-slate-100">
                  {hostelStats?.utility_forecast?.predicted_electricity_kwh?.toLocaleString() || '1,420'} kWh
                </span>
                <span className="text-xs text-slate-400 font-semibold">/ Month Projected</span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-normal text-left">
                Analyzing active layouts and {hostelStats?.utility_forecast?.active_devices_monitored || '24'} occupancy load sensors to forecast grid load.
              </p>
              {hostelStats?.utility_forecast?.ai_insight && (
                <div className="bg-amber-500/5 dark:bg-amber-500/10 border border-amber-500/20 rounded-xl p-3 mt-2 text-left leading-relaxed">
                  <p className="text-[10px] text-amber-700 dark:text-amber-400 font-semibold">
                    💡 AI Facility Recommendation:
                  </p>
                  <p className="text-[10px] text-slate-650 dark:text-slate-350 font-medium mt-0.5 leading-normal">
                    {hostelStats.utility_forecast.ai_insight}
                  </p>
                </div>
              )}
            </div>
            
            <div className="border-t border-border dark:border-slate-700/50 pt-3.5 space-y-2 text-left">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-350">
                <Shield size={13} className="text-rose-500 shrink-0" />
                <span>Preventive AC Maintenance Schedule</span>
              </div>
              <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                {hostelStats?.utility_forecast?.maintenance_schedule?.length > 0 ? (
                  hostelStats.utility_forecast.maintenance_schedule.map((item, idx) => (
                    <div key={idx} className="flex justify-between items-center bg-white dark:bg-slate-900/60 p-2 rounded-lg border border-border dark:border-slate-800 text-[10px] leading-tight transition-all hover:border-rose-500/30">
                      <div className="min-w-0">
                        <p className="font-semibold text-slate-800 dark:text-slate-200 truncate">{item.room}</p>
                        <p className="text-[9px] text-slate-400 font-medium">{item.device}</p>
                      </div>
                      <Badge variant={item.severity === 'high' ? 'danger' : 'warning'} className="text-[8px] font-bold px-1.5 shrink-0">
                        {item.days_remaining} Days
                      </Badge>
                    </div>
                  ))
                ) : (
                  <p className="text-[10px] text-slate-400 font-semibold py-2">No urgent maintenance flags reported.</p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* 🧠 AI Community Mixer & Notice Planner */}
        <div className="bg-gradient-to-r from-primary/5 via-primary/10 to-transparent border border-primary/20 dark:border-primary/30 p-6 rounded-2xl text-left space-y-4 mt-6">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/20 text-primary dark:text-primary-300 text-xs font-bold uppercase tracking-wider">
                <Users size={12} />
                AI Hostel Event & Community Circular Planner
              </div>
              <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">
                Plan Weekend Building Events & Auto-Broadcast Notices
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-2xl leading-relaxed">
                 EduManage AI reviews active block resident demographics, departments, and sleep cycles to suggest highly custom building events and write beautiful, ready-to-post circular notices.
              </p>
            </div>
            
            <div className="flex items-center gap-2 self-stretch md:self-auto shrink-0">
              <select
                value={targetBlock}
                onChange={(e) => setTargetBlock(e.target.value)}
                className="text-xs font-semibold bg-white dark:bg-slate-800 border border-border dark:border-slate-700 p-2.5 rounded-xl text-slate-700 dark:text-slate-200 outline-none w-48 transition-all focus:border-primary focus:ring-1 focus:ring-primary"
              >
                <option value="A"> Newton Block A</option>
                <option value="B"> Einstein Block B</option>
                <option value="C"> Raman Block C</option>
              </select>
              <Button 
                onClick={() => handleGetHostelEvent(targetBlock)}
                loading={hostelEventLoading}
                variant="primary"
                size="sm"
                className="text-xs font-bold shadow-sm h-[38px] shrink-0"
              >
                Design Community Event
              </Button>
            </div>
          </div>

          {/* AI Event Circular result card */}
          {(hostelEventLoading || hostelEvent) && (
            <div className="border-t border-primary/20 dark:border-primary/30 pt-4 mt-2 space-y-4">
              {hostelEventLoading ? (
                <div className="flex flex-col items-center justify-center py-8">
                  <div className="w-6 h-6 border-3 border-primary border-t-transparent rounded-full animate-spin"></div>
                  <p className="mt-3 text-xs text-slate-500 font-semibold">Analyzing resident demographic branches and late-night habits to plan events...</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Left Column: Event details */}
                  <div className="lg:col-span-1 bg-white dark:bg-slate-900/60 p-5 rounded-2xl border border-border dark:border-slate-800 shadow-sm space-y-3">
                    <div className="flex justify-between items-center">
                      <Badge variant="primary" className="text-[9px] font-extrabold px-1.5 py-0.5 uppercase tracking-wider">{hostelEvent.category}</Badge>
                      <span className="text-[10px] text-slate-400 font-bold">Block: {targetBlock} Block</span>
                    </div>
                    <h4 className="font-extrabold text-sm text-slate-800 dark:text-slate-200 mt-1">{hostelEvent.title}</h4>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed pt-1">{hostelEvent.description}</p>
                  </div>
                  
                  {/* Right Column: Circular preview & Broadcast deck */}
                  <div className="lg:col-span-2 bg-white dark:bg-slate-900/60 p-5 rounded-2xl border border-border dark:border-slate-800 shadow-sm flex flex-col justify-between gap-4">
                    <div className="space-y-2">
                      <p className="text-[10px] font-bold text-primary uppercase flex items-center gap-1">
                        📢 Ready-to-Broadcast Notice Preview
                      </p>
                      <div className="bg-slate-50 dark:bg-slate-950/60 p-5 rounded-xl border border-border dark:border-slate-800/80 text-slate-700 dark:text-slate-350 leading-relaxed text-left">
                        {renderFormattedRoadmap(hostelEvent.circular_message)}
                      </div>
                    </div>
                    
                    <div className="flex justify-end pt-1">
                      <Button 
                        onClick={handleBroadcastHostelEvent}
                        variant="primary" 
                        size="xs"
                        className="text-[10px] font-extrabold px-3 py-2 flex items-center gap-1 bg-emerald-500 hover:bg-emerald-600 text-white shrink-0 shadow-sm border-0"
                      >
                        Publish AI Notice to Building Circular
                      </Button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </>
    )}

      <div className="enterprise-card p-6 border-border dark:border-slate-800">
        <EnterpriseTable
          columns={columns}
          data={consolidatedRooms}
          totalItems={consolidatedRooms.length}
          loading={loading}
          page={page}
          limit={limit}
          onPageChange={setPage}
          onLimitChange={setLimit}
          onFilterChange={(filters) => setOccupancyFilter(filters.occupancy)}
          filterOptions={role === 'student' ? [] : filterOptions}
          searchPlaceholder="Search rooms by hostel name or block..."
          exportFileName="hostel_room_records"
        />
      </div>

      {/* Add Hostel Room Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Register Hostel Room Allocation" size="md">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 text-left">
          <Input 
            label="Hostel Hall Name" 
            placeholder="e.g. Newton Hall" 
            error={errors.hostel_name}
            {...register('hostel_name', { required: 'Hostel name is required' })} 
          />

          <Input 
            label="Room Identifier No." 
            placeholder="e.g. 302-B" 
            error={errors.room_number}
            {...register('room_number', { required: 'Room number is required' })} 
          />

          <Select 
            label="Room Accommodation Type"
            placeholder="Select Type"
            options={[
              { value: 'single', label: 'Single Occupancy' },
              { value: 'double', label: 'Double Occupancy Sharing' },
              { value: 'triple', label: 'Triple Occupancy Sharing' },
            ]}
            error={errors.room_type}
            {...register('room_type', { required: 'Type is required' })}
          />

          <Input 
            label="Floor Location Number" 
            type="number"
            placeholder="e.g. 3" 
            error={errors.floor_number}
            {...register('floor_number', { required: 'Floor is required' })} 
          />

          <Input 
            label="Block Segment" 
            placeholder="e.g. A Block" 
            error={errors.block}
            {...register('block', { required: 'Block is required' })} 
          />

          <Input 
            label="Monthly Rental Value (INR)" 
            type="number"
            placeholder="e.g. 8500" 
            error={errors.monthly_rent}
            {...register('monthly_rent', { required: 'Monthly rent is required' })} 
          />

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-border dark:border-slate-800">
            <Button variant="secondary" size="md" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="md">
              Create Room
            </Button>
          </div>
        </form>
      </Modal>

      {/* AI Roommate Matcher Modal */}
      <Modal isOpen={roommateModalOpen} onClose={() => setRoommateModalOpen(false)} title="🧠 EduManage AI Roommate Matcher" size="lg">
        <div className="space-y-4 text-left">
          <div className="p-4 bg-primary/5 rounded-xl border border-primary/20 text-sm leading-relaxed text-slate-700 dark:text-slate-350">
            <p className="font-semibold text-primary dark:text-primary-300 flex items-center gap-1.5 mb-1">
              <Sparkles size={14} /> AI Recommendation Engine Report
            </p>
            The matching algorithm has calculated roommate compatibility coefficients by reviewing course semesters, branch workloads, sleeping patterns, and student feedback logs.
          </div>

          <div className="space-y-3 max-h-96 overflow-y-auto pt-2">
            {matchingLoading ? (
              <div className="flex flex-col items-center justify-center py-12">
                <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
                <p className="mt-4 text-xs text-slate-500 font-semibold">Running real-time database matching query...</p>
              </div>
            ) : roommateMatches.length === 0 ? (
              <div className="text-center py-12 text-slate-400 text-xs font-semibold">
                No active students registered for roommate pairing matching.
              </div>
            ) : (
              roommateMatches.map((match, i) => (
              <div key={i} className="p-4 bg-slate-50 dark:bg-slate-800/40 border border-border dark:border-slate-700/60 rounded-xl space-y-3">
                <div className="flex justify-between items-center pb-2 border-b border-border dark:border-slate-700/40">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Option #{i+1} Match</span>
                  <Badge variant="success" className="text-xs font-extrabold px-2 py-0.5">{match.matchScore}% Match</Badge>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs font-bold text-slate-400">Student A</p>
                    <p className="font-semibold text-slate-800 dark:text-slate-200 text-sm mt-0.5">{match.student1}</p>
                    <p className="text-[10px] text-slate-500">{match.dept1} ({match.sem1}) | {match.sleep1}</p>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-400">Student B</p>
                    <p className="font-semibold text-slate-800 dark:text-slate-200 text-sm mt-0.5">{match.student2}</p>
                    <p className="text-[10px] text-slate-500">{match.dept2} ({match.sem2}) | {match.sleep2}</p>
                  </div>
                </div>
                
                <p className="text-xs text-slate-600 dark:text-slate-400 bg-white dark:bg-slate-800 border border-border dark:border-slate-700 p-2.5 rounded-lg leading-relaxed">
                  <span className="font-bold text-primary dark:text-primary-400">AI Logic:</span> {match.reason}
                </p>

                <div className="pt-2 border-t border-border dark:border-slate-700/40 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase block">Suggested Vacant Room</span>
                    <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">{match.roomName}</span>
                  </div>
                  {match.roomId && (
                    <Button 
                      onClick={() => handleAllotRoommates(match)}
                      variant="primary" 
                      size="sm"
                      className="text-xs font-bold px-3 py-1 shadow-sm shrink-0"
                    >
                      Allot Roommates to Room
                    </Button>
                  )}
                </div>
              </div>
            )))}
          </div>

          <div className="flex items-center justify-end pt-4 border-t border-border dark:border-slate-800">
            <Button variant="secondary" size="md" onClick={() => setRoommateModalOpen(false)}>
              Close Optimizer Report
            </Button>
          </div>
        </div>
      </Modal>

      {/* Allot Bed Modal */}
      <Modal isOpen={allotModalOpen} onClose={() => setAllotModalOpen(false)} title="📋 Allot Hostel Bed Slot" size="md">
        <form onSubmit={handleAllotBedSubmit} className="space-y-4 text-left">
          <div className="p-3.5 bg-slate-50 dark:bg-slate-800/40 border border-border dark:border-slate-700/60 rounded-xl space-y-1">
            <p className="text-[10px] font-bold text-slate-400 uppercase font-semibold">Target Accommodation</p>
            <p className="text-sm font-bold text-slate-800 dark:text-slate-200">
              {selectedRoomToAllot?.hostel_name} &nbsp;·&nbsp; Room {selectedRoomToAllot?.room_number} ({selectedRoomToAllot?.block})
            </p>
            <p className="text-xs text-slate-500 font-medium">
              Free bed slots available: {selectedRoomToAllot?.total_beds - selectedRoomToAllot?.occupied_beds} bed(s)
            </p>
          </div>

          <div className="space-y-1.5 text-left">
            <label className="text-xs font-bold text-slate-750 dark:text-slate-350">Select Active Student</label>
            <select
              value={allotStudentId}
              onChange={(e) => setAllotStudentId(e.target.value)}
              className="w-full text-xs font-semibold bg-white dark:bg-slate-800 border border-border dark:border-slate-700 p-3 rounded-xl text-slate-750 dark:text-slate-200 outline-none transition-all focus:border-primary focus:ring-1 focus:ring-primary"
              required
            >
              <option value="">-- Select Unallotted Student --</option>
              {studentsList.filter(s => !rooms.map(r => r.student_id).filter(Boolean).includes(s.id)).map(s => (
                <option key={s.id} value={s.id}>
                  {s.name} (ID: {s.id} · {s.department} · Year {s.year})
                </option>
              ))}
            </select>
            <p className="text-[10px] text-slate-400 font-medium">Only showing students not currently assigned to residential halls.</p>
          </div>

          <div className="space-y-1.5 text-left">
            <label className="text-xs font-bold text-slate-755 dark:text-slate-350">Allotment Effective Date</label>
            <input 
              type="date"
              value={allotDate}
              onChange={(e) => setAllotDate(e.target.value)}
              className="w-full text-xs font-semibold bg-white dark:bg-slate-800 border border-border dark:border-slate-700 p-3 rounded-xl text-slate-750 dark:text-slate-200 outline-none transition-all focus:border-primary focus:ring-1 focus:ring-primary"
              required
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-border dark:border-slate-800">
            <Button variant="secondary" size="md" onClick={() => setAllotModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="md" className="flex items-center gap-1 font-bold shadow-sm">
              Confirm Allotment
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
export default Hostel
