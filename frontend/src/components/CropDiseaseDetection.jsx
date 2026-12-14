
import { useEffect, useState } from 'react'
import { predictCropDisease } from '../services/cropDiseaseService'

function CropDiseaseDetection() {
  const [selectedImage, setSelectedImage] = useState(null)
  const [previewUrl, setPreviewUrl] = useState('')
  const [prediction, setPrediction] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // Create and clean up image preview URL
  useEffect(() => {
    if (!selectedImage) {
      setPreviewUrl('')
      return
    }

    const imageUrl = URL.createObjectURL(selectedImage)
    setPreviewUrl(imageUrl)

    return () => URL.revokeObjectURL(imageUrl)
  }, [selectedImage])

  // Handle image selection
  const handleImageChange = (event) => {
    const file = event.target.files?.[0]

    setPrediction(null)
    setError('')

    if (!file) {
      setSelectedImage(null)
      return
    }

    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/webp'
    ]

    if (!allowedTypes.includes(file.type)) {
      setSelectedImage(null)
      setError('Please select a JPG, PNG or WEBP image.')
      event.target.value = ''
      return
    }

    if (file.size > 10 * 1024 * 1024) {
      setSelectedImage(null)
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
        throw new Error('The AI service returned an invalid response.')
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

  return (
    <div className="crop-disease-container">
      <div className="crop-disease-intro">
        <h2>AI Crop Disease Detection</h2>

        <p>
          Upload a crop leaf image to identify possible
          diseases using our AI model.
        </p>
      </div>

      <div className="crop-disease-card">
        <h3>Upload Crop Leaf Image</h3>

        <input
          id="crop-leaf-image"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleImageChange}
        />

        <p className="crop-disease-hint">
          Supported formats: JPG, PNG and WEBP.
          Maximum size: 10 MB.
        </p>

        {previewUrl && (
          <div className="crop-image-preview">
            <h4>Selected Image</h4>

            <img
              src={previewUrl}
              alt="Selected crop leaf"
            />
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
              {prediction.predictedDisease?.replaceAll('_', ' ') ||
                'Prediction unavailable'}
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
                  {item.disease.replaceAll('_', ' ')}
                </span>

                <strong>{item.confidence}%</strong>
              </div>
            ))}
          </div>

          <p className="crop-disease-disclaimer">
            Important: This is an AI-generated preliminary
            prediction, not a confirmed diagnosis. Please
            consult an agricultural expert before taking
            treatment decisions.
          </p>
        </div>
      )}
    </div>
  )
}

export default CropDiseaseDetection
