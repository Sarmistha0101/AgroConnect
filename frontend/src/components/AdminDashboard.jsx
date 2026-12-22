
import { useEffect, useState } from 'react'
import { getAdminDashboard } from '../services/adminDashboardService'

function AdminDashboard() {
  const [dashboard, setDashboard] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        setLoading(true)
        setError('')

        const data = await getAdminDashboard()
        setDashboard(data)
      } catch (err) {
        console.error('Admin Dashboard Error:', err)

        if (err.response?.status === 401) {
          setError('Authentication failed. Please log in again.')
        } else if (err.response?.status === 403) {
          setError('Access denied. Admin access is required.')
        } else {
          setError('Unable to load Admin Dashboard statistics.')
        }
      } finally {
        setLoading(false)
      }
    }

    fetchDashboard()
  }, [])

  if (loading) {
    return <p>Loading Admin Dashboard...</p>
  }

  if (error) {
    return <p className="error-message">{error}</p>
  }

  if (!dashboard) {
    return <p>No dashboard data available.</p>
  }

  const overviewCards = [
    {
      title: 'Total Users',
      value: dashboard.totalUsers,
      icon: '👥'
    },
    {
      title: 'Farmers',
      value: dashboard.totalFarmers,
      icon: '🌾'
    },
    {
      title: 'Buyers',
      value: dashboard.totalBuyers,
      icon: '🛒'
    },
    {
      title: 'Agricultural Experts',
      value: dashboard.totalAgriculturalExperts,
      icon: '👨‍🌾'
    },
    {
      title: 'Administrators',
      value: dashboard.totalAdmins,
      icon: '🛡️'
    },
    {
      title: 'Crop Listings',
      value: dashboard.totalCropListings,
      icon: '🌱'
    }
  ]

  const orderStatuses = [
    { label: 'Pending', value: dashboard.pendingOrders },
    { label: 'Confirmed', value: dashboard.confirmedOrders },
    { label: 'Shipped', value: dashboard.shippedOrders },
    { label: 'Delivered', value: dashboard.deliveredOrders },
    { label: 'Cancelled', value: dashboard.cancelledOrders }
  ]

  const reportStatuses = [
    { label: 'Pending', value: dashboard.pendingProblemReports },
    { label: 'In Progress', value: dashboard.inProgressProblemReports },
    { label: 'Resolved', value: dashboard.resolvedProblemReports }
  ]

  return (
    <div className="admin-dashboard">

      {/* Overview Cards */}
      <section className="admin-stats-grid">
        {overviewCards.map((card) => (
          <div className="admin-stat-card" key={card.title}>
            <div className="admin-stat-icon">{card.icon}</div>

            <div>
              <p>{card.title}</p>
              <h2>{card.value}</h2>
            </div>
          </div>
        ))}
      </section>

      {/* Crop Listing Statistics */}
      <section className="admin-section">
        <h2>Crop Listing Overview</h2>

        <div className="admin-detail-grid">
          <div className="admin-detail-card">
            <span>Total Listings</span>
            <strong>{dashboard.totalCropListings}</strong>
          </div>

          <div className="admin-detail-card">
            <span>Active Listings</span>
            <strong>{dashboard.activeCropListings}</strong>
          </div>

          <div className="admin-detail-card">
            <span>Inactive Listings</span>
            <strong>{dashboard.inactiveCropListings}</strong>
          </div>
        </div>
      </section>

      {/* Order Statistics */}
      <section className="admin-section">
        <h2>Order Overview</h2>

        <div className="admin-detail-grid">
          {orderStatuses.map((item) => (
            <div className="admin-detail-card" key={item.label}>
              <span>{item.label}</span>
              <strong>{item.value}</strong>
            </div>
          ))}
        </div>

        <p className="admin-total">
          Total Orders: {dashboard.totalOrders}
        </p>
      </section>

      {/* Problem Report Statistics */}
      <section className="admin-section">
        <h2>Farmer Problem Reports</h2>

        <div className="admin-detail-grid">
          {reportStatuses.map((item) => (
            <div className="admin-detail-card" key={item.label}>
              <span>{item.label}</span>
              <strong>{item.value}</strong>
            </div>
          ))}
        </div>

        <p className="admin-total">
          Total Problem Reports: {dashboard.totalProblemReports}
        </p>
      </section>

    </div>
  )
}

export default AdminDashboard
