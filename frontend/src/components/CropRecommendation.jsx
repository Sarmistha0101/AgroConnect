
import { useState } from 'react'
import {
  createCropRecommendation
} from '../services/cropRecommendationService'
import './CropRecommendation.css'

const initialForm = {
  state: '',
  district: '',
  soilType: '',
  season: '',
  soilPH: '',
  nitrogen: '',
  phosphorus: '',
  potassium: '',
  averageTemperature: '',
  rainfall: ''
}

function CropRecommendation() {
  const [formData, setFormData] = useState(initialForm)
  const [recommendation, setRecommendation] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleChange = (e) => {
    const { name, value } = e.target

    setFormData((previous) => ({
      ...previous,
      [name]: value
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    setError('')
    setRecommendation(null)
    setLoading(true)

    try {
      const requestData = {
        state: formData.state.trim(),
        district: formData.district.trim(),
        soilType: formData.soilType,
        season: formData.season,
        soilPH: formData.soilPH === '' ? null : Number(formData.soilPH),
        nitrogen: formData.nitrogen === '' ? null : Number(formData.nitrogen),
        phosphorus: formData.phosphorus === '' ? null : Number(formData.phosphorus),
        potassium: formData.potassium === '' ? null : Number(formData.potassium),
        averageTemperature:
          formData.averageTemperature === ''
            ? null
            : Number(formData.averageTemperature),
        rainfall: formData.rainfall === '' ? null : Number(formData.rainfall)
      }

      const result = await createCropRecommendation(requestData)

      setRecommendation(result)
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to generate crop recommendations. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  const handleReset = () => {
    setFormData(initialForm)
    setRecommendation(null)
    setError('')
  }

  return (
    <div className="crop-recommendation-page">
      <div className="crop-recommendation-header">
        <h2>Crop Recommendation System</h2>
        <p>
          Enter your soil and climate information to explore suitable crops
          for your agricultural conditions.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="recommendation-form">

        <h3>Location Information</h3>

        <div className="recommendation-form-grid">
          <div className="recommendation-field">
            <label>State *</label>
            <input
              type="text"
              name="state"
              value={formData.state}
              onChange={handleChange}
              placeholder="Enter state"
              maxLength="100"
              required
            />
          </div>

          <div className="recommendation-field">
            <label>District *</label>
            <input
              type="text"
              name="district"
              value={formData.district}
              onChange={handleChange}
              placeholder="Enter district"
              maxLength="100"
              required
            />
          </div>
        </div>

        <h3>Soil Information</h3>

        <div className="recommendation-form-grid">
          <div className="recommendation-field">
            <label>Soil Type *</label>
            <select
              name="soilType"
              value={formData.soilType}
              onChange={handleChange}
              required
            >
              <option value="">Select soil type</option>
              <option value="Black">Black Soil</option>
              <option value="Clay">Clay Soil</option>
              <option value="Loamy">Loamy Soil</option>
              <option value="Sandy">Sandy Soil</option>
              <option value="Sandy Loam">Sandy Loam</option>
              <option value="Clay Loam">Clay Loam</option>
            </select>
          </div>

          <div className="recommendation-field">
            <label>Soil pH (0–14)</label>
            <input
              type="number"
              name="soilPH"
              value={formData.soilPH}
              onChange={handleChange}
              min="0"
              max="14"
              step="0.1"
              placeholder="Example: 7.2"
            />
          </div>

          <div className="recommendation-field">
            <label>Nitrogen</label>
            <input
              type="number"
              name="nitrogen"
              value={formData.nitrogen}
              onChange={handleChange}
              min="0"
              step="any"
              placeholder="Enter nitrogen value"
            />
          </div>

          <div className="recommendation-field">
            <label>Phosphorus</label>
            <input
              type="number"
              name="phosphorus"
              value={formData.phosphorus}
              onChange={handleChange}
              min="0"
              step="any"
              placeholder="Enter phosphorus value"
            />
          </div>

          <div className="recommendation-field">
            <label>Potassium</label>
            <input
              type="number"
              name="potassium"
              value={formData.potassium}
              onChange={handleChange}
              min="0"
              step="any"
              placeholder="Enter potassium value"
            />
          </div>
        </div>

        <h3>Season and Climate Information</h3>

        <div className="recommendation-form-grid">
          <div className="recommendation-field">
            <label>Season *</label>
            <select
              name="season"
              value={formData.season}
              onChange={handleChange}
              required
            >
              <option value="">Select season</option>
              <option value="Kharif">Kharif</option>
              <option value="Rabi">Rabi</option>
            </select>
          </div>

          <div className="recommendation-field">
            <label>Average Temperature (°C)</label>
            <input
              type="number"
              name="averageTemperature"
              value={formData.averageTemperature}
              onChange={handleChange}
              min="-10"
              max="60"
              step="0.1"
              placeholder="Example: 28"
            />
          </div>

          <div className="recommendation-field">
            <label>Rainfall (mm)</label>
            <input
              type="number"
              name="rainfall"
              value={formData.rainfall}
              onChange={handleChange}
              min="0"
              max="5000"
              step="any"
              placeholder="Example: 100"
            />
          </div>
        </div>

        <div className="recommendation-actions">
          <button type="submit" disabled={loading}>
            {loading ? 'Generating...' : 'Get Crop Recommendations'}
          </button>

          <button
            type="button"
            className="recommendation-reset-button"
            onClick={handleReset}
          >
            Reset
          </button>
        </div>
      </form>

      {error && (
        <div className="recommendation-error">
          {error}
        </div>
      )}

      {recommendation && (
        <div className="recommendation-results">
          <h3>Recommended Crops</h3>

          <p>
            Location: {recommendation.district}, {recommendation.state}
          </p>

          <p>
            Method: {recommendation.recommendationMethod}
          </p>

          <div className="recommendation-results-grid">
            {recommendation.recommendations?.map((crop) => (
              <div
                className="recommendation-result-card"
                key={crop.id}
              >
                <span className="recommendation-rank">
                  Rank #{crop.rank}
                </span>

                <h4>{crop.cropName}</h4>

                <p className="recommendation-score">
                  Suitability score: {crop.suitabilityScore}/100
                </p>

                <p>{crop.explanation}</p>
              </div>
            ))}
          </div>

          <p className="recommendation-disclaimer">
            These are preliminary rule-based estimates, not guaranteed
            crop outcomes. Consider local agricultural expert advice
            before making planting decisions.
          </p>
        </div>
      )}
    </div>
  )
}

export default CropRecommendation
