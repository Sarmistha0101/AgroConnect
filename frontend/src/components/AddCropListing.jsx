import { useEffect, useState } from 'react'
import { API_ORIGIN } from '../api/apiConfig'

import {
  getCropCategories,
  createCropListing,
  updateCropListing,
  uploadCropListingImage
} from '../services/cropListingService'

// Initial form values
const getInitialFormData = (listing) => ({
  cropName: listing?.cropName || '',
  description: listing?.description || '',
  quantity: listing?.quantity ?? '',
  unit: listing?.unit || 'Kg',
  pricePerUnit: listing?.pricePerUnit ?? '',
  location: listing?.location || '',
  cropCategoryId: listing?.cropCategoryId != null
    ? String(listing.cropCategoryId)
    : ''
})

function AddCropListing({
  onListingAdded,
  onCancel,
  editingListing
}) {
  const isEditing = Boolean(editingListing)

  // Form state
  const [formData, setFormData] = useState(
    () => getInitialFormData(editingListing)
  )

  // Other states
  const [categories, setCategories] = useState([])
  const [loadingCategories, setLoadingCategories] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  // Image states
  const [selectedImage, setSelectedImage] = useState(null)
  const [imagePreview, setImagePreview] = useState('')

  // Load existing image when editing
  useEffect(() => {
    if (editingListing?.imageUrl) {
      setImagePreview(
        `${API_ORIGIN}${editingListing.imageUrl}`
      )
    } else {
      setImagePreview('')
    }

    setSelectedImage(null)
  }, [editingListing])

  // Generate selected image preview
  useEffect(() => {
    if (!selectedImage) return

    const previewUrl = URL.createObjectURL(selectedImage)
    setImagePreview(previewUrl)

    return () => URL.revokeObjectURL(previewUrl)
  }, [selectedImage])

  // Load crop categories
  useEffect(() => {
    let isMounted = true

    const fetchCategories = async () => {
      try {
        const data = await getCropCategories()

        if (isMounted) {
          setCategories(
            Array.isArray(data)
              ? data.filter(category => category.isActive)
              : []
          )
        }
      } catch (err) {
        console.error(
          'Category Error:',
          err.response?.data || err.message
        )

        if (isMounted) {
          setError('Unable to load crop categories.')
        }
      } finally {
        if (isMounted) {
          setLoadingCategories(false)
        }
      }
    }

    fetchCategories()

    return () => {
      isMounted = false
    }
  }, [])

  // Handle input changes
  const handleChange = (event) => {
    const { name, value } = event.target

    setFormData(previous => ({
      ...previous,
      [name]: value
    }))

    setError('')
    setSuccess('')
  }

  // Handle image selection
  const handleImageChange = (event) => {
    const file = event.target.files[0]

    if (!file) return

    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/webp'
    ]

    if (!allowedTypes.includes(file.type)) {
      setError('Only JPG, PNG and WebP images are allowed.')
      event.target.value = ''
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('Image size cannot exceed 5 MB.')
      event.target.value = ''
      return
    }

    setSelectedImage(file)
    setError('')
    setSuccess('')
  }

  // Remove selected image
  const handleRemoveImage = () => {
    setSelectedImage(null)

    setImagePreview(
      editingListing?.imageUrl
        ? `${API_ORIGIN}${editingListing.imageUrl}`
        : ''
    )

    const imageInput = document.getElementById('cropImage')

    if (imageInput) {
      imageInput.value = ''
    }

    setError('')
  }

  // Submit form
  const handleSubmit = async (event) => {
    event.preventDefault()

    setError('')
    setSuccess('')

    const cropName = formData.cropName.trim()
    const quantity = Number(formData.quantity)
    const pricePerUnit = Number(formData.pricePerUnit)

    // Validate crop name
    if (cropName.length < 2) {
      setError('Crop name must contain at least 2 characters.')
      return
    }

    // Validate quantity
    if (!Number.isFinite(quantity) || quantity <= 0) {
      setError('Quantity must be greater than zero.')
      return
    }

    // Validate price
    if (!Number.isFinite(pricePerUnit) || pricePerUnit <= 0) {
      setError('Price must be greater than zero.')
      return
    }

    const listingData = {
      cropName,
      description: formData.description.trim() || null,
      quantity,
      unit: formData.unit,
      pricePerUnit,
      location: formData.location.trim() || null,
      cropCategoryId: formData.cropCategoryId
        ? Number(formData.cropCategoryId)
        : null
    }

    try {
      setSubmitting(true)

      let savedListing

      if (isEditing) {
        savedListing = await updateCropListing(
          editingListing.id,
          listingData
        )
      } else {
        savedListing = await createCropListing(listingData)
      }

      // Upload image after saving the crop listing
      if (selectedImage) {
        const listingId = isEditing
          ? editingListing.id
          : savedListing?.id

        if (!listingId) {
          throw new Error(
            'Crop listing was saved, but its ID was not returned. Image upload could not continue.'
          )
        }

        await uploadCropListingImage(
          listingId,
          selectedImage
        )
      }

      setSuccess(
        isEditing
          ? 'Crop listing updated successfully!'
          : 'Crop listing created successfully!'
      )

      setSelectedImage(null)

      if (onListingAdded) {
        await onListingAdded()
      }

    } catch (err) {
      console.error(
        'Save Listing Error:',
        err.response?.data || err.message
      )

      const validationErrors = err.response?.data?.errors

      if (validationErrors) {
        setError(
          Object.values(validationErrors)
            .flat()
            .join(' ')
        )
      } else {
        setError(
          err.response?.data?.message ||
          err.message ||
          `Unable to ${isEditing ? 'update' : 'create'} crop listing.`
        )
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="add-crop-container">

      {/* Form Heading */}
      <div className="add-crop-heading">
        <div>
          <h2>
            {isEditing ? 'Edit Crop Listing' : 'Add New Crop'}
          </h2>

          <p>
            {isEditing
              ? 'Update the details of your crop listing.'
              : 'Enter the details of the crop you want to sell.'}
          </p>
        </div>

        <button
          type="button"
          className="cancel-crop-button"
          onClick={onCancel}
          disabled={submitting}
        >
          Cancel
        </button>
      </div>

      {/* Error Message */}
      {error && (
        <p className="error-message">{error}</p>
      )}

      {/* Success Message */}
      {success && (
        <p className="success-message">{success}</p>
      )}

      {/* Crop Form */}
      <form
        className="crop-form"
        onSubmit={handleSubmit}
      >
        <div className="crop-form-grid">

          {/* Crop Name */}
          <div className="form-group">
            <label htmlFor="cropName">Crop Name *</label>

            <input
              id="cropName"
              type="text"
              name="cropName"
              value={formData.cropName}
              onChange={handleChange}
              placeholder="Example: Rice"
              minLength={2}
              maxLength={150}
              required
            />
          </div>

          {/* Crop Category */}
          <div className="form-group">
            <label htmlFor="cropCategoryId">Crop Category</label>

            <select
              id="cropCategoryId"
              name="cropCategoryId"
              value={formData.cropCategoryId}
              onChange={handleChange}
              disabled={loadingCategories}
            >
              <option value="">
                {loadingCategories
                  ? 'Loading categories...'
                  : 'Select Category'}
              </option>

              {categories.map(category => (
                <option
                  key={category.id}
                  value={category.id}
                >
                  {category.name}
                </option>
              ))}
            </select>
          </div>

          {/* Quantity */}
          <div className="form-group">
            <label htmlFor="quantity">Quantity *</label>

            <input
              id="quantity"
              type="number"
              name="quantity"
              value={formData.quantity}
              onChange={handleChange}
              placeholder="Example: 100"
              min="0.01"
              step="0.01"
              required
            />
          </div>

          {/* Unit */}
          <div className="form-group">
            <label htmlFor="unit">Unit *</label>

            <select
              id="unit"
              name="unit"
              value={formData.unit}
              onChange={handleChange}
              required
            >
              <option value="Kg">Kilogram (Kg)</option>
              <option value="Quintal">Quintal</option>
              <option value="Ton">Ton</option>
              <option value="Piece">Piece</option>
              <option value="Bag">Bag</option>
            </select>
          </div>

          {/* Price */}
          <div className="form-group">
            <label htmlFor="pricePerUnit">
              Price Per Unit (₹) *
            </label>

            <input
              id="pricePerUnit"
              type="number"
              name="pricePerUnit"
              value={formData.pricePerUnit}
              onChange={handleChange}
              placeholder="Example: 60"
              min="0.01"
              step="0.01"
              required
            />
          </div>

          {/* Location */}
          <div className="form-group">
            <label htmlFor="location">Location</label>

            <input
              id="location"
              type="text"
              name="location"
              value={formData.location}
              onChange={handleChange}
              placeholder="Example: Ahmedabad"
              maxLength={200}
            />
          </div>

          {/* Description */}
          <div className="form-group full-width">
            <label htmlFor="description">Description</label>

            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Describe the crop quality and details..."
              maxLength={1000}
              rows={4}
            />
          </div>

          {/* Crop Image Upload */}
          <div className="form-group crop-image-upload">
            <label htmlFor="cropImage">
              Crop Image
            </label>

            <input
              id="cropImage"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleImageChange}
            />

            <small>
              Supported formats: JPG, PNG and WebP. Maximum size: 5 MB.
            </small>

            {/* Image Preview */}
            {imagePreview && (
              <div className="crop-image-preview">
                <img
                  src={imagePreview}
                  alt="Crop preview"
                />

                <button
                  type="button"
                  className="remove-crop-image"
                  onClick={handleRemoveImage}
                >
                  Remove Selected Image
                </button>
              </div>
            )}
          </div>

        </div>

        {/* Submit Button */}
        <button
          type="submit"
          className="submit-crop-button"
          disabled={submitting || loadingCategories}
        >
          {submitting
            ? (isEditing ? 'Updating...' : 'Adding Crop...')
            : (isEditing
                ? 'Update Crop Listing'
                : 'Add Crop Listing')}
        </button>

      </form>
    </div>
  )
}

export default AddCropListing
