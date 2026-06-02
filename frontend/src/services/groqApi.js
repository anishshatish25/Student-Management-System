import axios from 'axios'

/**
 * Call the secure backend FastAPI endpoint to run Groq Llama 3 completions,
 * completely bypassing client-side browser CORS restrictions and protecting the API key.
 */
export const callGroq = async (prompt) => {
  try {
    const token = localStorage.getItem('access_token')
    const headers = {
      'Content-Type': 'application/json'
    }
    if (token) {
      headers.Authorization = `Bearer ${token}`
    }
    
    const response = await axios.post(
      'http://localhost:8000/students/generate-narrative',
      { prompt },
      { headers }
    )
    return response.data?.narrative || ''
  } catch (error) {
    console.error('Secure Groq Client Dispatcher Error:', error)
    const errorDetails = error.response?.data?.detail || error.message
    throw new Error(errorDetails)
  }
}
