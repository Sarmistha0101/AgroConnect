
import axiosInstance from '../api/axiosInstance'

// Get Admin Dashboard overview statistics
export const getAdminDashboard = async () => {
  try {
    const response = await axiosInstance.get(
      '/AdminDashboard/overview'
    )

    return response.data
  } catch (error) {
    console.error(
      'Error fetching Admin Dashboard:',
      error.response?.data || error.message
    )

    throw error
  }
}
