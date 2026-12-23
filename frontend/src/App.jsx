
import { useEffect, useState } from 'react'
import './App.css'
import MarketPrices from './components/MarketPrices'
// Components
import Navbar from './components/Navbar'
import Sidebar from './components/Sidebar'
import DashboardCards from './components/DashboardCards'
import RecentOrders from './components/RecentOrders'
import MyCropListings from './components/MyCropListings'
import BrowseCropListings from './components/BrowseCropListings'
import Login from './components/Login'
import Register from './components/Register'
import FarmerOrders from './components/FarmerOrders'
import MyOrders from './components/MyOrders'
import Profile from './components/Profile'
import FarmerProblemReports from './components/FarmerProblemReports'
import AgriculturalExpertReports from './components/AgriculturalExpertReports'
import CropDiseaseDetection from './components/CropDiseaseDetection'
import CropDiseaseHistory from './components/CropDiseaseHistory'
import WeatherAdvisory from './components/WeatherAdvisory'
import SmartIrrigationPlanner from './components/SmartIrrigationPlanner'
import PriceAlerts from './components/PriceAlerts'
import CropRecommendation from './components/CropRecommendation'
import CropRecommendationHistory from './components/CropRecommendationHistory'
import AdminDashboard from './components/AdminDashboard'
import AdminUsers from './components/AdminUsers'
import AdminCropListings from './components/AdminCropListings'
import AdminOrders from './components/AdminOrders'

// API Services
import { getFarmerDashboard } from './services/dashboardService'

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(
    () => Boolean(localStorage.getItem('accessToken'))
  )

  const [userRole, setUserRole] = useState(
    () => localStorage.getItem('userRole') || ''
  )

  const [activePage, setActivePage] = useState(() => {
    const role = localStorage.getItem('userRole')

   if (role === 'Admin') return 'admin-dashboard'
if (role === 'Farmer') return 'dashboard'
if (role === 'AgriculturalExpert') return 'expert-reports'

    return 'marketplace'
  })
  const [dashboardData, setDashboardData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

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
          setError('Unable to load dashboard data. Please try again.')
        }
      } finally {
        setLoading(false)
      }
    }

    fetchDashboard()
  }, [isLoggedIn, userRole])

  // Handle successful login
  const handleLoginSuccess = (userData) => {
    const role = userData.role

    localStorage.setItem('userRole', role)

    setUserRole(role)
    setDashboardData(null)
    setError('')

    if (role === 'Admin') {
  setActivePage('admin-dashboard')
} else if (role === 'Farmer') {
  setActivePage('dashboard')
} else if (role === 'AgriculturalExpert') {
  setActivePage('expert-reports')
} else {
  setActivePage('marketplace')
}
    setIsLoggedIn(true)
  }

  // Sidebar navigation
  const handleNavigate = (page) => {
    const allowedPages = {
      Farmer: [
  'dashboard',
  'crop-listings',
  'marketplace',
  'farmer-orders',
  'problem-reports',
  'crop-disease',
  'crop-disease-history',
  'weather-advisory',
  'smart-irrigation',
  'market-prices',
'price-alerts',
'crop-recommendation',
'crop-recommendation-history',
  'profile'
],
      Buyer: [
        'marketplace',
        'my-orders',
        'profile'
      ],
      AgriculturalExpert: [
        'expert-reports',
        'profile'
      ],
      
      Admin: [
    'admin-dashboard',
    'admin-users',
    'admin-crop-listings',
    'admin-orders',
    'profile'
]
    }

    if (!allowedPages[userRole]?.includes(page)) {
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

  // Page details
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
'admin-dashboard': {
  title: 'Admin Dashboard',
  description: 'Monitor users, crop listings, orders and farmer problem reports.'
},
'admin-users': {
  title: 'User Management',
  description: 'View, search and manage registered AgroConnect users.'
},
'admin-orders': {
    title: 'Order Management',
    description: 'View, search and monitor all buyer and farmer orders.'
},
'admin-crop-listings': {
  title: 'Crop Listing Management',
  description: 'View, search, activate, deactivate and manage all farmer crop listings.'
},
    'problem-reports': {
      title: 'Farming Problems',
      description: 'Submit farming issues and view expert advice.'
    },

    'expert-reports': {
      title: 'Farmer Problem Reports',
      description: 'Review farming issues and provide expert guidance.'
    },

    'crop-disease': {
      title: 'AI Crop Disease Detection',
      description: 'Upload a leaf image to identify possible crop diseases.'
    },

    'crop-disease-history': {
      title: 'AI Prediction History',
      description: 'View your previously analyzed crop leaf images and AI predictions.'
    },

    'weather-advisory': {
  title: 'Weather-Based Crop Advisory',
  description: 'Monitor weather conditions and plan your farming activities.'
},
'market-prices': {
  title: 'Agricultural Market Prices',
  description: 'Track crop prices across agricultural markets.'
},

'price-alerts': {
  title: 'My Price Alerts',
  description: 'Manage your crop price notifications.'
},
'crop-recommendation': {
  title: 'Crop Recommendation System',
  description: 'Discover potentially suitable crops based on your soil and climate conditions.'
},
'crop-recommendation-history': {
  title: 'Crop Recommendation History',
  description: 'View your previously generated crop recommendations.'
},
'smart-irrigation': {
  title: 'Smart Irrigation Planner',
  description: 'Plan irrigation using crop information, soil conditions and upcoming weather forecasts.'
}
  }

  const currentPage =
    pageDetails[activePage] || pageDetails.marketplace
const [authPage, setAuthPage] = useState('login')

 if (!isLoggedIn || !userRole) {
  return authPage === 'register' ? (
    <Register
      onSwitchToLogin={() => setAuthPage('login')}
    />
  ) : (
    <Login
      onLoginSuccess={handleLoginSuccess}
      onSwitchToRegister={() => setAuthPage('register')}
    />
  )
}
  return (
    <div>
      <Navbar />

      <div className="dashboard-layout">
        <Sidebar
          activePage={activePage}
          onNavigate={handleNavigate}
          role={userRole}
        />

        <main className="dashboard-main">
          <div className="dashboard-heading">
            <div>
              <h1>{currentPage.title}</h1>
              <p>{currentPage.description}</p>
            </div>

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
                  <p className="error-message">{error}</p>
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

            {/* Weather-Based Crop Advisory */}
{userRole === 'Farmer' &&
  activePage === 'weather-advisory' && (
    <WeatherAdvisory />
  )}

  {/* Smart Irrigation Planner */}
{userRole === 'Farmer' &&
  activePage === 'smart-irrigation' && (
    <SmartIrrigationPlanner />
  )}
{/* Agricultural Market Prices */}
{userRole === 'Farmer' &&
  activePage === 'market-prices' && (
    <MarketPrices />
  )}
  {/* Farmer Price Alerts */}
{userRole === 'Farmer' &&
  activePage === 'price-alerts' && (
    <PriceAlerts />
  )}
  {/* Admin Dashboard */}
{userRole === 'Admin' &&
  activePage === 'admin-dashboard' && (
    <AdminDashboard />
)}

{/* Admin User Management */}
{userRole === 'Admin' &&
  activePage === 'admin-users' && (
    <AdminUsers />
)}

{/* Admin Crop Listing Management */}
{userRole === 'Admin' &&
  activePage === 'admin-crop-listings' && (
    <AdminCropListings />
)}
{/* Admin Order Management */}
{userRole === 'Admin' &&
  activePage === 'admin-orders' && (
    <AdminOrders />
)}
  {/* Crop Recommendation System */}
{userRole === 'Farmer' &&
  activePage === 'crop-recommendation' && (
    <CropRecommendation />
)}

{/* Crop Recommendation History */}
{userRole === 'Farmer' &&
  activePage === 'crop-recommendation-history' && (
    <CropRecommendationHistory />
)}
          {/* Marketplace */}
          {(userRole === 'Farmer' || userRole === 'Buyer') &&
            activePage === 'marketplace' && (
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

          {/* Farmer Problem Reports */}
          {userRole === 'Farmer' &&
            activePage === 'problem-reports' && (
              <FarmerProblemReports />
            )}

          {/* AI Crop Disease Detection */}
          {userRole === 'Farmer' &&
            activePage === 'crop-disease' && (
              <CropDiseaseDetection />
            )}

          {/* AI Prediction History */}
          {userRole === 'Farmer' &&
            activePage === 'crop-disease-history' && (
              <CropDiseaseHistory />
            )}

          {/* Agricultural Expert Reports */}
          {userRole === 'AgriculturalExpert' &&
            activePage === 'expert-reports' && (
              <AgriculturalExpertReports />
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
