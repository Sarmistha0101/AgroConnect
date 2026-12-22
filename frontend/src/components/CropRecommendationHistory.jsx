
import { useEffect, useState } from 'react'
import { getMyCropRecommendations } from '../services/cropRecommendationService'
import './CropRecommendationHistory.css'

function CropRecommendationHistory() {
  const [recommendations, setRecommendations] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchRecommendations = async () => {
      try {
        setLoading(true)
        setError('')

        const data = await getMyCropRecommendations()
        setRecommendations(Array.isArray(data) ? data : [])
      } catch (err) {
        console.error('Crop Recommendation History Error:', err)

        setError(
          err.response?.data?.message ||
          'Unable to load crop recommendation history.'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchRecommendations()
  }, [])

  if (loading) {
    return <p>Loading crop recommendation history...</p>
  }

  if (error) {
    return <p className="crop-history-error">{error}</p>
  }

  if (recommendations.length === 0) {
    return (
      <div className="crop-history-empty">
        <h3>No Recommendation History</h3>
        <p>Generate your first crop recommendation to see it here.</p>
      </div>
    )
  }

  return (
    <div className="crop-history-page">
      <div className="crop-history-header">
        <h2>Your Recommendation History</h2>
        <p>
          Review your previously generated crop recommendations.
        </p>
      </div>

      <div className="crop-history-list">
        {recommendations.map((item) => (
          <div className="crop-history-card" key={item.id}>
            <div className="crop-history-card-header">
              <div>
                <h3>
                  {item.district}, {item.state}
                </h3>

                <p>
                  {new Date(item.createdAt).toLocaleString()}
                </p>
              </div>

              <span className="crop-history-method">
                {item.recommendationMethod}
              </span>
            </div>

            <div className="crop-history-details">
              <p><strong>Soil:</strong> {item.soilType}</p>
              <p><strong>Season:</strong> {item.season}</p>
            </div>

            <h4>Recommended Crops</h4>

            <div className="crop-history-crops">
              {item.recommendations?.map((crop) => (
                <div
                  className="crop-history-crop"
                  key={crop.id}
                >
                  <span className="crop-history-rank">
                    #{crop.rank}
                  </span>

                  <div>
                    <strong>{crop.cropName}</strong>

                    <p>
                      Suitability score: {crop.suitabilityScore}/100
                    </p>

                    <small>{crop.explanation}</small>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default CropRecommendationHistory
