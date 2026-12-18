
import axios from 'axios'
import { API_BASE_URL } from './apiConfig'

const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
})

// Request interceptor
axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('accessToken')

    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }

    // Let Axios/browser set the correct multipart boundary for FormData.
    if (config.data instanceof FormData) {
      delete config.headers['Content-Type']
    } else if (!config.headers['Content-Type']) {
      config.headers['Content-Type'] = 'application/json'
    }

    return config
  },
  (error) => Promise.reject(error)
)

export default axiosInstance
