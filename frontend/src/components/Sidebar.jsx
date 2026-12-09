
function Sidebar({ activePage, onNavigate }) {
  return (
    <aside className="sidebar">

      <h2>AgroConnect</h2>

      <p className="sidebar-title">MAIN MENU</p>

      <ul>
        <li>
          <button
            className={`sidebar-link ${
              activePage === 'dashboard' ? 'active' : ''
            }`}
            onClick={() => onNavigate('dashboard')}
          >
            Dashboard
          </button>
        </li>

        <li>
          <button
            className={`sidebar-link ${
              activePage === 'crop-listings' ? 'active' : ''
            }`}
            onClick={() => onNavigate('crop-listings')}
          >
            My Crop Listings
          </button>
        </li>

        <li>
          <button
            className={`sidebar-link ${
              activePage === 'marketplace' ? 'active' : ''
            }`}
            onClick={() => onNavigate('marketplace')}
          >
            Marketplace
          </button>
        </li>

        <li>My Orders</li>
        <li>Revenue</li>
        <li>Weather Forecast</li>
        <li>Crop Disease Detection</li>
        <li>Expert Assistance</li>
        <li>Community Forum</li>
      </ul>

      <p className="sidebar-title">ACCOUNT</p>

      <ul>
        <li>My Profile</li>
        <li>Settings</li>
      </ul>

    </aside>
  )
}

export default Sidebar
