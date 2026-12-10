
import { useCallback, useEffect, useState } from 'react'
import { getAllCropListings } from '../services/cropListingService'
import PlaceOrder from './PlaceOrder'

function BrowseCropListings({ role }) {
  const [listings, setListings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selectedListing, setSelectedListing] = useState(null)

  const fetchListings = useCallback(async () => {
    try {
      const data = await getAllCropListings()
      setListings(data)
      setError('')
    } catch (err) {
      console.error(
        'Browse Listings Error:',
        err.response?.data || err.message
      )

      setError(
        err.response?.data?.message ||
        'Unable to load crop listings.'
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchListings()
  }, [fetchListings])

  const handleOrderPlaced = async () => {
    setSelectedListing(null)
    setLoading(true)
    setError('')
    await fetchListings()
  }

  return (
    <section className="crop-listings-page">

      <div className="crop-listings-heading">
        <div>
          <h1>Browse Crop Listings</h1>
          <p>Discover fresh crops available from farmers.</p>
        </div>
      </div>

      {loading && <p>Loading available crops...</p>}

      {error && (
        <p className="error-message">{error}</p>
      )}

      {!loading && !error && listings.length === 0 && (
        <div className="empty-listings">
          <h2>No Crops Available</h2>
          <p>There are currently no active crop listings.</p>
        </div>
      )}

      {!loading && !error && listings.length > 0 && (
        <div className="crop-listings-grid">

          {listings.map((listing) => (
            <article
              className="crop-listing-card"
              key={listing.id}
            >

              {/* Crop Image */}
              <div className="crop-listing-image">
                {listing.imageUrl ? (
                  <img
                    src={`http://localhost:5000${listing.imageUrl}`}
                    alt={listing.cropName}
                  />
                ) : (
                  <div className="crop-image-placeholder">
                    <span>🌱</span>
                    <p>No image available</p>
                  </div>
                )}
              </div>

              <div className="crop-listing-card-header">
                <h2>{listing.cropName}</h2>

                <span className="crop-status">
                  {listing.status}
                </span>
              </div>

              <p className="crop-category">
                {listing.cropCategoryName || 'Uncategorized'}
              </p>

              <p>
                {listing.description || 'No description provided.'}
              </p>

              <div className="crop-listing-details">

                <p>
                  <strong>Quantity:</strong>{' '}
                  {listing.quantity} {listing.unit}
                </p>

                <p>
                  <strong>Price:</strong>{' '}
                  {'\u20B9'}{listing.pricePerUnit} / {listing.unit}
                </p>

                <p>
                  <strong>Location:</strong>{' '}
                  {listing.location || 'Not specified'}
                </p>

              </div>

              {role === 'Buyer' && (
                <button
                  type="button"
                  className="place-order-trigger"
                  onClick={() => setSelectedListing(listing)}
                >
                  Place Order
                </button>
              )}

            </article>
          ))}

        </div>
      )}

      {selectedListing && role === 'Buyer' && (
        <PlaceOrder
          listing={selectedListing}
          onOrderPlaced={handleOrderPlaced}
          onCancel={() => setSelectedListing(null)}
        />
      )}

    </section>
  )
}

export default BrowseCropListings
