
import axiosInstance from '../api/axiosInstance'

// Login user using backend API
export const loginUser = async (email, password) => {
  try {
    const response = await axiosInstance.post('/Auth/login', {
      email,
      password,
    })

    const userData = response.data

    // Save JWT token in browser storage
    localStorage.setItem('accessToken', userData.token)

    return userData
  } catch (error) {
    console.error(
      'Login failed:',
      error.response?.data || error.message
    )

    throw error
  }
}
