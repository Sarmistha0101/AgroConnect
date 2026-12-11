
import axiosInstance from '../api/axiosInstance'

// Get my crop listings
export const getMyCropListings = async () => {
  const response = await axiosInstance.get(
    '/CropListings/my-listings'
  )
  return response.data
}

// Get all crop categories
export const getCropCategories = async () => {
  const response = await axiosInstance.get(
    '/CropCategories'
  )
  return response.data
}

// Create a new crop listing
export const createCropListing = async (listingData) => {
  const response = await axiosInstance.post(
    '/CropListings',
    listingData
  )
  return response.data
}

// Update an existing crop listing
export const updateCropListing = async (id, listingData) => {
  const response = await axiosInstance.put(
    `/CropListings/${id}`,
    listingData
  )
  return response.data
}

// Delete an existing crop listing
export const deleteCropListing = async (id) => {
  const response = await axiosInstance.delete(
    `/CropListings/${id}`
  )
  return response.data
}

// Update crop listing availability (Active / Inactive)
export const updateCropListingAvailability = async (id, isActive) => {
  const response = await axiosInstance.patch(
    `/CropListings/${id}/availability`,
    { isActive }
  )

  return response.data
}

// Get all active crop listings
export const getAllCropListings = async () => {
  const response = await axiosInstance.get('/CropListings')
  return response.data
}

// Upload crop listing image
export const uploadCropListingImage = async (id, imageFile) => {
  const formData = new FormData()

  formData.append('image', imageFile)

  const response = await axiosInstance.post(
    `/CropListings/${id}/image`,
    formData,
    {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    }
  )

  return response.data
}