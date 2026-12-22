
import axiosInstance from '../api/axiosInstance'

// Create a new crop recommendation
export const createCropRecommendation = async (recommendationData) => {
  const response = await axiosInstance.post(
    '/CropRecommendations',
    recommendationData
  )

  return response.data
}

// Get all recommendations for the logged-in farmer
export const getMyCropRecommendations = async () => {
  const response = await axiosInstance.get(
    '/CropRecommendations/my-recommendations'
  )

  return response.data
}

// Get a recommendation by ID
export const getCropRecommendationById = async (id) => {
  const response = await axiosInstance.get(
    `/CropRecommendations/${id}`
  )

  return response.data
}
