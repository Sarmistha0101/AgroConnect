import { useEffect, useState } from 'react'
import {
  createPriceAlert,
  getMyPriceAlerts,
  deactivatePriceAlert
} from '../services/priceAlertService'
import { getCropCategories } from '../services/cropListingService'
import './PriceAlerts.css'

function PriceAlerts() {
  const [categories, setCategories] = useState([])
  const [alerts, setAlerts] = useState([])

  const [cropCategoryId, setCropCategoryId] = useState('')
  const [targetPrice, setTargetPrice] = useState('')
  const [condition, setCondition] = useState('AtOrAbove')

  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const loadData = async () => {
    try {
      setLoading(true)
      setError('')

      const [categoryData, alertData] = await Promise.all([
        getCropCategories(),
        getMyPriceAlerts()
      ])

      setCategories(categoryData)
      setAlerts(alertData)
    } catch (err) {
      console.error('Price alert loading error:', err)
      setError('Unable to load price alerts.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleCreateAlert = async (e) => {
    e.preventDefault()

    setError('')
    setSuccess('')

    if (!cropCategoryId || !targetPrice || Number(targetPrice) <= 0) {
      setError('Please select a crop category and enter a valid target price.')
      return
    }

    try {
      setSubmitting(true)

      await createPriceAlert({
        cropCategoryId: Number(cropCategoryId),
        targetPrice: Number(targetPrice),
        condition
      })

      setSuccess('Price alert created successfully!')
      setCropCategoryId('')
      setTargetPrice('')
      setCondition('AtOrAbove')

      await loadData()
    } catch (err) {
      console.error('Create price alert error:', err)
      setError(
        err.response?.data?.message ||
        'Unable to create price alert.'
      )
    } finally {
      setSubmitting(false)
    }
  }

  const handleDeactivate = async (id) => {
    const confirmed = window.confirm(
      'Are you sure you want to deactivate this price alert?'
    )

    if (!confirmed) return

    try {
      setError('')
      setSuccess('')

      await deactivatePriceAlert(id)

      setSuccess('Price alert deactivated successfully!')
      await loadData()
    } catch (err) {
      console.error('Deactivate price alert error:', err)
      setError('Unable to deactivate price alert.')
    }
  }

  return (
    <div className="price-alerts-page">
      <div className="price-alert-form-card">
        <h2>Create Price Alert</h2>

        <form onSubmit={handleCreateAlert}>
          <div className="price-alert-form-group">
            <label htmlFor="alertCategory">Crop Category</label>

            <select
              id="alertCategory"
              value={cropCategoryId}
              onChange={(e) => setCropCategoryId(e.target.value)}
              required
            >
              <option value="">Select crop category</option>

              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>

          <div className="price-alert-form-group">
            <label htmlFor="targetPrice">Target Price (₹)</label>

            <input
              id="targetPrice"
              type="number"
              min="0.01"
              step="0.01"
              value={targetPrice}
              onChange={(e) => setTargetPrice(e.target.value)}
              placeholder="Enter target price"
              required
            />
          </div>

          <div className="price-alert-form-group">
            <label htmlFor="alertCondition">Alert Condition</label>

            <select
              id="alertCondition"
              value={condition}
              onChange={(e) => setCondition(e.target.value)}
            >
              <option value="AtOrAbove">
                Price reaches or goes above target
              </option>

              <option value="AtOrBelow">
                Price reaches or goes below target
              </option>
            </select>
          </div>

          <button type="submit" disabled={submitting}>
            {submitting ? 'Creating...' : 'Create Price Alert'}
          </button>
        </form>
      </div>

      {error && <p className="error-message">{error}</p>}
      {success && <p className="success-message">{success}</p>}

      <div className="price-alert-list-section">
        <h2>My Price Alerts</h2>

        {loading ? (
          <p>Loading price alerts...</p>
        ) : alerts.length === 0 ? (
          <p>You haven't created any price alerts yet.</p>
        ) : (
          <div className="price-alert-grid">
            {alerts.map((alert) => (
              <div className="price-alert-card" key={alert.id}>
                <h3>{alert.cropName}</h3>

                <p>
                  <strong>Target Price:</strong> ₹{alert.targetPrice}
                </p>

                <p>
                  <strong>Condition:</strong>{' '}
                  {alert.condition === 'AtOrAbove'
                    ? 'At or Above'
                    : 'At or Below'}
                </p>

                <p>
                  <strong>Status:</strong>{' '}
                  {alert.triggeredAt
                    ? 'Triggered'
                    : alert.isActive
                      ? 'Active'
                      : 'Inactive'}
                </p>

                <p>
                  <strong>Created:</strong>{' '}
                  {new Date(alert.createdAt).toLocaleDateString()}
                </p>

                {alert.triggeredAt && (
                  <p>
                    <strong>Triggered At:</strong>{' '}
                    {new Date(alert.triggeredAt).toLocaleString()}
                  </p>
                )}

                {alert.isActive && (
                  <button
                    type="button"
                    className="deactivate-alert-button"
                    onClick={() => handleDeactivate(alert.id)}
                  >
                    Deactivate
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default PriceAlerts