
import axiosInstance from '../api/axiosInstance'

// Place a new order
export const createOrder = async (orderData) => {
  const response = await axiosInstance.post(
    '/Orders',
    orderData
  )

  return response.data
}

// Get all orders placed by the logged-in buyer
export const getBuyerOrders = async () => {
  const response = await axiosInstance.get('/Orders/buyer')

  return response.data
}

// Get details of a specific buyer order
export const getBuyerOrderById = async (id) => {
  const response = await axiosInstance.get(
    `/Orders/buyer/${id}`
  )

  return response.data
}

// Cancel a buyer's pending order
export const cancelBuyerOrder = async (id) => {
  const response = await axiosInstance.post(
    `/Orders/${id}/cancel`
  )

  return response.data
}

 
// Get all orders received by the logged-in farmer
export const getFarmerOrders = async () => {
  const response = await axiosInstance.get('/Orders/farmer')

  return response.data
}

// Update the status of a farmer's order
export const updateFarmerOrderStatus = async (id, status) => {
  const response = await axiosInstance.put(
    `/Orders/${id}/status`,
    status,
    {
      headers: {
        'Content-Type': 'application/json'
      }
    }
  )

  return response.data
}
