
import { useEffect, useState } from 'react'
import './App.css'

// Components
import Navbar from './components/Navbar'
import Sidebar from './components/Sidebar'
import DashboardCards from './components/DashboardCards'
import RecentOrders from './components/RecentOrders'
import MyCropListings from './components/MyCropListings'
import BrowseCropListings from './components/BrowseCropListings'
import Login from './components/Login'

// API Service
import { getFarmerDashboard } from './services/dashboardService'

function App() {

  // Check whether the user is logged in
  const [isLoggedIn, setIsLoggedIn] = useState(
    () => Boolean(localStorage.getItem('accessToken'))
  )

  // Store dashboard information
  const [dashboardData, setDashboardData] = useState(null)

  // Loading state
  const [loading, setLoading] = useState(false)

  // Error message
  const [error, setError] = useState('')

  // Track the currently selected page
  const [activePage, setActivePage] = useState('dashboard')

  // Fetch dashboard data after login
  useEffect(() => {

    if (!isLoggedIn) {
      return
    }

    const fetchDashboard = async () => {
      try {
        setLoading(true)
        setError('')

        const data = await getFarmerDashboard()

        setDashboardData(data)

      } catch (error) {

        if (error.response?.status === 401) {

          localStorage.removeItem('accessToken')
          setDashboardData(null)
          setIsLoggedIn(false)
          setError('Your session has expired. Please log in again.')

        } else if (error.response?.status === 403) {

          setError(
            'Access denied. This dashboard is only available to Farmers.'
          )

        } else {

          console.error('Dashboard Error:', error)

          setError(
            'Unable to load dashboard data. Please try again.'
          )

        }

      } finally {
        setLoading(false)
      }
    }

    fetchDashboard()

  }, [isLoggedIn])

  // Called after successful login
  const handleLoginSuccess = () => {
    setError('')
    setDashboardData(null)
    setActivePage('dashboard')
    setIsLoggedIn(true)
  }

  // Handle Sidebar navigation
  const handleNavigate = (page) => {
    setActivePage(page)
  }

  // Logout user
  const handleLogout = () => {

    localStorage.removeItem('accessToken')

    setDashboardData(null)
    setIsLoggedIn(false)
    setActivePage('dashboard')
    setError('')

  }

  // Page heading and description
  const pageDetails = {
    dashboard: {
      title: 'Farmer Dashboard',
      description: 'Welcome! Here is your farming business overview.'
    },
    'crop-listings': {
      title: 'My Crop Listings',
      description: 'Manage the crops you have listed for sale.'
    },
    marketplace: {
      title: 'Marketplace',
      description: 'Discover fresh crops available from farmers.'
    }
  }

  const currentPage = pageDetails[activePage] || pageDetails.dashboard

  // Show Login page when not authenticated
  if (!isLoggedIn) {
    return (
      <Login onLoginSuccess={handleLoginSuccess} />
    )
  }

  // Main application
  return (

    <div>

      {/* Top Navigation */}
      <Navbar />

      <div className="dashboard-layout">

        {/* Sidebar */}
        <Sidebar
          activePage={activePage}
          onNavigate={handleNavigate}
        />

        {/* Main Content */}
        <main className="dashboard-main">

          {/* Page Heading */}
          <div className="dashboard-heading">

            <div>
              <h1>{currentPage.title}</h1>
              <p>{currentPage.description}</p>
            </div>

            {/* Logout Button */}
            <button
              className="logout-button"
              onClick={handleLogout}
            >
              Logout
            </button>

          </div>

          {/* Dashboard Page */}
          {activePage === 'dashboard' && (

            <>
              {loading && (
                <p>Loading dashboard...</p>
              )}

              {error && (
                <p className="error-message">
                  {error}
                </p>
              )}

              {!loading && !error && dashboardData && (

                <>
                  <DashboardCards
                    dashboardData={dashboardData}
                  />

                  <RecentOrders
                    orders={dashboardData.recentOrders || []}
                  />
                </>

              )}
            </>

          )}

          {/* My Crop Listings Page */}
          {activePage === 'crop-listings' && (
            <MyCropListings />
          )}

          {/* Marketplace Page */}
          {activePage === 'marketplace' && (
            <BrowseCropListings />
          )}

        </main>

      </div>

    </div>

  )
}

export default App
