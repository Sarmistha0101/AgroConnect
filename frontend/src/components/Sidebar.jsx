function Sidebar({ activePage, onNavigate, role }) {
  const farmerMenu = [
    { id: 'dashboard', label: 'Dashboard' },
    { id: 'crop-listings', label: 'My Crop Listings' },
    { id: 'marketplace', label: 'Marketplace' },
    { id: 'farmer-orders', label: 'My Orders' },
    { id: 'problem-reports', label: 'Farming Problems' },
    { id: 'crop-disease', label: 'AI Crop Disease Detection' },
    { id: 'crop-disease-history', label: 'AI Prediction History' },
    { id: 'weather-advisory', label: 'Weather Advisory' },
    { id: 'smart-irrigation', label: 'Smart Irrigation Planner' },
    { id: 'market-prices', label: 'Market Prices' },
    { id: 'crop-recommendation', label: 'Crop Recommendation' },
    { id: 'crop-recommendation-history', label: 'Recommendation History' },
    { id: 'price-alerts', label: 'Price Alerts' }
  ]

  const buyerMenu = [
    { id: 'marketplace', label: 'Marketplace' },
    { id: 'my-orders', label: 'My Orders' }
  ]

  const expertMenu = [
    { id: 'expert-reports', label: 'Farmer Problem Reports' }
  ]
  
const adminMenu = [
    { id: 'admin-dashboard', label: 'Dashboard' },
    { id: 'admin-users', label: 'User Management' },
    { id: 'admin-crop-listings', label: 'Crop Listings' },
    { id: 'admin-orders', label: 'Order Management' }
]
 const menuItems =
  role === 'Admin'
    ? adminMenu
    : role === 'Farmer'
      ? farmerMenu
      : role === 'AgriculturalExpert'
        ? expertMenu
        : buyerMenu

  return (
    <aside className="sidebar">
      <h2>AgroConnect</h2>

      <p className="sidebar-title">MAIN MENU</p>

      <ul>
        {menuItems.map((item) => (
          <li key={item.id}>
            <button
              type="button"
              className={`sidebar-link ${
                activePage === item.id ? 'active' : ''
              }`}
              onClick={() => onNavigate(item.id)}
            >
              {item.label}
            </button>
          </li>
        ))}
      </ul>

      <p className="sidebar-title">ACCOUNT</p>

      <ul>
        <li>
          <button
            type="button"
            className={`sidebar-link ${
              activePage === 'profile' ? 'active' : ''
            }`}
            onClick={() => onNavigate('profile')}
          >
            My Profile
          </button>
        </li>

        <li>
          <span className="sidebar-link">
            Settings
          </span>
        </li>
      </ul>
    </aside>
  )
}

export default Sidebar