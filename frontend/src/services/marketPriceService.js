import axiosInstance from '../api/axiosInstance'

// Get all available markets
export const getMarkets = async () => {
  const response = await axiosInstance.get('/MarketPrices/markets')
  return response.data
}

// Get market prices with optional filters
export const getMarketPrices = async (filters = {}) => {
  const params = {}

  if (filters.cropCategoryId) {
    params.cropCategoryId = filters.cropCategoryId
  }

  if (filters.marketId) {
    params.marketId = filters.marketId
  }

  if (filters.state) {
    params.state = filters.state
  }

  if (filters.district) {
    params.district = filters.district
  }

  if (filters.fromDate) {
    params.fromDate = filters.fromDate
  }

  if (filters.toDate) {
    params.toDate = filters.toDate
  }

  const response = await axiosInstance.get('/MarketPrices', { params })
  return response.data
}