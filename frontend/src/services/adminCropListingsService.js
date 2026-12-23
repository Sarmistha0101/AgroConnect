
import axiosInstance from '../api/axiosInstance'

// Get all crop listings with optional search and active status filter
export const getAdminCropListings = async (
  search = '',
  isActive = ''
) => {
  try {
    const params = {}

    if (search.trim()) {
      params.search = search.trim()
    }

    if (isActive !== '') {
      params.isActive = isActive
    }

    const response = await axiosInstance.get(
      '/AdminCropListings',
      { params }
    )

    return response.data
  } catch (error) {
    console.error(
      'Error fetching Admin Crop Listings:',
      error.response?.data || error.message
    )

    throw error
  }
}

// Activate or deactivate a crop listing
export const updateAdminCropListingAvailability = async (
  id,
  isActive
) => {
  try {
    const response = await axiosInstance.patch(
      `/AdminCropListings/${id}/availability`,
      { isActive }
    )

    return response.data
  } catch (error) {
    console.error(
      'Error updating crop listing availability:',
      error.response?.data || error.message
    )

    throw error
  }
}

// Delete a crop listing
export const deleteAdminCropListing = async (id) => {
  try {
    const response = await axiosInstance.delete(
      `/AdminCropListings/${id}`
    )

    return response.data
  } catch (error) {
    console.error(
      'Error deleting crop listing:',
      error.response?.data || error.message
    )

    throw error
  }
}
