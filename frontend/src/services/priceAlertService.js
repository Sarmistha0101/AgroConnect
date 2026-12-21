import axiosInstance from '../api/axiosInstance'

// Create a new price alert
export const createPriceAlert = async (alertData) => {
  const response = await axiosInstance.post(
    '/PriceAlerts',
    alertData
  )

  return response.data
}

// Get alerts created by the logged-in farmer
export const getMyPriceAlerts = async () => {
  const response = await axiosInstance.get(
    '/PriceAlerts/my-alerts'
  )

  return response.data
}

// Deactivate an existing price alert
export const deactivatePriceAlert = async (id) => {
  const response = await axiosInstance.put(
    `/PriceAlerts/${id}/deactivate`
  )

  return response.data
}