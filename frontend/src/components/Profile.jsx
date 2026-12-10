
import { useEffect, useState } from 'react'
import {
  getMyProfile,
  updateMyProfile
} from '../services/profileService'

function Profile() {
  const [profile, setProfile] = useState(null)

  const [formData, setFormData] = useState({
    fullName: '',
    phoneNumber: '',
    address: ''
  })

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [isEditing, setIsEditing] = useState(false)

  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  // Load logged-in user's profile
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true)
        setError('')

        const data = await getMyProfile()

        setProfile(data)

        setFormData({
          fullName: data.fullName || '',
          phoneNumber: data.phoneNumber || '',
          address: data.address || ''
        })
      } catch (err) {
        console.error(
          'Profile Error:',
          err.response?.data || err.message
        )

        setError(
          err.response?.data?.message ||
          'Unable to load your profile.'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchProfile()
  }, [])

  // Update form fields
  const handleChange = (e) => {
    const { name, value } = e.target

    setFormData((previous) => ({
      ...previous,
      [name]: value
    }))
  }

  // Save updated profile
  const handleSave = async (e) => {
    e.preventDefault()

    try {
      setSaving(true)
      setError('')
      setSuccess('')

      const result = await updateMyProfile(formData)

      setProfile(result.profile)

      setFormData({
        fullName: result.profile.fullName || '',
        phoneNumber: result.profile.phoneNumber || '',
        address: result.profile.address || ''
      })

      setIsEditing(false)
      setSuccess('Profile updated successfully!')
    } catch (err) {
      console.error(
        'Update Profile Error:',
        err.response?.data || err.message
      )

      const apiErrors = err.response?.data?.errors

      setError(
        Array.isArray(apiErrors)
          ? apiErrors.join(', ')
          : err.response?.data?.message ||
            'Unable to update your profile.'
      )
    } finally {
      setSaving(false)
    }
  }

  // Cancel editing and restore saved values
  const handleCancel = () => {
    setFormData({
      fullName: profile.fullName || '',
      phoneNumber: profile.phoneNumber || '',
      address: profile.address || ''
    })

    setIsEditing(false)
    setError('')
    setSuccess('')
  }

  // Format membership date
  const formatDate = (date) => {
    if (!date) return 'Not available'

    return new Date(date).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    })
  }

  if (loading) {
    return <p>Loading your profile...</p>
  }

  if (error && !profile) {
    return <p className="error-message">{error}</p>
  }

  if (!profile) {
    return <p>Profile information not found.</p>
  }

  return (
    <section className="profile-page">
      <div className="profile-card">

        <div className="profile-avatar">
          {profile.fullName?.charAt(0).toUpperCase() || 'U'}
        </div>

        <h2>{profile.fullName}</h2>

        <p className="profile-email">
          {profile.email}
        </p>

        {success && (
          <p className="profile-success-message">
            {success}
          </p>
        )}

        {error && (
          <p className="error-message">
            {error}
          </p>
        )}

        {!isEditing ? (
          <>
            <div className="profile-details">

              <div className="profile-detail">
                <span>Full Name</span>
                <strong>{profile.fullName || 'Not available'}</strong>
              </div>

              <div className="profile-detail">
                <span>Email Address</span>
                <strong>{profile.email || 'Not available'}</strong>
              </div>

              <div className="profile-detail">
                <span>Phone Number</span>
                <strong>{profile.phoneNumber || 'Not provided'}</strong>
              </div>

              <div className="profile-detail">
                <span>Address</span>
                <strong>{profile.address || 'Not provided'}</strong>
              </div>

              <div className="profile-detail">
                <span>Member Since</span>
                <strong>{formatDate(profile.createdAt)}</strong>
              </div>

            </div>

            <button
              type="button"
              className="profile-edit-button"
              onClick={() => {
                setSuccess('')
                setError('')
                setIsEditing(true)
              }}
            >
              Edit Profile
            </button>
          </>
        ) : (
          <form
            className="profile-form"
            onSubmit={handleSave}
          >

            <div className="profile-form-group">
              <label htmlFor="fullName">
                Full Name
              </label>

              <input
                id="fullName"
                type="text"
                name="fullName"
                value={formData.fullName}
                onChange={handleChange}
                minLength={2}
                maxLength={100}
                required
              />
            </div>

            <div className="profile-form-group">
              <label htmlFor="email">
                Email Address
              </label>

              <input
                id="email"
                type="email"
                value={profile.email || ''}
                disabled
              />

              <small>
                Email address cannot be changed here.
              </small>
            </div>

            <div className="profile-form-group">
              <label htmlFor="phoneNumber">
                Phone Number
              </label>

              <input
                id="phoneNumber"
                type="tel"
                name="phoneNumber"
                value={formData.phoneNumber}
                onChange={handleChange}
                maxLength={20}
              />
            </div>

            <div className="profile-form-group">
              <label htmlFor="address">
                Address
              </label>

              <textarea
                id="address"
                name="address"
                value={formData.address}
                onChange={handleChange}
                maxLength={250}
                rows={3}
              />
            </div>

            <div className="profile-form-actions">
              <button
                type="submit"
                className="profile-save-button"
                disabled={saving}
              >
                {saving ? 'Saving...' : 'Save Changes'}
              </button>

              <button
                type="button"
                className="profile-cancel-button"
                onClick={handleCancel}
                disabled={saving}
              >
                Cancel
              </button>
            </div>

          </form>
        )}

        <div className="profile-member-since">
          Member since: {formatDate(profile.createdAt)}
        </div>

      </div>
    </section>
  )
}

export default Profile
