
import axiosInstance from '../api/axiosInstance'

export const getAdminOrders = async (search = '', status = '') => {
    try {
        const response = await axiosInstance.get('/AdminOrders', {
            params: { search, status }
        })

        return response.data
    } catch (error) {
        console.error(
            'Error fetching admin orders:',
            error.response?.data || error.message
        )
        throw error
    }
}

export const updateAdminOrderStatus = async (id, status) => {
    try {
        const response = await axiosInstance.put(
            `/AdminOrders/${id}/status`,
            status,
            {
                headers: {
                    'Content-Type': 'application/json'
                }
            }
        )

        return response.data
    } catch (error) {
        console.error(
            'Error updating order status:',
            error.response?.data || error.message
        )
        throw error
    }
}
