
import { useEffect, useState } from 'react'
import { getCropDiseaseHistory } from '../services/cropDiseaseService'

const API_BASE_URL = 'http://localhost:5000'

function CropDiseaseHistory() {
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchHistory = async () => {
    try {
      setLoading(true)
      setError('')

      const data = await getCropDiseaseHistory()
      setHistory(Array.isArray(data) ? data : [])
    } catch (err) {
      console.error('Crop Disease History Error:', err)

      setError(
        err.response?.data?.message ||
        err.response?.data?.title ||
        'Unable to load crop disease prediction history. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchHistory()
  }, [])

  const formatDiseaseName = (name) => {
    if (!name) return 'Unknown Disease'

    return name
      .replaceAll('___', ' ')
      .replaceAll('_', ' ')
      .trim()
      .split(/\s+/)
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ')
  }

  const formatPercentage = (value) => {
    const percentage = Number(value)

    return Number.isFinite(percentage)
      ? `${percentage.toFixed(2)}%`
      : 'N/A'
  }

  const getProgressWidth = (value) => {
    const percentage = Number(value)

    if (!Number.isFinite(percentage)) return 0

    return Math.min(100, Math.max(0, percentage))
  }

  const formatDate = (date) => {
    if (!date) return 'Date unavailable'

    const parsedDate = new Date(date)

    if (Number.isNaN(parsedDate.getTime())) {
      return 'Date unavailable'
    }

    return parsedDate.toLocaleString()
  }

  return (
    <div className="crop-history-page">

      {/* Page Heading */}
      <div className="crop-history-heading">
        <div>
          <span className="crop-history-eyebrow">
            AGROCONNECT AI
          </span>

          <h1>Crop Disease Prediction History</h1>

          <p>
            Review your previously analyzed crop images, AI predictions,
            confidence scores and expert review recommendations.
          </p>
        </div>

        <div className="crop-history-count">
          <span>Total Predictions</span>
          <strong>{history.length}</strong>
        </div>
      </div>

      {/* History Section */}
      <section className="crop-history-panel">

        <div className="crop-history-panel-header">
          <div>
            <h2>Your Prediction History</h2>
            <p>
              Each record contains the uploaded image and the model's
              prediction results.
            </p>
          </div>

          <button
            type="button"
            className="crop-history-refresh"
            onClick={fetchHistory}
            disabled={loading}
          >
            {loading ? 'Refreshing...' : 'Refresh History'}
          </button>
        </div>

        {/* Loading */}
        {loading && (
          <div className="crop-history-message">
            <div className="crop-history-spinner"></div>
            <p>Loading your prediction history...</p>
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="crop-history-error">
            <strong>Unable to load history</strong>
            <p>{error}</p>

            <button
              type="button"
              onClick={fetchHistory}
              className="crop-history-retry"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && history.length === 0 && (
          <div className="crop-history-empty">
            <div className="crop-history-empty-icon">🌿</div>

            <h3>No Predictions Yet</h3>

            <p>
              You have not analyzed any crop images yet.
              Upload a crop leaf image using Crop Disease Detection
              to see your results here.
            </p>
          </div>
        )}

        {/* Prediction Records */}
        {!loading && !error && history.length > 0 && (
          <div className="crop-history-list">

            {history.map((item) => {
              const predictions = Array.isArray(item.topPredictions)
                ? item.topPredictions
                : []

              const needsExpertReview = item.needsExpertReview
              const predictionMargin = item.predictionMargin
              const warningMessage = item.warningMessage

              return (
                <article
                  className="crop-history-record"
                  key={item.id}
                >

                  {/* Record Header */}
                  <div className="crop-history-record-header">
                    <div>
                      <span className="crop-history-record-label">
                        PREDICTION #{item.id}
                      </span>

                      <h3>
                        {formatDiseaseName(item.predictedDisease)}
                      </h3>
                    </div>

                    <span className="crop-history-status">
                      Analysis Complete
                    </span>
                  </div>

                  {/* Expert Review Status */}
                  {needsExpertReview === true && (
                    <div className="history-review-warning">
                      <strong>Attention: Expert Review Recommended</strong>
                      <p>
                        This prediction has a low separation between
                        its top two AI scores. Please consult an
                        agricultural expert before treatment.
                      </p>
                    </div>
                  )}

                  {needsExpertReview === false && (
                    <div className="history-review-info">
                      <strong>Prediction Information</strong>
                      <p>
                        The top prediction is clearly ahead of the
                        second prediction. However, this is still an
                        AI-generated preliminary result, not a confirmed diagnosis.
                      </p>
                    </div>
                  )}

                  {needsExpertReview == null && (
                    <div className="history-review-unknown">
                      <strong>Review Information Unavailable</strong>
                      <p>
                        This is an older prediction. Expert review
                        information was not recorded at that time.
                      </p>
                    </div>
                  )}

                  {/* Main Content */}
                  <div className="crop-history-content">

                    {/* Uploaded Image */}
                    <div className="crop-history-image-section">
                      <h4>Uploaded Crop Image</h4>

                      {item.imageUrl ? (
                        <div className="crop-history-image-frame">
                          <img
                            src={`${API_BASE_URL}${item.imageUrl}`}
                            alt={`Crop leaf showing ${formatDiseaseName(
                              item.predictedDisease
                            )}`}
                            onError={(event) => {
                              event.currentTarget
                                .parentElement
                                ?.classList.add('image-load-failed')
                            }}
                          />

                          <div className="crop-history-image-fallback">
                            <span>🖼️</span>
                            <p>Image preview unavailable</p>
                          </div>
                        </div>
                      ) : (
                        <div className="crop-history-image-fallback image-missing">
                          <span>🖼️</span>
                          <p>
                            Image is unavailable for this older prediction.
                          </p>
                        </div>
                      )}

                      <p className="crop-history-filename">
                        <span>File:</span>
                        {item.imageFileName || 'Filename unavailable'}
                      </p>
                    </div>

                    {/* Prediction Details */}
                    <div className="crop-history-details">

                      {/* Confidence */}
                      <div className="crop-history-confidence">
                        <span>AI Confidence Score</span>

                        <strong>
                          {formatPercentage(item.confidence)}
                        </strong>

                        <div className="crop-history-confidence-track">
                          <div
                            className="crop-history-confidence-fill"
                            style={{
                              width: `${getProgressWidth(item.confidence)}%`
                            }}
                          ></div>
                        </div>

                        <small>
                          Confidence represents the model's score for
                          its predicted category, not a guarantee.
                        </small>
                      </div>

                      {/* Prediction Margin */}
                      <div className="history-margin-card">
                        <span>Prediction Margin</span>

                        <strong>
                          {predictionMargin == null
                            ? 'Not available'
                            : formatPercentage(predictionMargin)}
                        </strong>

                        <small>
                          Difference between the top two prediction scores.
                          A smaller margin indicates greater uncertainty.
                        </small>
                      </div>

                      {/* Saved Warning Message */}
                      {warningMessage && (
                        <div className="history-saved-warning">
                          <strong>AI Recommendation</strong>
                          <p>{warningMessage}</p>
                        </div>
                      )}

                      {/* Metadata */}
                      <div className="crop-history-metadata">

                        <div>
                          <span>Prediction ID</span>
                          <strong>#{item.id}</strong>
                        </div>

                        <div>
                          <span>Analysis Date</span>
                          <strong>{formatDate(item.createdAt)}</strong>
                        </div>

                      </div>

                      {/* Top Predictions */}
                      <div className="crop-history-top-predictions">
                        <h4>Top 3 AI Predictions</h4>

                        {predictions.length > 0 ? (
                          <div className="crop-history-prediction-list">
                            {predictions.slice(0, 3).map(
                              (prediction, index) => {
                                const disease =
                                  prediction.disease ||
                                  prediction.Disease

                                const confidence =
                                  prediction.confidence ??
                                  prediction.Confidence

                                return (
                                  <div
                                    className="crop-history-prediction-item"
                                    key={`${item.id}-${index}`}
                                  >
                                    <div className="crop-history-prediction-info">
                                      <div className="crop-history-prediction-name">
                                        <span className="crop-history-rank">
                                          {index + 1}
                                        </span>

                                        <strong>
                                          {formatDiseaseName(disease)}
                                        </strong>
                                      </div>

                                      <span className="crop-history-prediction-percent">
                                        {formatPercentage(confidence)}
                                      </span>
                                    </div>

                                    <div className="crop-history-progress-track">
                                      <div
                                        className="crop-history-progress-fill"
                                        style={{
                                          width: `${getProgressWidth(confidence)}%`
                                        }}
                                      ></div>
                                    </div>
                                  </div>
                                )
                              }
                            )}
                          </div>
                        ) : (
                          <p className="crop-history-no-predictions">
                            Additional prediction details are unavailable.
                          </p>
                        )}
                      </div>

                    </div>
                  </div>

                  {/* Disclaimer */}
                  <div className="crop-history-disclaimer">
                    <span>ⓘ</span>

                    <p>
                      <strong>Important:</strong> This is an AI-generated
                      preliminary prediction. It is not a confirmed
                      agricultural diagnosis. Consult an agricultural
                      expert before making treatment decisions.
                    </p>
                  </div>

                </article>
              )
            })}

          </div>
        )}

      </section>
    </div>
  )
}

export default CropDiseaseHistory
