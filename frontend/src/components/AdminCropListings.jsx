
import { useCallback, useEffect, useState } from 'react'

import {
  getAdminCropListings,
  updateAdminCropListingAvailability,
  deleteAdminCropListing
} from '../services/adminCropListingsService'

function AdminCropListings() {
  const [listings, setListings] = useState([])

  const [search, setSearch] = useState('')
  const [isActive, setIsActive] = useState('')

  const [selectedListing, setSelectedListing] = useState(null)

  const [loading, setLoading] = useState(true)
  const [actionId, setActionId] = useState(null)

  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  // Fetch crop listings
  const fetchListings = useCallback(async () => {
    try {
      setLoading(true)
      setError('')

      const data = await getAdminCropListings(
        search,
        isActive
      )

      setListings(data)
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to load crop listings. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }, [search, isActive])

  useEffect(() => {
    fetchListings()
  }, [fetchListings])

  // Search listings
  const handleSearch = (event) => {
    event.preventDefault()
    fetchListings()
  }

  // Clear filters
  const handleClearFilters = () => {
    setSearch('')
    setIsActive('')
    setError('')
    setSuccess('')
  }

  // Activate or deactivate listing
  const handleToggleAvailability = async (listing) => {
    const newStatus = !listing.isActive

    try {
      setActionId(listing.id)
      setError('')
      setSuccess('')

      const response =
        await updateAdminCropListingAvailability(
          listing.id,
          newStatus
        )

      setSuccess(
        response.message ||
        'Crop listing status updated successfully.'
      )

      await fetchListings()

      if (selectedListing?.id === listing.id) {
        setSelectedListing((previous) => ({
          ...previous,
          isActive: newStatus
        }))
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to update crop listing status.'
      )
    } finally {
      setActionId(null)
    }
  }

  // Delete listing
  const handleDelete = async (listing) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${listing.cropName}"?`
    )

    if (!confirmed) {
      return
    }

    try {
      setActionId(listing.id)
      setError('')
      setSuccess('')

      const response =
        await deleteAdminCropListing(listing.id)

      setSuccess(
        response.message ||
        'Crop listing deleted successfully.'
      )

      if (selectedListing?.id === listing.id) {
        setSelectedListing(null)
      }

      await fetchListings()
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to delete crop listing.'
      )
    } finally {
      setActionId(null)
    }
  }

  // View listing details
  const handleViewDetails = (listing) => {
    setSelectedListing(listing)
  }

  return (
    <div className="admin-crop-listings-page">

      {/* Search and Filters */}
      <form
        className="admin-crop-listings-filters"
        onSubmit={handleSearch}
      >
        <input
          type="text"
          placeholder="Search crop or farmer name..."
          value={search}
          onChange={(event) =>
            setSearch(event.target.value)
          }
        />

        <select
          value={isActive}
          onChange={(event) =>
            setIsActive(event.target.value)
          }
        >
          <option value="">All Listings</option>
          <option value="true">Active Listings</option>
          <option value="false">Inactive Listings</option>
        </select>

        <button type="submit">
          Search
        </button>

        <button
          type="button"
          className="admin-clear-button"
          onClick={handleClearFilters}
        >
          Clear
        </button>
      </form>

      {/* Success */}
      {success && (
        <div className="success-message">
          {success}
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      {/* Listing Count */}
      {!loading && (
        <p className="admin-crop-listings-count">
          Total Listings: {listings.length}
        </p>
      )}

      {/* Listings Table */}
      {loading ? (
        <p className="admin-crop-listings-message">
          Loading crop listings...
        </p>
      ) : (
        <div className="admin-crop-listings-table-container">
          <table className="admin-crop-listings-table">

            <thead>
              <tr>
                <th>Crop</th>
                <th>Quantity</th>
                <th>Price / Unit</th>
                <th>Farmer</th>
                <th>Location</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {listings.length === 0 ? (
                <tr>
                  <td colSpan="7">
                    No crop listings found.
                  </td>
                </tr>
              ) : (
                listings.map((listing) => (
                  <tr key={listing.id}>

                    <td>
                      <strong>{listing.cropName}</strong>
                      <small>
                        {listing.cropCategoryName || 'Uncategorized'}
                      </small>
                    </td>

                    <td>
                      {listing.quantity} {listing.unit}
                    </td>

                    <td>
                      ₹{Number(
                        listing.pricePerUnit
                      ).toFixed(2)}
                    </td>

                    <td>
                      {listing.farmerName}
                      <small>{listing.farmerEmail || '-'}</small>
                    </td>

                    <td>
                      {listing.location || '-'}
                    </td>

                    <td>
                      <span
                        className={
                          listing.isActive
                            ? 'admin-listing-active'
                            : 'admin-listing-inactive'
                        }
                      >
                        {listing.isActive
                          ? 'Active'
                          : 'Inactive'}
                      </span>
                    </td>

                    <td>
                      <div className="admin-listing-actions">

                        <button
                          type="button"
                          className="admin-view-button"
                          onClick={() =>
                            handleViewDetails(listing)
                          }
                        >
                          Details
                        </button>

                        <button
                          type="button"
                          className="admin-toggle-button"
                          disabled={actionId === listing.id}
                          onClick={() =>
                            handleToggleAvailability(listing)
                          }
                        >
                          {actionId === listing.id
                            ? 'Updating...'
                            : listing.isActive
                              ? 'Deactivate'
                              : 'Activate'}
                        </button>

                        <button
                          type="button"
                          className="admin-delete-button"
                          disabled={actionId === listing.id}
                          onClick={() =>
                            handleDelete(listing)
                          }
                        >
                          Delete
                        </button>

                      </div>
                    </td>

                  </tr>
                ))
              )}
            </tbody>

          </table>
        </div>
      )}

      {/* Selected Listing Details */}
      {selectedListing && (
        <div className="admin-crop-listing-details">

          <div className="admin-crop-listing-details-heading">
            <h2>Crop Listing Details</h2>

            <button
              type="button"
              onClick={() => setSelectedListing(null)}
            >
              Close
            </button>
          </div>

          <p>
            <strong>Crop:</strong>{' '}
            {selectedListing.cropName}
          </p>

          <p>
            <strong>Description:</strong>{' '}
            {selectedListing.description || '-'}
          </p>

          <p>
            <strong>Quantity:</strong>{' '}
            {selectedListing.quantity} {selectedListing.unit}
          </p>

          <p>
            <strong>Price per unit:</strong>{' '}
            ₹{Number(
              selectedListing.pricePerUnit
            ).toFixed(2)}
          </p>

          <p>
            <strong>Farmer:</strong>{' '}
            {selectedListing.farmerName}
          </p>

          <p>
            <strong>Farmer Email:</strong>{' '}
            {selectedListing.farmerEmail || '-'}
          </p>

          <p>
            <strong>Location:</strong>{' '}
            {selectedListing.location || '-'}
          </p>

          <p>
            <strong>Category:</strong>{' '}
            {selectedListing.cropCategoryName || 'Uncategorized'}
          </p>

          <p>
            <strong>Status:</strong>{' '}
            {selectedListing.isActive ? 'Active' : 'Inactive'}
          </p>

          <p>
            <strong>Listing Status:</strong>{' '}
            {selectedListing.status}
          </p>

          <p>
            <strong>Created:</strong>{' '}
            {selectedListing.createdAt
              ? new Date(
                  selectedListing.createdAt
                ).toLocaleString()
              : '-'}
          </p>

        </div>
      )}

    </div>
  )
}

export default AdminCropListings
