
import { useCallback, useEffect, useState } from 'react'

import {
  getMyCropListings,
  deleteCropListing,
  updateCropListingAvailability
} from '../services/cropListingService'

import AddCropListing from './AddCropListing'

function MyCropListings() {
  const [listings, setListings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [updatingStatusId, setUpdatingStatusId] = useState(null)
  const [deletingId, setDeletingId] = useState(null)
  const [showAddForm, setShowAddForm] = useState(false)
  const [editingListing, setEditingListing] = useState(null)

  // Fetch farmer's crop listings
  const fetchListings = useCallback(async () => {
    try {
      setLoading(true)
      setError('')

      const data = await getMyCropListings()
      setListings(data)
    } catch (err) {
      console.error(
        'Error fetching crop listings:',
        err.response?.data || err.message
      )

      setError(
        err.response?.data?.message ||
        'Unable to load your crop listings.'
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
  const loadListings = async () => {
    await fetchListings()
  }

  loadListings()
}, [])

  // Activate or deactivate a crop listing
  const handleToggleAvailability = async (listing) => {
    const newStatus = !listing.isActive

    try {
      setUpdatingStatusId(listing.id)
      setError('')

      const updatedListing = await updateCropListingAvailability(
        listing.id,
        newStatus
      )

      setListings(previousListings =>
        previousListings.map(item =>
          item.id === listing.id ? updatedListing : item
        )
      )
    } catch (err) {
      console.error(
        'Availability Update Error:',
        err.response?.data || err.message
      )

      setError(
        err.response?.data?.message ||
        'Unable to update crop listing availability.'
      )
    } finally {
      setUpdatingStatusId(null)
    }
  }

  // Delete a crop listing
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this crop listing?'
    )

    if (!confirmed) return

    try {
      setDeletingId(id)
      setError('')

      await deleteCropListing(id)

      setListings(previousListings =>
        previousListings.filter(listing => listing.id !== id)
      )
    } catch (err) {
      console.error(
        'Delete Error:',
        err.response?.data || err.message
      )

      setError(
        err.response?.data?.message ||
        'Unable to delete this crop listing.'
      )
    } finally {
      setDeletingId(null)
    }
  }

  // Open edit form
  const handleEdit = (listing) => {
    setShowAddForm(false)
    setEditingListing(listing)
    setError('')
  }

  // Called after adding or updating a listing
  const handleListingSaved = async () => {
    setEditingListing(null)
    setShowAddForm(false)

    await fetchListings()
  }

  // Close forms
  const handleCancel = () => {
    setShowAddForm(false)
    setEditingListing(null)
  }

  return (
    <section className="crop-listings-page">

      {/* Page Heading */}
      <div className="crop-listings-heading">
        <div>
          <h1>My Crop Listings</h1>
          <p>Manage the crops you have listed for sale.</p>
        </div>

        {!showAddForm && !editingListing && (
          <button
            type="button"
            className="add-crop-button"
            onClick={() => setShowAddForm(true)}
          >
            + Add New Crop
          </button>
        )}
      </div>

      {/* Add Crop Form */}
      {showAddForm && (
        <AddCropListing
          onListingAdded={handleListingSaved}
          onCancel={handleCancel}
        />
      )}

      {/* Edit Crop Form */}
      {editingListing && (
        <AddCropListing
          key={editingListing.id}
          editingListing={editingListing}
          onListingAdded={handleListingSaved}
          onCancel={handleCancel}
        />
      )}

      {/* Error Message */}
      {error && (
        <p className="error-message">{error}</p>
      )}

      {/* Loading */}
      {loading && (
        <p>Loading your crop listings...</p>
      )}

      {/* Empty State */}
      {!loading && listings.length === 0 &&
        !showAddForm && !editingListing && (
          <div className="empty-listings">
            <h2>No Crop Listings Yet</h2>
            <p>You haven't added any crops for sale.</p>

            <button
              type="button"
              className="add-crop-button"
              onClick={() => setShowAddForm(true)}
            >
              + Add Your First Crop
            </button>
          </div>
        )}

      {/* Crop Listing Cards */}
      {!loading && listings.length > 0 && (
        <div className="crop-listings-grid">

          {listings.map(listing => (
            <article
              className="crop-listing-card"
              key={listing.id}
            >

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
                  ₹{listing.pricePerUnit} / {listing.unit}
                </p>

                <p>
                  <strong>Location:</strong>{' '}
                  {listing.location || 'Not specified'}
                </p>

                <p>
                  <strong>Availability:</strong>{' '}
                  {listing.isActive ? 'Active' : 'Inactive'}
                </p>
              </div>

              {/* Listing Actions */}
              <div className="crop-listing-actions">

                <button
                  type="button"
                  className="edit-listing-button"
                  onClick={() => handleEdit(listing)}
                  disabled={
                    deletingId === listing.id ||
                    updatingStatusId === listing.id
                  }
                >
                  Edit
                </button>

                <button
                  type="button"
                  className="availability-button"
                  onClick={() => handleToggleAvailability(listing)}
                  disabled={
                    deletingId === listing.id ||
                    updatingStatusId === listing.id
                  }
                >
                  {updatingStatusId === listing.id
                    ? 'Updating...'
                    : listing.isActive
                      ? 'Deactivate'
                      : 'Activate'}
                </button>

                <button
                  type="button"
                  className="delete-listing-button"
                  onClick={() => handleDelete(listing.id)}
                  disabled={
                    deletingId === listing.id ||
                    updatingStatusId === listing.id
                  }
                >
                  {deletingId === listing.id
                    ? 'Deleting...'
                    : 'Delete'}
                </button>

              </div>
            </article>
          ))}

        </div>
      )}

    </section>
  )
}

export default MyCropListings
