
import axiosInstance from '../api/axiosInstance'

// Get the logged-in user's profile
export const getMyProfile = async () => {
  const response = await axiosInstance.get('/Profile/me')
  return response.data
}

// Update the logged-in user's profile
export const updateMyProfile = async (profileData) => {
  const response = await axiosInstance.put(
    '/Profile/me',
    profileData
  )

  return response.data
}
