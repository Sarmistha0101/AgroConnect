import MyOrders from './components/MyOrders'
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
import FarmerOrders from './components/FarmerOrders'

// API Services
import { getFarmerDashboard } from './services/dashboardService'

import Profile from './components/Profile'

function App() {

  // Check login status
  const [isLoggedIn, setIsLoggedIn] = useState(
    () => Boolean(localStorage.getItem('accessToken'))
  )

  // Get the logged-in user's role
  const [userRole, setUserRole] = useState(
    () => localStorage.getItem('userRole') || ''
  )

  // Dashboard information
  const [dashboardData, setDashboardData] = useState(null)

  // Loading state
  const [loading, setLoading] = useState(false)

  // Error message
  const [error, setError] = useState('')

  // Current page
  const [activePage, setActivePage] = useState('dashboard')

  // Fetch dashboard only for Farmers
  useEffect(() => {

    if (!isLoggedIn || userRole !== 'Farmer') {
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
          localStorage.removeItem('userRole')

          setDashboardData(null)
          setUserRole('')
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

  }, [isLoggedIn, userRole])

  // Called after successful login
  const handleLoginSuccess = (userData) => {

    const role = userData.role

    localStorage.setItem('userRole', role)

    setUserRole(role)
    setDashboardData(null)
    setError('')

    // Farmers start on Dashboard.
    // Buyers start on Marketplace.
    setActivePage(
      role === 'Farmer' ? 'dashboard' : 'marketplace'
    )

    setIsLoggedIn(true)
  }

  // Sidebar navigation
  const handleNavigate = (page) => {

    // Buyers cannot access Farmer-only pages
    if (
      userRole === 'Buyer' &&
      !['marketplace', 'my-orders'].includes(page)
    ) {
      return
    }

    setActivePage(page)
  }

  // Logout
  const handleLogout = () => {

    localStorage.removeItem('accessToken')
    localStorage.removeItem('userRole')

    setDashboardData(null)
    setUserRole('')
    setIsLoggedIn(false)
    setActivePage('dashboard')
    setError('')
  }

  // Page details based on role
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
    },

    profile: {
  title: 'My Profile',
  description: 'View your personal account information.'
},

'my-orders': {
  title: 'My Orders',
  description: 'View and track the orders you have placed.'
},

'farmer-orders': {
  title: 'Farmer Orders',
  description: 'Manage orders received from buyers.'
},
  }

  const currentPage =
    pageDetails[activePage] || pageDetails.marketplace

  // Show login page if not authenticated
  // Also ask the user to log in again if their role is not stored.
  if (!isLoggedIn || !userRole) {
    return <Login onLoginSuccess={handleLoginSuccess} />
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
          role={userRole}
        />

        {/* Main Content */}
        <main className="dashboard-main">

          {/* Page Heading */}
          <div className="dashboard-heading">

            <div>
              <h1>{currentPage.title}</h1>
              <p>{currentPage.description}</p>
            </div>

            {/* Logout */}
            <button
              className="logout-button"
              onClick={handleLogout}
            >
              Logout
            </button>

          </div>

          {/* Farmer Dashboard */}
          {userRole === 'Farmer' &&
            activePage === 'dashboard' && (
              <>
                {loading && <p>Loading dashboard...</p>}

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

          {/* Farmer Crop Listings */}
          {userRole === 'Farmer' &&
            activePage === 'crop-listings' && (
              <MyCropListings />
            )}

          {/* Marketplace - Both Farmers and Buyers */}
          {activePage === 'marketplace' && (
            <BrowseCropListings role={userRole} />
          )}

          {/* Farmer Incoming Orders */}
{userRole === 'Farmer' &&
  activePage === 'farmer-orders' && (
    <FarmerOrders />
  )}

          
{/* Buyer Orders */}
{userRole === 'Buyer' &&
  activePage === 'my-orders' && (
    <MyOrders />
  )}

  {/* User Profile */}
{activePage === 'profile' && (
  <Profile />
)}

        </main>

      </div>

    </div>
  )
}

export default App
