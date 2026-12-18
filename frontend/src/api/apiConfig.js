
export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api'

// Remove /api to get the backend server address for uploaded images.
export const API_ORIGIN = API_BASE_URL.replace(/\/api\/?$/, '')
