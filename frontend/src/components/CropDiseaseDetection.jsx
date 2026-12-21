
import { useState } from 'react'
import { predictCropDisease } from '../services/cropDiseaseService'
import { requestCropDiseaseReview } from '../services/problemReportService'
import diseaseInformation from '../data/diseaseInformation'
import diseaseTreatmentRecommendations from '../data/diseaseTreatmentRecommendations'

const supportedCrops = [
  { value: 'Apple', label: 'Apple' },
  { value: 'Blueberry', label: 'Blueberry' },
  { value: 'Cherry_(including_sour)', label: 'Cherry' },
  { value: 'Corn_(maize)', label: 'Corn' },
  { value: 'Grape', label: 'Grape' },
  { value: 'Orange', label: 'Orange' },
  { value: 'Peach', label: 'Peach' },
  { value: 'Pepper,_bell', label: 'Bell Pepper' },
  { value: 'Potato', label: 'Potato' },
  { value: 'Raspberry', label: 'Raspberry' },
  { value: 'Soybean', label: 'Soybean' },
  { value: 'Squash', label: 'Squash' },
  { value: 'Strawberry', label: 'Strawberry' },
  { value: 'Tomato', label: 'Tomato' }
]

function CropDiseaseDetection() {
  const [selectedCrop, setSelectedCrop] = useState('')
  const [selectedImage, setSelectedImage] = useState(null)
  const [prediction, setPrediction] = useState(null)
  const [predictionId, setPredictionId] = useState(null)

  const [loading, setLoading] = useState(false)
  const [requestingReview, setRequestingReview] = useState(false)

  const [error, setError] = useState('')
  const [reviewMessage, setReviewMessage] = useState('')
  const [reviewError, setReviewError] = useState('')

  const handleCropChange = (event) => {
    setSelectedCrop(event.target.value)
    setPrediction(null)
    setPredictionId(null)
    setError('')
    setReviewMessage('')
    setReviewError('')
  }

  const handleImageChange = (event) => {
    const file = event.target.files?.[0]

    setPrediction(null)
    setPredictionId(null)
    setError('')
    setReviewMessage('')
    setReviewError('')
    setSelectedImage(null)

    if (!file) return

    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/webp'
    ]

    if (!allowedTypes.includes(file.type)) {
      setError('Please select a JPG, PNG or WEBP image.')
      event.target.value = ''
      return
    }

    if (file.size > 10 * 1024 * 1024) {
      setError('Image size must not exceed 10 MB.')
      event.target.value = ''
      return
    }

    setSelectedImage(file)
  }

  const handlePrediction = async () => {
    if (!selectedCrop) {
      setError('Please select the crop first.')
      return
    }

    if (!selectedImage) {
      setError('Please select a crop leaf image first.')
      return
    }

    try {
      setLoading(true)
      setError('')
      setReviewMessage('')
      setReviewError('')
      setPrediction(null)
      setPredictionId(null)

      const response = await predictCropDisease(
        selectedImage,
        selectedCrop
      )

      if (!response?.prediction) {
        throw new Error('The AI service returned an invalid response.')
      }

      setPrediction(response.prediction)
      setPredictionId(response.predictionId ?? null)

    } catch (err) {
      console.error('Crop Disease Prediction Error:', err)

      setError(
        err.response?.data?.message ||
        err.response?.data?.detail ||
        err.message ||
        'Unable to predict crop disease. Please try again.'
      )

    } finally {
      setLoading(false)
    }
  }

  const handleExpertReview = async () => {
    if (!predictionId) {
      setReviewError(
        'Prediction ID is missing. Please analyze the image again.'
      )
      return
    }

    try {
      setRequestingReview(true)
      setReviewError('')
      setReviewMessage('')

      const response = await requestCropDiseaseReview(predictionId)

      setReviewMessage(
        response.message ||
        'Agricultural expert review requested successfully.'
      )

    } catch (err) {
      console.error('Expert Review Request Error:', err)

      setReviewError(
        err.response?.data?.message ||
        err.response?.data?.detail ||
        'Unable to request expert review. Please try again.'
      )

    } finally {
      setRequestingReview(false)
    }
  }

  const handleReset = () => {
    setSelectedCrop('')
    setSelectedImage(null)
    setPrediction(null)
    setPredictionId(null)
    setError('')
    setReviewMessage('')
    setReviewError('')

    const fileInput = document.getElementById('crop-leaf-image')

    if (fileInput) {
      fileInput.value = ''
    }
  }

  const formatDiseaseName = (name) =>
    name?.replaceAll('_', ' ').replaceAll('___', ' - ') || 'Unknown'

  const getDiseaseGuidance = (diseaseName) => {
    if (!diseaseName) return null
    return diseaseInformation[diseaseName] || null
  }

  const guidance = prediction
    ? getDiseaseGuidance(prediction.predictedDisease)
    : null
const treatmentRecommendation = prediction
  ? diseaseTreatmentRecommendations[prediction.predictedDisease] || null
  : null
  
  return (
    <div className="crop-disease-container">

      <div className="crop-disease-intro">
        <h2>AI Crop Disease Detection</h2>

        <p>
          Select your crop and upload its leaf image to identify
          possible crop diseases using our AI model.
        </p>
      </div>

      <div className="crop-disease-card">

        <h3>Select Crop and Upload Leaf Image</h3>

        <label htmlFor="selected-crop">
          Select Crop
        </label>

        <select
          id="selected-crop"
          value={selectedCrop}
          onChange={handleCropChange}
          disabled={loading || requestingReview}
        >
          <option value="">-- Select a crop --</option>

          {supportedCrops.map((crop) => (
            <option key={crop.value} value={crop.value}>
              {crop.label}
            </option>
          ))}
        </select>

        <p className="crop-disease-hint">
          Select the actual crop shown in your uploaded image.
        </p>

        <input
          id="crop-leaf-image"
          type="file"
          accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
          onChange={handleImageChange}
          disabled={loading || requestingReview}
        />

        <p className="crop-disease-hint">
          Supported formats: JPG, PNG and WEBP.
          Maximum size: 10 MB.
        </p>

        {selectedImage && (
          <div className="crop-image-preview">
            <h4>Selected Image</h4>
            <p>{selectedImage.name}</p>
            <p>
              Size: {(selectedImage.size / 1024).toFixed(2)} KB
            </p>
          </div>
        )}

        <div className="crop-disease-actions">

          <button
            type="button"
            onClick={handlePrediction}
            disabled={!selectedImage || !selectedCrop || loading || requestingReview}
          >
            {loading ? 'Analyzing Image...' : 'Detect Disease'}
          </button>

          <button
            type="button"
            onClick={handleReset}
            disabled={loading || requestingReview}
          >
            Reset
          </button>

        </div>

        {loading && (
          <p className="crop-disease-loading">
            Please wait. Our AI model is analyzing your image...
          </p>
        )}

        {error && (
          <p className="error-message">{error}</p>
        )}

      </div>

      {prediction && (
        <div className="crop-disease-result">

          <h3>AI Prediction Result</h3>

          <div className="prediction-main">

            <p>Predicted Disease</p>

            <h2>
              {formatDiseaseName(prediction.predictedDisease)}
            </h2>

            <p>
              Confidence: {prediction.confidence}%
            </p>

            <p>
              Selected Crop: {selectedCrop}
            </p>

            <p>
              AI Predicted Crop: {prediction.predictedCrop || 'Unknown'}
            </p>

          </div>

          {prediction.cropMismatch === true && (
            <div className="prediction-warning prediction-warning-uncertain">
              <h4>Crop Mismatch Detected</h4>

              <p>
                The selected crop does not match the crop associated
                with the AI prediction. Please verify your uploaded
                image and request agricultural expert review.
              </p>
            </div>
          )}

          {typeof prediction.predictionMargin === 'number' && (
            <div className="prediction-margin-info">
              <p>
                <strong>Prediction Margin:</strong>{' '}
                {prediction.predictionMargin}%
              </p>

              <small>
                Difference between the confidence of the first
                and second predictions.
              </small>
            </div>
          )}

          {prediction.needsExpertReview === true && (
            <div className="prediction-warning prediction-warning-uncertain">
              <h4>Attention: Expert Review Recommended</h4>

              <p>
                {prediction.warningMessage ||
                  'This prediction needs verification. Please consult an agricultural expert.'}
              </p>

              <p>
                Do not make treatment decisions based only on
                this prediction.
              </p>
            </div>
          )}

          {prediction.needsExpertReview === false && (
            <div className="prediction-warning prediction-warning-info">
              <h4>Prediction Information</h4>

              <p>
                {prediction.warningMessage ||
                  'The top prediction is ahead of the second prediction, but this is not a confirmed diagnosis.'}
              </p>
            </div>
          )}

          {prediction.needsExpertReview === true && (
            <div className="expert-review-section">

              <h4>Need Help From an Agricultural Expert?</h4>

              <p>
                Your AI prediction needs verification. You can send
                this prediction to an agricultural expert for review.
              </p>

              <button
                type="button"
                onClick={handleExpertReview}
                disabled={!predictionId || requestingReview || !!reviewMessage}
              >
                {requestingReview
                  ? 'Requesting Review...'
                  : reviewMessage
                    ? 'Review Requested'
                    : 'Request Expert Review'}
              </button>

              {reviewMessage && (
                <p className="success-message">
                  {reviewMessage}
                </p>
              )}

              {reviewError && (
                <p className="error-message">
                  {reviewError}
                </p>
              )}

            </div>
          )}

          <h4>Top 3 Predictions</h4>

          <div className="prediction-list">

            {prediction.topPredictions?.map((item, index) => (
              <div
                className="prediction-item"
                key={`${item.disease}-${index}`}
              >
                <span>
                  {formatDiseaseName(item.disease)}
                </span>

                <strong>{item.confidence}%</strong>
              </div>
            ))}

          </div>

          {guidance ? (
            <div className="disease-guidance">

              <h3>Disease Information & Management Guidance</h3>

              <h4>{guidance.title}</h4>

              <section>
                <h4>Common Symptoms</h4>
                <ul>
                  {guidance.symptoms.map((item, index) => (
                    <li key={index}>{item}</li>
                  ))}
                </ul>
              </section>

              <section>
                <h4>Possible Causes</h4>
                <ul>
                  {guidance.causes.map((item, index) => (
                    <li key={index}>{item}</li>
                  ))}
                </ul>
              </section>

              <section>
                <h4>Prevention</h4>
                <ul>
                  {guidance.prevention.map((item, index) => (
                    <li key={index}>{item}</li>
                  ))}
                </ul>
              </section>

              <section>
                <h4>General Management</h4>
                <ul>
                  {guidance.management.map((item, index) => (
                    <li key={index}>{item}</li>
                  ))}
                </ul>
              </section>

            </div>
          ) : (
            <div className="disease-guidance">

              <h3>Disease Information</h3>

              <p>
                Detailed guidance for this predicted disease is
                not available in our information library yet.
                Please consult an agricultural expert.
              </p>

            </div>
          )}

          <p className="crop-disease-disclaimer">
            Important: AI predictions are preliminary and are not
            confirmed diagnoses. Symptoms can have multiple causes.
            Consult an agricultural expert before making treatment
            decisions or applying crop protection products.
          </p>

        </div>
      )}

    </div>
  )
}

export default CropDiseaseDetection
