
import { useState } from 'react'
import { predictCropDisease } from '../services/cropDiseaseService'
import diseaseInformation from '../data/diseaseInformation'

function CropDiseaseDetection() {
  const [selectedImage, setSelectedImage] = useState(null)
  const [prediction, setPrediction] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // Handle image selection
  const handleImageChange = (event) => {
    const file = event.target.files?.[0]

    setPrediction(null)
    setError('')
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

  // Upload image and get AI prediction
  const handlePrediction = async () => {
    if (!selectedImage) {
      setError('Please select a crop leaf image first.')
      return
    }

    try {
      setLoading(true)
      setError('')
      setPrediction(null)

      const response = await predictCropDisease(selectedImage)

      if (!response.success || !response.prediction) {
        throw new Error(
          'The AI service returned an invalid response.'
        )
      }

      setPrediction(response.prediction)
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

  // Reset the page
  const handleReset = () => {
    setSelectedImage(null)
    setPrediction(null)
    setError('')

    const fileInput = document.getElementById('crop-leaf-image')

    if (fileInput) {
      fileInput.value = ''
    }
  }

  // Format disease name for display
  const formatDiseaseName = (name) => {
    return name?.replaceAll('_', ' ') || 'Unknown'
  }

  // Match the complete PlantVillage model label
  const getDiseaseGuidance = (diseaseName) => {
    if (!diseaseName) return null

    return diseaseInformation[diseaseName] || null
  }

  const guidance = prediction
    ? getDiseaseGuidance(prediction.predictedDisease)
    : null

  return (
    <div className="crop-disease-container">

      <div className="crop-disease-intro">
        <h2>AI Crop Disease Detection</h2>

        <p>
          Upload a leaf image to identify possible crop
          diseases using our AI model.
        </p>
      </div>

      <div className="crop-disease-card">

        <h3>Upload Crop Leaf Image</h3>

        <input
          id="crop-leaf-image"
          type="file"
          accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
          onChange={handleImageChange}
          disabled={loading}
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
            disabled={!selectedImage || loading}
          >
            {loading ? 'Analyzing Image...' : 'Detect Disease'}
          </button>

          <button
            type="button"
            onClick={handleReset}
            disabled={loading}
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
          <p className="error-message">
            {error}
          </p>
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

          </div>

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

                <strong>
                  {item.confidence}%
                </strong>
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
                Detailed guidance for this predicted disease
                is not available in our information library yet.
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
