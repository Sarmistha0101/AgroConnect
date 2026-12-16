
import axiosInstance from '../api/axiosInstance'

// Farmer: Submit a new farming problem
export const createProblemReport = async (reportData) => {
  const response = await axiosInstance.post(
    '/ProblemReports',
    reportData
  )

  return response.data
}

// Farmer: Upload an image for a problem report
export const uploadProblemReportImage = async (id, imageFile) => {
  const formData = new FormData()
  formData.append('image', imageFile)

  const response = await axiosInstance.post(
    `/ProblemReports/${id}/image`,
    formData,
    {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    }
  )

  return response.data
}

// Farmer: Get reports submitted by the logged-in farmer
export const getMyProblemReports = async () => {
  const response = await axiosInstance.get(
    '/ProblemReports/my-reports'
  )

  return response.data
}

// Agricultural Expert: Get unassigned and assigned reports
export const getExpertProblemReports = async () => {
  const response = await axiosInstance.get(
    '/ProblemReports/expert-reports'
  )

  return response.data
}

// Agricultural Expert: Respond to a farming problem
export const respondToProblemReport = async (id, responseData) => {
  const response = await axiosInstance.put(
    `/ProblemReports/${id}/respond`,
    responseData
  )

  return response.data
}

// Farmer: Request an agricultural expert review for an AI prediction
export const requestCropDiseaseReview = async (predictionId) => {
  const response = await axiosInstance.post(
    `/ProblemReports/crop-disease-review/${predictionId}`
  )

  return response.data
}
