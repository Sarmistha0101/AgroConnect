
import axiosInstance from '../api/axiosInstance'

// Get Farmer Dashboard information
export const getFarmerDashboard = async () => {
  try {
    const response = await axiosInstance.get('/Dashboard/farmer')

    return response.data
  } catch (error) {
    console.error(
      'Error fetching Farmer Dashboard:',
      error.response?.data || error.message
    )

    throw error
  }
}
