
import { useEffect, useState } from 'react'
import {
  createProblemReport,
  getMyProblemReports,
  uploadProblemReportImage
} from '../services/problemReportService'

function FarmerProblemReports() {
  const [reports, setReports] = useState([])
  const [cropName, setCropName] = useState('')
  const [description, setDescription] = useState('')
  const [selectedImage, setSelectedImage] = useState(null)
  const [imagePreview, setImagePreview] = useState('')

  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  // Load farmer's problem reports
  const fetchReports = async () => {
    try {
      setLoading(true)
      setError('')

      const data = await getMyProblemReports()
      setReports(data)
    } catch (error) {
      console.error('Problem Reports Error:', error)

      setError(
        error.response?.data?.message ||
        'Unable to load your problem reports.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchReports()
  }, [])

  // Select and validate an image
  const handleImageChange = (event) => {
    const file = event.target.files?.[0]

    setError('')
    setSuccess('')

    if (!file) {
      setSelectedImage(null)
      setImagePreview('')
      return
    }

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
    setImagePreview(URL.createObjectURL(file))
  }

  // Submit a new farming problem
  const handleSubmit = async (event) => {
    event.preventDefault()

    setError('')
    setSuccess('')

    if (!cropName.trim() || !description.trim()) {
      setError('Please enter the crop name and problem description.')
      return
    }

    try {
      setSubmitting(true)

      // First create the problem report
      const createdReport = await createProblemReport({
        cropName: cropName.trim(),
        description: description.trim()
      })

      // Then upload the image using the newly created report ID
      if (selectedImage) {
        try {
          await uploadProblemReportImage(
            createdReport.id,
            selectedImage
          )

          setSuccess(
            'Your farming problem and image were submitted successfully.'
          )
        } catch (uploadError) {
          console.error('Image Upload Error:', uploadError)

          setSuccess(
            'Your problem was submitted, but image upload failed. Please try again.'
          )
        }
      } else {
        setSuccess('Your farming problem was submitted successfully.')
      }

      setCropName('')
      setDescription('')
      setSelectedImage(null)
      setImagePreview('')

      event.target.reset()

      await fetchReports()

    } catch (error) {
      console.error('Submit Problem Error:', error)

      setError(
        error.response?.data?.message ||
        'Unable to submit your problem. Please try again.'
      )
    } finally {
      setSubmitting(false)
    }
  }

  // Display status with different styles
  const getStatusClass = (status) => {
    switch (status) {
      case 'Resolved':
        return 'problem-status resolved'

      case 'InProgress':
        return 'problem-status in-progress'

      default:
        return 'problem-status pending'
    }
  }

  return (
    <div className="problem-reports-container">

      {/* Submit Problem Form */}
      <section className="problem-form-card">

        <h2>Report a Farming Problem</h2>

        <p>
          Describe your crop problem and get assistance
          from an agricultural expert.
        </p>

        {error && (
          <div className="problem-error">
            {error}
          </div>
        )}

        {success && (
          <div className="problem-success">
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit}>

          <div className="problem-form-group">
            <label htmlFor="cropName">
              Crop Name
            </label>

            <input
              id="cropName"
              type="text"
              placeholder="Example: Tomato, Rice, Wheat"
              value={cropName}
              onChange={(event) => setCropName(event.target.value)}
              maxLength={150}
              required
            />
          </div>

          <div className="problem-form-group">
            <label htmlFor="description">
              Describe Your Problem
            </label>

            <textarea
              id="description"
              placeholder="Describe the symptoms, affected leaves, crop condition, etc."
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              maxLength={2000}
              rows={5}
              required
            />
          </div>

          {/* Image Selection */}
          <div className="problem-form-group">
            <label htmlFor="problemImage">
              Upload Crop Image (Optional)
            </label>

            <input
              id="problemImage"
              type="file"
              accept=".jpg,.jpeg,.png,.webp"
              onChange={handleImageChange}
            />

            <small>
              JPG, PNG or WebP. Maximum size: 5 MB.
            </small>

            {imagePreview && (
              <div className="problem-image-preview">
                <img
                  src={imagePreview}
                  alt="Selected crop preview"
                />
              </div>
            )}
          </div>

          <button
            type="submit"
            className="problem-submit-button"
            disabled={submitting}
          >
            {submitting ? 'Submitting...' : 'Submit Problem'}
          </button>

        </form>

      </section>

      {/* Farmer's Submitted Reports */}
      <section className="my-problem-reports">

        <h2>My Farming Problems</h2>

        {loading && (
          <p>Loading your reports...</p>
        )}

        {!loading && reports.length === 0 && (
          <div className="problem-empty">
            You haven't submitted any farming problems yet.
          </div>
        )}

        {!loading && reports.length > 0 && (
          <div className="problem-report-list">

            {reports.map((report) => (
              <article
                className="problem-report-card"
                key={report.id}
              >

                <div className="problem-report-header">

                  <div>
                    <h3>{report.cropName}</h3>

                    <small>
                      Report #{report.id}
                    </small>
                  </div>

                  <span className={getStatusClass(report.status)}>
                    {report.status === 'InProgress'
                      ? 'In Progress'
                      : report.status}
                  </span>

                </div>

                <div className="problem-report-description">
                  <strong>Your Problem</strong>
                  <p>{report.description}</p>
                </div>

                {report.imageUrl && (
                  <div className="problem-report-image">
                    <strong>Uploaded Crop Image</strong>

                    <img
                      src={`http://localhost:5000${report.imageUrl}`}
                      alt={`${report.cropName} problem`}
                    />
                  </div>
                )}

                <div className="expert-response-section">

                  <strong>Expert Advice</strong>

                  {report.expertResponse ? (
                    <p>{report.expertResponse}</p>
                  ) : (
                    <p className="no-expert-response">
                      Waiting for an agricultural expert's response.
                    </p>
                  )}

                </div>

                <small className="problem-report-date">
                  Submitted: {new Date(report.createdAt).toLocaleString()}
                </small>

              </article>
            ))}

          </div>
        )}

      </section>

    </div>
  )
}

export default FarmerProblemReports
