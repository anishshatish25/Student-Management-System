import axios from 'axios'

const API_BASE_URL = 'http://localhost:8000'

const api = axios.create({
  baseURL: API_BASE_URL,
})

// Request interceptor to attach token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

// Response interceptor to handle 401
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('access_token')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

// AUTH
export const registerUser = (data) => api.post('/auth/register', data)
export const loginUser = (data) => api.post('/auth/login', data)
export const getMe = () => api.get('/auth/me')

// STUDENTS
export const getStudents = (skip = 0, limit = 10, department = null, search = null) =>
  api.get('/students', { params: { skip, limit, department, search } })
export const createStudent = (data) => api.post('/students', data)
export const updateStudent = (id, data) => api.put(`/students/${id}`, data)
export const deleteStudent = (id) => api.delete(`/students/${id}`)
export const getStudentStats = () => api.get('/students/stats')

// FEES
export const getFees = (skip = 0, limit = 10, status = null, fee_type = null) =>
  api.get('/fees', { params: { skip, limit, status, fee_type } })
export const createFee = (data) => api.post('/fees', data)
export const payFee = (data) => api.post('/fees/pay', data)
export const getFeesByStudent = (studentId) => api.get(`/fees/student/${studentId}`)
export const getFeeSummary = (studentId) => api.get(`/fees/summary/${studentId}`)
export const getOverdueFees = () => api.get('/fees/overdue')
export const getFeeStats = () => api.get('/fees/stats')

// SEMESTER
export const getSemesters = (skip = 0, limit = 10, academic_year = null) =>
  api.get('/semesters', { params: { skip, limit, academic_year } })
export const createSemester = (data) => api.post('/semesters', data)
export const updateSemester = (id, data) => api.put(`/semesters/${id}`, data)
export const getSemestersByStudent = (studentId) => api.get(`/semesters/student/${studentId}`)
export const getSemesterStats = (academic_year) =>
  api.get('/semesters/stats', { params: { academic_year } })
export const getSemesterAiAdvisor = (studentId) =>
  api.post('/semesters/ai-advisor', { student_id: studentId })

// HOSTEL
export const getRooms = (skip = 0, limit = 10, is_occupied = null, block = null) =>
  api.get('/hostel/rooms', { params: { skip, limit, is_occupied, block } })
export const createRoom = (data) => api.post('/hostel/rooms', data)
export const allotRoom = (data) => api.post('/hostel/allot', data)
export const vacateRoom = (id, vacatingDate) =>
  api.post(`/hostel/vacate/${id}`, null, { params: { vacating_date: vacatingDate } })
export const getHostelStats = () => api.get('/hostel/stats')
export const getRoommateMatches = () => api.get('/hostel/roommate-matches')
export const allotRoommates = (data) => api.post('/hostel/allot-roommates', data)
export const getHostelAiEvents = (block) => api.post('/hostel/ai-events', { block })

// ATTENDANCE
export const markAttendance = (data) => api.post('/attendance', data)
export const getAttendance = (date_filter = null, course_id = null, skip = 0, limit = 100) =>
  api.get('/attendance', { params: { date_filter, course_id, skip, limit } })
export const getAttendanceByStudent = (studentId) => api.get(`/attendance/student/${studentId}`)
export const getAttendanceSummary = (studentId, courseId) =>
  api.get(`/attendance/summary/${studentId}`, { params: { course_id: courseId } })
export const getLowAttendance = (threshold = 75) =>
  api.get('/attendance/low-attendance', { params: { threshold } })

// COURSES
export const getCourses = (skip = 0, limit = 10, department = null, semester_number = null) =>
  api.get('/courses', { params: { skip, limit, department, semester_number } })
export const createCourse = (data) => api.post('/courses', data)
export const updateCourse = (id, data) => api.put(`/courses/${id}`, data)
export const deleteCourse = (id) => api.delete(`/courses/${id}`)

// LIBRARY
export const issueBook = (data) => api.post('/library/issue', data)
export const returnBook = (data) => api.post('/library/return', data)
export const getLibraryRecords = (skip = 0, limit = 10, status = null) =>
  api.get('/library', { params: { skip, limit, status } })
export const getLibraryByStudent = (studentId) => api.get(`/library/student/${studentId}`)
export const getOverdueBooks = () => api.get('/library/overdue')
export const getLibraryForecast = () => api.get('/library/demand-forecast')
export const createProcurementOrder = (data) => api.post('/library/procurements', data)
export const getProcurementOrders = () => api.get('/library/procurements')
export const receiveProcurementOrder = (id) => api.put(`/library/procurements/${id}/receive`)
export const getLibraryAiResearch = (topic) => api.post('/library/ai-research', { topic })


// PLACEMENT
export const getPlacements = (skip = 0, limit = 10, status = null, company_name = null) =>
  api.get('/placement', { params: { skip, limit, status, company_name } })
export const addPlacement = (data) => api.post('/placement', data)
export const updatePlacement = (id, data) => api.put(`/placement/${id}`, data)
export const getPlacementsByStudent = (studentId) => api.get(`/placement/student/${studentId}`)
export const getPlacementStats = () => api.get('/placement/stats')

// GRIEVANCE
export const raiseGrievance = (data) => api.post('/grievances', data)
export const getGrievances = (skip = 0, limit = 10, status = null, category = null, priority = null) =>
  api.get('/grievances', { params: { skip, limit, status, category, priority } })
export const updateGrievance = (id, data) => api.put(`/grievances/${id}`, data)
export const getGrievancesByStudent = (studentId) => api.get(`/grievances/student/${studentId}`)
export const getGrievanceStats = () => api.get('/grievances/stats')
export const getGrievanceAiResponse = (id) => api.post('/grievances/ai-response', { grievance_id: id })

// NOTIFICATIONS
export const getNotifications = (skip = 0, limit = 10, notification_type = null) =>
  api.get('/notifications', { params: { skip, limit, notification_type } })
export const createNotification = (data) => api.post('/notifications', data)
export const getNotificationsForDepartment = (department) =>
  api.get(`/notifications/department/${department}`)
export const deactivateNotification = (id) => api.put(`/notifications/${id}/deactivate`)
