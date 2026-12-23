
import { useEffect, useState } from 'react'
import {
    getAdminOrders,
    updateAdminOrderStatus
} from '../services/adminOrdersService'
import './AdminOrders.css'

function AdminOrders() {
    const [orders, setOrders] = useState([])
    const [search, setSearch] = useState('')
    const [status, setStatus] = useState('')
    const [selectedOrder, setSelectedOrder] = useState(null)
    const [nextStatus, setNextStatus] = useState('')
    const [loading, setLoading] = useState(true)
    const [updating, setUpdating] = useState(false)
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')

    const loadOrders = async () => {
        try {
            setLoading(true)
            setError('')

            const data = await getAdminOrders(search, status)
            setOrders(Array.isArray(data) ? data : [])
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to load orders. Please try again.'
            )
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        loadOrders()
    }, [search, status])

    const formatDate = (date) => {
        if (!date) return 'N/A'

        return new Date(date).toLocaleString('en-IN', {
            dateStyle: 'medium',
            timeStyle: 'short'
        })
    }

    const formatCurrency = (amount) => {
        return `₹${Number(amount || 0).toLocaleString('en-IN', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        })}`
    }

    const getStatusClass = (orderStatus) => {
        return `admin-order-status ${String(orderStatus || '')
            .toLowerCase()}`
    }

    const getAvailableStatuses = (currentStatus) => {
        switch (currentStatus) {
            case 'Pending':
                return ['Confirmed', 'Cancelled']

            case 'Confirmed':
                return ['Shipped']

            case 'Shipped':
                return ['Delivered']

            default:
                return []
        }
    }

    const handleSelectOrder = (order) => {
        setSelectedOrder(order)
        setNextStatus('')
        setError('')
        setSuccess('')
    }

   
const handleUpdateStatus = async () => {
    if (!selectedOrder || !nextStatus) {
        setError('Please select a new order status.')
        return
    }

    try {
        setUpdating(true)
        setError('')
        setSuccess('')

        const response = await updateAdminOrderStatus(
            selectedOrder.id,
            nextStatus
        )

        const updatedOrders = await getAdminOrders(search, status)

        setOrders(Array.isArray(updatedOrders) ? updatedOrders : [])

        const refreshedOrder = Array.isArray(updatedOrders)
            ? updatedOrders.find(
                order => order.id === selectedOrder.id
            )
            : null

        setSelectedOrder(
            refreshedOrder || {
                ...selectedOrder,
                ...response.order
            }
        )

        setNextStatus('')

        setSuccess(
            response.message || 'Order status updated successfully.'
        )

    } catch (err) {
        setError(
            err.response?.data?.message ||
            'Unable to update order status.'
        )
    } finally {
        setUpdating(false)
    }
}


    const statusCounts = {
        Pending: orders.filter(o => o.status === 'Pending').length,
        Confirmed: orders.filter(o => o.status === 'Confirmed').length,
        Shipped: orders.filter(o => o.status === 'Shipped').length,
        Delivered: orders.filter(o => o.status === 'Delivered').length,
        Cancelled: orders.filter(o => o.status === 'Cancelled').length
    }

    const totalValue = orders.reduce(
        (total, order) => total + Number(order.totalAmount || 0),
        0
    )

    const availableStatuses = selectedOrder
        ? getAvailableStatuses(selectedOrder.status)
        : []

    return (
        <div className="admin-orders-page">

            <div className="admin-orders-header">
                <div>
                    <h2>Order Management</h2>
                    <p>Monitor and manage all customer orders.</p>
                </div>

                <button
                    className="admin-orders-refresh"
                    onClick={loadOrders}
                    disabled={loading}
                >
                    {loading ? 'Loading...' : 'Refresh Orders'}
                </button>
            </div>

            {/* Summary Cards */}
            <div className="admin-order-summary">

                <div className="admin-order-card">
                    <h3>Total Orders</h3>
                    <strong>{orders.length}</strong>
                </div>

                <div className="admin-order-card pending-card">
                    <h3>Pending</h3>
                    <strong>{statusCounts.Pending}</strong>
                </div>

                <div className="admin-order-card confirmed-card">
                    <h3>Confirmed</h3>
                    <strong>{statusCounts.Confirmed}</strong>
                </div>

                <div className="admin-order-card shipped-card">
                    <h3>Shipped</h3>
                    <strong>{statusCounts.Shipped}</strong>
                </div>

                <div className="admin-order-card delivered-card">
                    <h3>Delivered</h3>
                    <strong>{statusCounts.Delivered}</strong>
                </div>

                <div className="admin-order-card cancelled-card">
                    <h3>Cancelled</h3>
                    <strong>{statusCounts.Cancelled}</strong>
                </div>

                <div className="admin-order-card">
                    <h3>Order Value</h3>
                    <strong>{formatCurrency(totalValue)}</strong>
                </div>

            </div>

            {/* Search and Filter */}
            <div className="admin-orders-filters">

                <input
                    type="text"
                    placeholder="Search crop, buyer or farmer..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />

                <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                >
                    <option value="">All Statuses</option>
                    <option value="Pending">Pending</option>
                    <option value="Confirmed">Confirmed</option>
                    <option value="Shipped">Shipped</option>
                    <option value="Delivered">Delivered</option>
                    <option value="Cancelled">Cancelled</option>
                </select>

                <button
                    onClick={() => {
                        setSearch('')
                        setStatus('')
                        setSelectedOrder(null)
                        setNextStatus('')
                        setError('')
                        setSuccess('')
                    }}
                >
                    Clear Filters
                </button>

            </div>

            {error && (
                <div className="admin-orders-error">
                    {error}
                </div>
            )}

            {success && (
                <div className="admin-orders-success">
                    {success}
                </div>
            )}

            {/* Orders Table */}
            <div className="admin-orders-table-container">

                {loading ? (
                    <p className="admin-orders-message">
                        Loading orders...
                    </p>
                ) : orders.length === 0 ? (
                    <p className="admin-orders-message">
                        No orders found.
                    </p>
                ) : (

                    <table className="admin-orders-table">
                        <thead>
                            <tr>
                                <th>Order ID</th>
                                <th>Crop</th>
                                <th>Buyer</th>
                                <th>Farmer</th>
                                <th>Quantity</th>
                                <th>Total Amount</th>
                                <th>Status</th>
                                <th>Date</th>
                                <th>Action</th>
                            </tr>
                        </thead>

                        <tbody>
                            {orders.map(order => (
                                <tr key={order.id}>
                                    <td>#{order.id}</td>

                                    <td>{order.cropName}</td>

                                    <td>
                                        <strong>{order.buyerName}</strong>
                                        <small>{order.buyerEmail}</small>
                                    </td>

                                    <td>
                                        <strong>{order.farmerName}</strong>
                                        <small>{order.farmerEmail}</small>
                                    </td>

                                    <td>
                                        {order.quantity} {order.unit}
                                    </td>

                                    <td>
                                        {formatCurrency(order.totalAmount)}
                                    </td>

                                    <td>
                                        <span className={getStatusClass(order.status)}>
                                            {order.status}
                                        </span>
                                    </td>

                                    <td>{formatDate(order.createdAt)}</td>

                                    <td>
                                        <button
                                            className="admin-order-view-btn"
                                            onClick={() => handleSelectOrder(order)}
                                        >
                                            View Details
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                )}

            </div>

            {/* Selected Order Details */}
            {selectedOrder && (
                <div className="admin-order-details">

                    <div className="admin-order-details-header">
                        <h3>Order Details #{selectedOrder.id}</h3>

                        <button
                            onClick={() => {
                                setSelectedOrder(null)
                                setNextStatus('')
                                setError('')
                                setSuccess('')
                            }}
                        >
                            Close
                        </button>
                    </div>

                    <div className="admin-order-details-grid">

                        <div>
                            <label>Crop Name</label>
                            <p>{selectedOrder.cropName}</p>
                        </div>

                        <div>
                            <label>Order Status</label>
                            <p>
                                <span className={getStatusClass(selectedOrder.status)}>
                                    {selectedOrder.status}
                                </span>
                            </p>
                        </div>

                        <div>
                            <label>Buyer Name</label>
                            <p>{selectedOrder.buyerName}</p>
                        </div>

                        <div>
                            <label>Buyer Email</label>
                            <p>{selectedOrder.buyerEmail || 'N/A'}</p>
                        </div>

                        <div>
                            <label>Farmer Name</label>
                            <p>{selectedOrder.farmerName}</p>
                        </div>

                        <div>
                            <label>Farmer Email</label>
                            <p>{selectedOrder.farmerEmail || 'N/A'}</p>
                        </div>

                        <div>
                            <label>Quantity</label>
                            <p>
                                {selectedOrder.quantity} {selectedOrder.unit}
                            </p>
                        </div>

                        <div>
                            <label>Price Per Unit</label>
                            <p>{formatCurrency(selectedOrder.pricePerUnit)}</p>
                        </div>

                        <div>
                            <label>Total Amount</label>
                            <p>{formatCurrency(selectedOrder.totalAmount)}</p>
                        </div>

                        <div>
                            <label>Order Date</label>
                            <p>{formatDate(selectedOrder.createdAt)}</p>
                        </div>

                    </div>

                    {/* Admin Status Management */}
                    <div className="admin-order-status-management">
                        <h3>Manage Order Status</h3>

                        {availableStatuses.length > 0 ? (
                            <>
                                <p>
                                    Select the next status for this order.
                                </p>

                                <select
                                    value={nextStatus}
                                    onChange={(e) => setNextStatus(e.target.value)}
                                    disabled={updating}
                                >
                                    <option value="">Select New Status</option>

                                    {availableStatuses.map(item => (
                                        <option key={item} value={item}>
                                            {item}
                                        </option>
                                    ))}
                                </select>

                                <button
                                    className="admin-order-update-btn"
                                    onClick={handleUpdateStatus}
                                    disabled={!nextStatus || updating}
                                >
                                    {updating ? 'Updating...' : 'Update Status'}
                                </button>
                            </>
                        ) : (
                            <p>
                                This order has reached its final status.
                                No further status updates are available.
                            </p>
                        )}
                    </div>

                </div>
            )}

        </div>
    )
}

export default AdminOrders
