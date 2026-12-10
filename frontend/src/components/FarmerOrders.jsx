
import { useCallback, useEffect, useState } from 'react'
import {
  getFarmerOrders,
  updateFarmerOrderStatus
} from '../services/orderService'

function FarmerOrders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [updatingId, setUpdatingId] = useState(null)

  const fetchOrders = useCallback(async () => {
    try {
      setError('')
      const data = await getFarmerOrders()
      setOrders(Array.isArray(data) ? data : [])
    } catch (err) {
      console.error(
        'Farmer Orders Error:',
        err.response?.data || err.message
      )
      setError(
        err.response?.data?.message ||
        'Unable to load incoming orders.'
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchOrders()
  }, [fetchOrders])

  const handleStatusUpdate = async (orderId, status) => {
    try {
      setUpdatingId(orderId)
      setError('')

      await updateFarmerOrderStatus(orderId, status)
      await fetchOrders()
    } catch (err) {
      console.error(
        'Order Status Update Error:',
        err.response?.data || err.message
      )
      setError(
        err.response?.data?.message ||
        'Unable to update order status.'
      )
    } finally {
      setUpdatingId(null)
    }
  }

  // Calculate order summary
  const totalOrders = orders.length

  const pendingOrders = orders.filter(
    order => order.status?.toLowerCase() === 'pending'
  ).length

  const confirmedOrders = orders.filter(
    order => order.status?.toLowerCase() === 'confirmed'
  ).length

  const deliveredOrders = orders.filter(
    order => order.status?.toLowerCase() === 'delivered'
  ).length

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2
    }).format(amount)
  }

  const formatDate = (date) => {
    return new Date(date).toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const getNextStatus = (status) => {
    switch (String(status).toLowerCase()) {
      case 'pending':
        return 'Confirmed'
      case 'confirmed':
        return 'Shipped'
      case 'shipped':
        return 'Delivered'
      default:
        return null
    }
  }

  return (
    <section className="farmer-orders-page">

      <div className="farmer-orders-heading">
        <div>
          <h2>Incoming Orders</h2>
          <p>Manage orders placed by buyers for your crops.</p>
        </div>

        <span className="orders-count">
          {orders.length} Orders
        </span>
      </div>

      {/* Order Summary Cards */}
      {!loading && (
        <div className="farmer-order-summary">

          <div className="summary-card total">
            <span>Total Orders</span>
            <h2>{totalOrders}</h2>
            <p>All incoming orders</p>
          </div>

          <div className="summary-card pending">
            <span>Pending Orders</span>
            <h2>{pendingOrders}</h2>
            <p>Waiting for confirmation</p>
          </div>

          <div className="summary-card confirmed">
            <span>Confirmed Orders</span>
            <h2>{confirmedOrders}</h2>
            <p>Accepted by you</p>
          </div>

          <div className="summary-card delivered">
            <span>Delivered Orders</span>
            <h2>{deliveredOrders}</h2>
            <p>Successfully delivered</p>
          </div>

        </div>
      )}

      {loading && <p>Loading incoming orders...</p>}

      {error && (
        <p className="error-message">{error}</p>
      )}

      {!loading && !error && orders.length === 0 && (
        <div className="empty-orders">
          <h3>No Incoming Orders</h3>
          <p>
            Orders placed by buyers for your crops
            will appear here.
          </p>
        </div>
      )}

      {!loading && orders.length > 0 && (
        <div className="orders-list">

          {orders.map((order) => {
            const nextStatus = getNextStatus(order.status)

            return (
              <article className="order-card" key={order.id}>

                <div className="order-card-header">
                  <div>
                    <span className="order-id">
                      Order #{order.id}
                    </span>

                    <h3>{order.cropName}</h3>
                  </div>

                  <span
                    className={`order-status ${String(order.status).toLowerCase()}`}
                  >
                    {order.status}
                  </span>
                </div>

                <div className="order-details-grid">

                  <div>
                    <span>Quantity</span>
                    <strong>
                      {order.quantity} {order.unit}
                    </strong>
                  </div>

                  <div>
                    <span>Price per Unit</span>
                    <strong>
                      {formatCurrency(order.pricePerUnit)}
                    </strong>
                  </div>

                  <div>
                    <span>Total Amount</span>
                    <strong className="order-total-amount">
                      {formatCurrency(order.totalAmount)}
                    </strong>
                  </div>

                  <div>
                    <span>Order Date</span>
                    <strong>
                      {formatDate(order.createdAt)}
                    </strong>
                  </div>

                </div>

                <div className="order-card-footer">

                  <span>Buyer ID: {order.buyerId}</span>

                  {nextStatus && (
                    <button
                      type="button"
                      className="farmer-status-button"
                      disabled={updatingId !== null}
                      onClick={() =>
                        handleStatusUpdate(order.id, nextStatus)
                      }
                    >
                      {updatingId === order.id
                        ? 'Updating...'
                        : `Mark as ${nextStatus}`}
                    </button>
                  )}

                </div>

              </article>
            )
          })}

        </div>
      )}

    </section>
  )
}

export default FarmerOrders
