import axiosInstance from '../api/axiosInstance'

// Upload crop image and receive AI prediction
export const predictCropDisease = async (imageFile) => {
  const formData = new FormData()

  formData.append('file', imageFile)

  const response = await axiosInstance.post(
    '/CropDisease/predict',
    formData
  )

  return response.data
}

// Get prediction history for the logged-in farmer
export const getCropDiseaseHistory = async () => {
  const response = await axiosInstance.get('/CropDisease/history')
  return response.data
}