
function DashboardCards({ dashboardData }) {
  const dashboardStats = [
    {
      title: 'Total Crop Listings',
      value: dashboardData.totalCropListings,
      icon: '🌾',
      description: 'Total crops listed',
    },
    {
      title: 'Active Listings',
      value: dashboardData.activeCropListings,
      icon: '🌱',
      description: 'Currently available',
    },
    {
      title: 'Total Orders',
      value: dashboardData.totalOrders,
      icon: '📦',
      description: 'Orders received',
    },
    {
      title: 'Pending Orders',
      value: dashboardData.pendingOrders,
      icon: '⏳',
      description: 'Awaiting confirmation',
    },
    {
      title: 'Total Revenue',
      value: `₹${Number(dashboardData.totalRevenue).toLocaleString('en-IN')}`,
      icon: '💰',
      description: 'From delivered orders',
    },
  ]

  return (
    <div className="dashboard-cards">
      {dashboardStats.map((stat) => (
        <div className="stat-card" key={stat.title}>
          <div className="stat-card-header">
            <h3>{stat.title}</h3>
            <span className="stat-icon">{stat.icon}</span>
          </div>

          <h2>{stat.value}</h2>

          <p>{stat.description}</p>
        </div>
      ))}
    </div>
  )
}

export default DashboardCards
