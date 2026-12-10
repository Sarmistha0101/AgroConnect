
import { useCallback, useEffect, useState } from 'react'
import {
  getBuyerOrders,
  cancelBuyerOrder
} from '../services/orderService'

function MyOrders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [cancellingId, setCancellingId] = useState(null)

  // Format currency
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2
    }).format(amount)
  }

  // Format order date
  const formatDate = (date) => {
    return new Date(date).toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  // Fetch buyer orders
  const fetchOrders = useCallback(async () => {
    try {
      setError('')

      const data = await getBuyerOrders()

      setOrders(Array.isArray(data) ? data : [])

    } catch (err) {
      console.error(
        'Fetch Buyer Orders Error:',
        err.response?.data || err.message
      )

      setError(
        err.response?.data?.message ||
        'Unable to load your orders. Please try again.'
      )

    } finally {
      setLoading(false)
    }
  }, [])

  // Load orders when page opens
  useEffect(() => {
    fetchOrders()
  }, [fetchOrders])

  // Cancel a pending order
  const handleCancelOrder = async (orderId) => {
    const confirmed = window.confirm(
      'Are you sure you want to cancel this order?'
    )

    if (!confirmed) return

    try {
      setCancellingId(orderId)
      setError('')

      await cancelBuyerOrder(orderId)

      // Refresh order history
      await fetchOrders()

    } catch (err) {
      console.error(
        'Cancel Order Error:',
        err.response?.data || err.message
      )

      setError(
        err.response?.data?.message ||
        'Unable to cancel this order.'
      )

    } finally {
      setCancellingId(null)
    }
  }

  return (
    <section className="my-orders-page">

      <div className="orders-heading">
        <div>
          <h2>Order History</h2>
          <p>Track and manage the crops you have ordered.</p>
        </div>

        <span className="orders-count">
          {orders.length} Orders
        </span>
      </div>

      {loading && (
        <p className="orders-loading">Loading your orders...</p>
      )}

      {error && (
        <p className="error-message">{error}</p>
      )}

      {!loading && !error && orders.length === 0 && (
        <div className="empty-orders">
          <h3>No Orders Yet</h3>
          <p>
            You haven't placed any orders yet.
            Visit the Marketplace to explore available crops.
          </p>
        </div>
      )}

      {!loading && orders.length > 0 && (
        <div className="orders-list">

          {orders.map((order) => (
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

                <span>
                  Crop Listing ID: {order.cropListingId}
                </span>

                {String(order.status).toLowerCase() === 'pending' && (
                  <button
                    type="button"
                    className="cancel-order-button"
                    onClick={() => handleCancelOrder(order.id)}
                    disabled={cancellingId !== null}
                  >
                    {cancellingId === order.id
                      ? 'Cancelling...'
                      : 'Cancel Order'}
                  </button>
                )}

              </div>

            </article>
          ))}

        </div>
      )}

    </section>
  )
}

export default MyOrders
