
import axiosInstance from '../api/axiosInstance'

// Register a new Farmer or Buyer
export const registerUser = async (userData) => {
  try {
    const response = await axiosInstance.post(
      '/Auth/register',
      {
        fullName: userData.fullName,
        email: userData.email,
        password: userData.password,
        address: userData.address,
        role: userData.role,
      }
    )

    return response.data
  } catch (error) {
    console.error(
      'Registration failed:',
      error.response?.data || error.message
    )

    throw error
  }
}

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
