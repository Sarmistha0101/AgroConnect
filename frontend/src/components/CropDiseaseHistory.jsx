import { useEffect, useMemo, useState } from 'react'
import { getCropDiseaseHistory } from '../services/cropDiseaseService'
import { API_ORIGIN } from '../api/apiConfig'

//const API_BASE_URL = 'http://localhost:5000'
const ITEMS_PER_PAGE = 5

function CropDiseaseHistory() {
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Search and filters
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCropFilter, setSelectedCropFilter] = useState('all')
  const [mismatchFilter, setMismatchFilter] = useState('all')
  const [expertReviewFilter, setExpertReviewFilter] = useState('all')

  // Pagination
  const [currentPage, setCurrentPage] = useState(1)

  // --------------------------------------------------
  // Load crop disease history
  // --------------------------------------------------

  const fetchHistory = async () => {
    try {
      setLoading(true)
      setError('')

      const response = await getCropDiseaseHistory()

      const records = Array.isArray(response)
        ? response
        : Array.isArray(response?.data)
          ? response.data
          : Array.isArray(response?.data?.items)
            ? response.data.items
            : []

      setHistory(records)
    } catch (err) {
      console.error('Failed to load crop disease history:', err)
      setError(
        err.response?.data?.message ||
        'Unable to load crop disease history. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchHistory()
  }, [])

  // --------------------------------------------------
  // Formatting helpers
  // --------------------------------------------------

  const formatCropName = (crop) => {
    if (!crop) return 'Unknown'

    return String(crop)
      .replace(/___/g, ' - ')
      .replace(/_/g, ' ')
      .replace(/\b\w/g, (char) => char.toUpperCase())
  }

  const formatDiseaseName = (disease) => {
    if (!disease) return 'Unknown Disease'

    return String(disease)
      .replace(/___/g, ' - ')
      .replace(/_/g, ' ')
      .replace(/\b\w/g, (char) => char.toUpperCase())
  }

  const formatPercentage = (value) => {
    if (value === null || value === undefined || value === '') {
      return 'N/A'
    }

    const number = Number(value)

    if (Number.isNaN(number)) return 'N/A'

    return `${number.toFixed(2)}%`
  }

  const formatDate = (dateValue) => {
    if (!dateValue) return 'Date unavailable'

    const date = new Date(dateValue)

    if (Number.isNaN(date.getTime())) {
      return 'Date unavailable'
    }

    return date.toLocaleString()
  }

  const getImageUrl = (item) => {
  if (item.imageUrl) {
    if (item.imageUrl.startsWith('http')) {
      return item.imageUrl
    }

    return `${API_ORIGIN}${item.imageUrl.startsWith('/') ? '' : '/'}${item.imageUrl}`
  }

  if (item.imageFileName) {
    return `${API_ORIGIN}/uploads/crop-disease/${item.imageFileName}`
  }

  return null
}

  // --------------------------------------------------
  // Available crop names
  // --------------------------------------------------

  const availableCrops = useMemo(() => {
    const crops = history
      .map((item) => item.selectedCrop)
      .filter(Boolean)

    return [...new Set(crops)].sort()
  }, [history])

  // --------------------------------------------------
  // Analytics
  // --------------------------------------------------

  const analytics = useMemo(() => ({
    totalPredictions: history.length,

    cropMismatches: history.filter(
      (item) => item.cropMismatch === true
    ).length,

    expertReviews: history.filter(
      (item) => item.needsExpertReview === true
    ).length,

    cropMatches: history.filter(
      (item) => item.cropMismatch === false
    ).length
  }), [history])

  // --------------------------------------------------
  // Search and filtering
  // --------------------------------------------------

  const filteredHistory = useMemo(() => {
    return history.filter((item) => {
      const search = searchTerm.toLowerCase().trim()

      const matchesSearch =
        !search ||
        String(item.predictedDisease || '').toLowerCase().includes(search) ||
        String(item.selectedCrop || '').toLowerCase().includes(search) ||
        String(item.predictedCrop || '').toLowerCase().includes(search)

      const matchesCrop =
        selectedCropFilter === 'all' ||
        item.selectedCrop === selectedCropFilter

      let matchesMismatch = true

      if (mismatchFilter === 'mismatch') {
        matchesMismatch = item.cropMismatch === true
      } else if (mismatchFilter === 'match') {
        matchesMismatch = item.cropMismatch === false
      } else if (mismatchFilter === 'unknown') {
        matchesMismatch =
          item.cropMismatch === null ||
          item.cropMismatch === undefined
      }

      let matchesExpertReview = true

      if (expertReviewFilter === 'required') {
        matchesExpertReview = item.needsExpertReview === true
      } else if (expertReviewFilter === 'not-required') {
        matchesExpertReview = item.needsExpertReview === false
      } else if (expertReviewFilter === 'unknown') {
        matchesExpertReview =
          item.needsExpertReview === null ||
          item.needsExpertReview === undefined
      }

      return (
        matchesSearch &&
        matchesCrop &&
        matchesMismatch &&
        matchesExpertReview
      )
    })
  }, [
    history,
    searchTerm,
    selectedCropFilter,
    mismatchFilter,
    expertReviewFilter
  ])

  // Reset pagination when filters change
  useEffect(() => {
    setCurrentPage(1)
  }, [
    searchTerm,
    selectedCropFilter,
    mismatchFilter,
    expertReviewFilter
  ])

  // --------------------------------------------------
  // Pagination
  // --------------------------------------------------

  const totalPages = Math.ceil(filteredHistory.length / ITEMS_PER_PAGE)

  const paginatedHistory = filteredHistory.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  )

  const goToPage = (page) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page)
    }
  }

  // --------------------------------------------------
  // Clear filters
  // --------------------------------------------------

  const clearFilters = () => {
    setSearchTerm('')
    setSelectedCropFilter('all')
    setMismatchFilter('all')
    setExpertReviewFilter('all')
    setCurrentPage(1)
  }

  const hasActiveFilters =
    searchTerm !== '' ||
    selectedCropFilter !== 'all' ||
    mismatchFilter !== 'all' ||
    expertReviewFilter !== 'all'

  // --------------------------------------------------
  // Export filtered history to CSV
  // --------------------------------------------------

  const exportHistoryToCSV = () => {
    if (filteredHistory.length === 0) {
      alert('No records available to export.')
      return
    }

    const headers = [
      'Prediction ID',
      'Selected Crop',
      'Predicted Crop',
      'Predicted Disease',
      'Confidence',
      'Prediction Margin',
      'Crop Mismatch',
      'Expert Review Required',
      'Analysis Date'
    ]

    const escapeCSV = (value) => {
      const text = String(value ?? '')
      return `"${text.replace(/"/g, '""')}"`
    }

    const rows = filteredHistory.map((item) => [
      item.id,
      item.selectedCrop || 'Unknown',
      item.predictedCrop || 'Unknown',
      item.predictedDisease || 'Unknown',
      item.confidence ?? '',
      item.predictionMargin ?? '',
      item.cropMismatch === true
        ? 'Yes'
        : item.cropMismatch === false
          ? 'No'
          : 'Unknown',
      item.needsExpertReview === true
        ? 'Yes'
        : item.needsExpertReview === false
          ? 'No'
          : 'Unknown',
      item.createdAt || ''
    ])

    const csvContent = [
      headers.map(escapeCSV).join(','),
      ...rows.map((row) => row.map(escapeCSV).join(','))
    ].join('\n')

    const blob = new Blob(
      [csvContent],
      { type: 'text/csv;charset=utf-8;' }
    )

    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')

    link.href = url
    link.download = 'crop-disease-history.csv'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)

    URL.revokeObjectURL(url)
  }

  // --------------------------------------------------
  // Loading state
  // --------------------------------------------------

  if (loading) {
    return (
      <div className="crop-history-container">
        <div className="crop-history-loading">
          <p>Loading crop disease history...</p>
        </div>
      </div>
    )
  }

  // --------------------------------------------------
  // Main UI
  // --------------------------------------------------

  return (
    <div className="crop-history-container">

      {/* Header */}
      <div className="crop-history-panel-header">
        <div>
          <h2>🌿 Crop Disease History</h2>
          <p>Review your previous crop disease predictions.</p>
        </div>

        <div className="crop-history-header-actions">
          <button
            className="crop-history-export"
            onClick={exportHistoryToCSV}
            disabled={filteredHistory.length === 0}
          >
            Export CSV
          </button>

          <button
            className="crop-history-refresh"
            onClick={fetchHistory}
          >
            ↻ Refresh History
          </button>
        </div>
      </div>

      {/* Error message */}
      {error && (
        <div className="crop-history-error">
          {error}
        </div>
      )}

      {/* Analytics */}
      <div className="crop-disease-analytics">

        <div className="crop-analytics-card total">
          <span>Total Predictions</span>
          <h2>{analytics.totalPredictions}</h2>
          <p>All recorded predictions</p>
        </div>

        <div className="crop-analytics-card mismatch">
          <span>Crop Mismatches</span>
          <h2>{analytics.cropMismatches}</h2>
          <p>Selected and predicted crop differ</p>
        </div>

        <div className="crop-analytics-card review">
          <span>Expert Reviews</span>
          <h2>{analytics.expertReviews}</h2>
          <p>Predictions requiring expert review</p>
        </div>

        <div className="crop-analytics-card match">
          <span>Crop Matches</span>
          <h2>{analytics.cropMatches}</h2>
          <p>Selected and predicted crop match</p>
        </div>

      </div>

      {/* Search and filters */}
      <div className="crop-history-filters">

        <input
          type="text"
          className="crop-history-search"
          placeholder="Search disease or crop..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />

        <select
          value={selectedCropFilter}
          onChange={(e) => setSelectedCropFilter(e.target.value)}
        >
          <option value="all">All Crops</option>

          {availableCrops.map((crop) => (
            <option key={crop} value={crop}>
              {formatCropName(crop)}
            </option>
          ))}
        </select>

        <select
          value={mismatchFilter}
          onChange={(e) => setMismatchFilter(e.target.value)}
        >
          <option value="all">All Crop Verification</option>
          <option value="mismatch">Crop Mismatch</option>
          <option value="match">Crop Match</option>
          <option value="unknown">Unknown</option>
        </select>

        <select
          value={expertReviewFilter}
          onChange={(e) => setExpertReviewFilter(e.target.value)}
        >
          <option value="all">All Expert Review Status</option>
          <option value="required">Review Required</option>
          <option value="not-required">Review Not Required</option>
          <option value="unknown">Unknown</option>
        </select>

        {hasActiveFilters && (
          <button
            className="crop-history-clear-filters"
            onClick={clearFilters}
          >
            Clear Filters
          </button>
        )}

        <span className="crop-history-filter-count">
          {filteredHistory.length} record(s) found
        </span>

      </div>

      {/* History records */}
      {filteredHistory.length === 0 ? (
        <div className="crop-history-empty">
          <h3>No Records Found</h3>
          <p>
            {history.length === 0
              ? 'You have not made any crop disease predictions yet.'
              : 'No records match your search or selected filters.'}
          </p>

          {hasActiveFilters && (
            <button
              className="crop-history-clear-filters"
              onClick={clearFilters}
            >
              Clear Filters
            </button>
          )}
        </div>
      ) : (
        <>
          <div className="crop-history-list">

            {paginatedHistory.map((item) => {
              const imageUrl = getImageUrl(item)

              return (
                <div
                  className="crop-history-card"
                  key={item.id}
                >

                  {/* Record heading */}
                  <div className="crop-history-card-header">
                    <div>
                      <h3>
                        {formatDiseaseName(item.predictedDisease)}
                      </h3>

                      <p>
                        Prediction ID: {item.id}
                      </p>
                    </div>

                    <span className="crop-history-date">
                      {formatDate(item.createdAt)}
                    </span>
                  </div>

                  {/* Crop verification */}
                  <div className="crop-verification-section">
                    <h4>Crop Verification</h4>

                    <div className="crop-verification-details">
                      <p>
                        <strong>Selected Crop:</strong>{' '}
                        {formatCropName(item.selectedCrop)}
                      </p>

                      <p>
                        <strong>Predicted Crop:</strong>{' '}
                        {formatCropName(item.predictedCrop)}
                      </p>
                    </div>

                    {item.cropMismatch === true && (
                      <div className="crop-mismatch-warning">
                        ⚠️ Crop mismatch detected. The selected crop
                        differs from the model's predicted crop.
                      </div>
                    )}

                    {item.cropMismatch === false && (
                      <div className="crop-match-message">
                        ✓ Selected crop matches the predicted crop.
                      </div>
                    )}

                    {(item.cropMismatch === null ||
                      item.cropMismatch === undefined) && (
                      <div className="crop-verification-unknown">
                        Crop verification information is unavailable
                        for this record.
                      </div>
                    )}
                  </div>

                  {/* Expert review */}
                  <div className="crop-expert-review-section">
                    <h4>Expert Review</h4>

                    {item.needsExpertReview === true ? (
                      <div className="crop-expert-review-warning">
                        ⚠️ Expert review recommended.
                      </div>
                    ) : item.needsExpertReview === false ? (
                      <div className="crop-expert-review-success">
                        ✓ Expert review is not currently flagged.
                      </div>
                    ) : (
                      <div className="crop-expert-review-unknown">
                        Expert review status is unavailable.
                      </div>
                    )}

                    {item.warningMessage && (
                      <p className="crop-history-warning-message">
                        {item.warningMessage}
                      </p>
                    )}
                  </div>

                  {/* Image and prediction details */}
                  <div className="crop-history-card-content">

                    {imageUrl && (
                      <div className="crop-history-image">
                        <img
                          src={imageUrl}
                          alt="Uploaded crop leaf"
                          onError={(e) => {
                            e.currentTarget.style.display = 'none'
                          }}
                        />
                      </div>
                    )}

                    <div className="crop-history-details">

                      <p>
                        <strong>Confidence:</strong>{' '}
                        {formatPercentage(item.confidence)}
                      </p>

                      <p>
                        <strong>Prediction Margin:</strong>{' '}
                        {formatPercentage(item.predictionMargin)}
                      </p>

                      <p>
                        <strong>Analysis Date:</strong>{' '}
                        {formatDate(item.createdAt)}
                      </p>

                    </div>
                  </div>

                  {/* Top predictions */}
                  {Array.isArray(item.topPredictions) &&
                    item.topPredictions.length > 0 && (
                      <div className="crop-history-top-predictions">
                        <h4>Top Predictions</h4>

                        <div className="crop-history-prediction-list">
                          {item.topPredictions
  .slice(0, 3)
  .map((prediction, index) => {
    const diseaseName =
      prediction.Disease ||
      prediction.disease ||
      prediction.label ||
      prediction.className ||
      prediction.predictedDisease ||
      'Unknown'

    const confidence =
      prediction.Confidence ??
      prediction.confidence ??
      prediction.probability

    const formattedDisease = formatDiseaseName(diseaseName)

    return (
      <div
        className="crop-history-prediction-item"
        key={index}
      >
        <span className="prediction-rank">
          {index + 1}
        </span>

        <span className="prediction-disease">
          {formattedDisease}
        </span>

        <strong className="prediction-confidence">
          {confidence != null
            ? `${Number(confidence).toFixed(2)}%`
            : 'N/A'}
        </strong>
      </div>
    )
  })}
                        </div>
                      </div>
                    )}

                  <div className="crop-history-disclaimer">
                    <p>
                      ⓘ AI predictions are provided for informational
                      purposes. Please consult an agricultural expert
                      before taking important crop-treatment decisions.
                    </p>
                  </div>

                </div>
              )
            })}

          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="crop-history-pagination">

              <div className="crop-history-pagination-info">
                Showing{' '}
                {(currentPage - 1) * ITEMS_PER_PAGE + 1}
                {' '}to{' '}
                {Math.min(
                  currentPage * ITEMS_PER_PAGE,
                  filteredHistory.length
                )}
                {' '}of {filteredHistory.length} records
              </div>

              <div className="crop-history-page-numbers">

                <button
                  onClick={() => goToPage(currentPage - 1)}
                  disabled={currentPage === 1}
                >
                  Previous
                </button>

                {Array.from(
                  { length: totalPages },
                  (_, index) => index + 1
                ).map((page) => (
                  <button
                    key={page}
                    className={
                      currentPage === page ? 'active' : ''
                    }
                    onClick={() => goToPage(page)}
                  >
                    {page}
                  </button>
                ))}

                <button
                  onClick={() => goToPage(currentPage + 1)}
                  disabled={currentPage === totalPages}
                >
                  Next
                </button>

              </div>
            </div>
          )}
        </>
      )}

    </div>
  )
}

export default CropDiseaseHistory
