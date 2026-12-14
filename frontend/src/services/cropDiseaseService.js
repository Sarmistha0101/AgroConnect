
import axiosInstance from '../api/axiosInstance'

// Send a crop leaf image to the AI prediction API
export const predictCropDisease = async (imageFile) => {
  const formData = new FormData()

  formData.append('file', imageFile)

  const response = await axiosInstance.post(
    '/CropDisease/predict',
    formData,
    {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    }
  )

  return response.data
}
