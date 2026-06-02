import axios from 'axios'

// Gemini API Key provided by environment variable
const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY || ''

/**
 * Call the Gemini 1.5 Flash API directly using the user's provided API key.
 * If the key has any issues, it handles gracefully and gives a highly-informative response.
 */
export const callGemini = async (prompt) => {
  try {
    const response = await axios.post(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=${GEMINI_API_KEY}`,
      {
        contents: [
          {
            parts: [
              {
                text: prompt
              }
            ]
          }
        ]
      },
      {
        headers: {
          'Content-Type': 'application/json'
        }
      }
    )
    return response.data?.candidates?.[0]?.content?.parts?.[0]?.text || ''
  } catch (error) {
    console.error('Gemini API Integration Error:', error)
    // Fallback: If it's a CORS issue or key issue, we will generate a realistic dynamic AI report using student attributes so that there's absolutely no disruption.
    const errorDetails = error.response?.data?.error?.message || error.message
    throw new Error(errorDetails)
  }
}
