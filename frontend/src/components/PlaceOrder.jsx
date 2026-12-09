
import { useState } from 'react'
import { createOrder } from '../services/orderService'

function PlaceOrder({ listing, onOrderPlaced, onCancel }) {
  const [quantity, setQuantity] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const enteredQuantity = Number(quantity)
  const totalAmount = enteredQuantity * Number(listing.pricePerUnit)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setSuccess('')

    if (!quantity || !Number.isFinite(enteredQuantity) || enteredQuantity <= 0) {
      setError('Please enter a valid quantity.')
      return
    }

    if (enteredQuantity > Number(listing.quantity)) {
      setError(`Only ${listing.quantity} ${listing.unit} is available.`)
      return
    }

    try {
      setLoading(true)

      const order = await createOrder({
        cropListingId: listing.id,
        quantity: enteredQuantity,
      })

      setSuccess('Your order has been placed successfully!')
      setQuantity('')

      if (onOrderPlaced) {
        onOrderPlaced(order)
      }
    } catch (err) {
      console.error('Place Order Error:', err.response?.data || err.message)
      setError(
        err.response?.data?.message || 'Unable to place your order.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="place-order-panel">
      <h2>Place Order</h2>
      <h3>{listing.cropName}</h3>

      <p>
        Available: {listing.quantity} {listing.unit}
      </p>

      <p>
        Price: ₹{listing.pricePerUnit} / {listing.unit}
      </p>

      <form onSubmit={handleSubmit}>
        <label htmlFor="order-quantity">
          Quantity ({listing.unit})
        </label>

        <input
          id="order-quantity"
          type="number"
          min="0.01"
          max={listing.quantity}
          step="0.01"
          value={quantity}
          onChange={(event) => setQuantity(event.target.value)}
          placeholder="Enter quantity"
          required
        />

        <div className="order-total">
          <strong>Estimated Total:</strong>
          <strong>
            ₹{Number.isFinite(totalAmount) ? totalAmount.toFixed(2) : '0.00'}
          </strong>
        </div>

        {error && <p className="error-message">{error}</p>}
        {success && <p className="success-message">{success}</p>}

        <div className="order-actions">
          <button type="submit" disabled={loading}>
            {loading ? 'Placing Order...' : 'Confirm Order'}
          </button>

          <button type="button" onClick={onCancel}>
            Cancel
          </button>
        </div>
      </form>
    </div>
  )
}

export default PlaceOrder
