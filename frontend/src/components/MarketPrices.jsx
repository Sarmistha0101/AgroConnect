import './MarketPrices.css'
import { useEffect, useState } from 'react'
import { getMarkets, getMarketPrices } from '../services/marketPriceService'
import { getCropCategories } from '../services/cropListingService'

function MarketPrices() {
  const [markets, setMarkets] = useState([])
  const [categories, setCategories] = useState([])
  const [prices, setPrices] = useState([])

  const [marketId, setMarketId] = useState('')
  const [cropCategoryId, setCropCategoryId] = useState('')

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const loadInitialData = async () => {
      try {
        setLoading(true)
        setError('')

        const [marketData, categoryData] = await Promise.all([
          getMarkets(),
          getCropCategories()
        ])

        setMarkets(marketData)
        setCategories(categoryData)
      } catch (err) {
        console.error('Market data error:', err)
        setError('Unable to load markets and crop categories.')
      } finally {
        setLoading(false)
      }
    }

    loadInitialData()
  }, [])

  useEffect(() => {
    const loadPrices = async () => {
      try {
        setLoading(true)
        setError('')

        const filters = {}

        if (marketId) filters.marketId = Number(marketId)
        if (cropCategoryId) {
          filters.cropCategoryId = Number(cropCategoryId)
        }

        const data = await getMarketPrices(filters)
        setPrices(data)
      } catch (err) {
        console.error('Market prices error:', err)
        setError('Unable to load market prices.')
      } finally {
        setLoading(false)
      }
    }

    loadPrices()
  }, [marketId, cropCategoryId])

  return (
    <div className="market-prices-page">
      <div className="market-price-filters">
        <div>
          <label htmlFor="marketFilter">Select Market</label>
          <select
            id="marketFilter"
            value={marketId}
            onChange={(e) => setMarketId(e.target.value)}
          >
            <option value="">All Markets</option>
            {markets.map((market) => (
              <option key={market.id} value={market.id}>
                {market.name} - {market.district}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="categoryFilter">Select Crop Category</label>
          <select
            id="categoryFilter"
            value={cropCategoryId}
            onChange={(e) => setCropCategoryId(e.target.value)}
          >
            <option value="">All Categories</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && <p className="error-message">{error}</p>}

      {loading ? (
        <p>Loading market prices...</p>
      ) : prices.length === 0 ? (
        <p>No market price records found.</p>
      ) : (
        <div className="market-price-grid">
          {prices.map((price) => (
            <div className="market-price-card" key={price.id}>
              <h3>{price.cropName}</h3>

              <p>
                <strong>Market:</strong> {price.marketName}
              </p>

              <p>
                <strong>Location:</strong> {price.district}, {price.state}
              </p>

              <div className="price-details">
                <p>
                  Minimum: ₹{price.minimumPrice}
                </p>
                <p>
                  Maximum: ₹{price.maximumPrice}
                </p>
                <p>
                  <strong>Modal Price: ₹{price.modalPrice}</strong>
                </p>
              </div>

              <p>
                <strong>Unit:</strong> {price.priceUnit}
              </p>

              <p>
                <strong>Arrival Date:</strong>{' '}
                {new Date(price.arrivalDate).toLocaleDateString()}
              </p>

              <p>
                <strong>Source:</strong> {price.dataSource}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default MarketPrices