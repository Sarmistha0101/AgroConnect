
import axiosInstance from '../api/axiosInstance'

// Get all users, with optional search and role filters
export const getAdminUsers = async (search = '', role = '') => {
  try {
    const response = await axiosInstance.get('/AdminUsers', {
      params: { search, role }
    })

    return response.data
  } catch (error) {
    console.error(
      'Error fetching Admin Users:',
      error.response?.data || error.message
    )
    throw error
  }
}

// Get individual user details
export const getAdminUserById = async (id) => {
  try {
    const response = await axiosInstance.get(`/AdminUsers/${id}`)
    return response.data
  } catch (error) {
    console.error(
      'Error fetching user details:',
      error.response?.data || error.message
    )
    throw error
  }
}

export const updateAdminUserRole = async (id, role) => {
  try {
    const response = await axiosInstance.put(
      `/AdminUsers/${id}/role`,
      { role }
    )

    return response.data
  } catch (error) {
    console.error(
      'Error updating user role:',
      error.response?.data || error.message
    )

    throw error
  }
}