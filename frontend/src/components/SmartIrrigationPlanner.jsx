

import { useEffect, useState } from 'react'
import { getCropCategories } from '../services/cropListingService'
import {
  searchLocation,
  getWeatherForecast
} from '../services/weatherService'
import './SmartIrrigationPlanner.css'

function SmartIrrigationPlanner() {
  const [categories, setCategories] = useState([])
  const [cropCategory, setCropCategory] = useState('')
  const [soilType, setSoilType] = useState('Loamy')
  const [growthStage, setGrowthStage] = useState('Growing')
  const [area, setArea] = useState('')
  const [city, setCity] = useState('')
  const [locations, setLocations] = useState([])
  const [weather, setWeather] = useState(null)

  const [loadingCategories, setLoadingCategories] = useState(true)
  const [loadingWeather, setLoadingWeather] = useState(false)
  const [error, setError] = useState('')
  const [advisory, setAdvisory] = useState(null)

  useEffect(() => {
    const loadCategories = async () => {
      try {
        const data = await getCropCategories()
        setCategories(data.filter(item => item.isActive))
      } catch {
        setError('Unable to load crop categories.')
      } finally {
        setLoadingCategories(false)
      }
    }

    loadCategories()
  }, [])

  const handleLocationSearch = async (event) => {
    event.preventDefault()
    setError('')
    setWeather(null)
    setAdvisory(null)
    setLocations([])

    if (!city.trim()) {
      setError('Please enter your farm location.')
      return
    }

    setLoadingWeather(true)

    try {
      const results = await searchLocation(city)
      setLocations(results)
    } catch (err) {
      setError(err.message || 'Location search failed.')
    } finally {
      setLoadingWeather(false)
    }
  }

  const handleLocationSelect = async (location) => {
    setLoadingWeather(true)
    setError('')
    setLocations([])
    setAdvisory(null)

    try {
      const data = await getWeatherForecast(
        location.latitude,
        location.longitude
      )

      setWeather({
        ...data,
        locationName: `${location.name}${location.admin1 ? `, ${location.admin1}` : ''}`
      })
    } catch (err) {
      setError(err.message || 'Unable to load weather forecast.')
    } finally {
      setLoadingWeather(false)
    }
  }

  const generateAdvisory = (event) => {
    event.preventDefault()
    setError('')
    setAdvisory(null)

    if (!cropCategory || !area || Number(area) <= 0) {
      setError('Please select a crop and enter a valid farm area.')
      return
    }

    if (!weather) {
      setError('Please search and select your farm location first.')
      return
    }

    const current = weather.current
    const daily = weather.daily

    const nextThreeDaysRain = daily.precipitation_sum
      .slice(0, 3)
      .reduce((total, value) => total + (value || 0), 0)

    const nextThreeDaysRainChance = Math.max(
      ...daily.precipitation_probability_max.slice(0, 3)
    )

    let recommendation = ''
    let status = 'normal'
    let reason = ''

    if (nextThreeDaysRain >= 10 || nextThreeDaysRainChance >= 70) {
      recommendation =
        'Consider postponing irrigation and monitor actual rainfall in your field.'

      reason =
        'The forecast indicates a significant chance of rainfall over the next three days.'

      status = 'rain'
    } else if (current.temperature_2m >= 35) {
      recommendation =
        'Check soil moisture carefully. If irrigation is required, prefer early morning or evening.'

      reason =
        'High temperatures may increase water loss through evaporation.'

      status = 'warning'
    } else {
      recommendation =
        'Check soil moisture before irrigation. If the root zone is dry, follow your crop-specific irrigation schedule.'

      reason =
        'No strong rainfall signal was detected in the three-day forecast.'

      status = 'normal'
    }

    const soilAdvice = {
      Sandy:
        'Sandy soil drains quickly. Check moisture more frequently and consider smaller, more frequent irrigation events.',
      Loamy:
        'Loamy soil generally retains a balanced amount of moisture. Monitor the root zone before watering.',
      Clay:
        'Clay soil retains water longer. Avoid overwatering and check for waterlogging before irrigation.'
    }

    const stageAdvice = {
      Initial:
        'During establishment, avoid letting the seed or young root zone dry out. Follow crop-specific guidance.',
      Growing:
        'Monitor moisture around active roots and maintain a consistent watering schedule.',
      Maturity:
        'Water requirements may change near maturity. Follow crop-specific guidance before reducing irrigation.'
    }

    setAdvisory({
      recommendation,
      reason,
      status,
      soilAdvice: soilAdvice[soilType],
      stageAdvice: stageAdvice[growthStage],
      rainfall: nextThreeDaysRain.toFixed(1),
      rainChance: nextThreeDaysRainChance,
      temperature: current.temperature_2m,
      crop: categories.find(
        item => String(item.id) === cropCategory
      )?.name || 'Selected crop',
      location: weather.locationName,
      area,
      soilType,
      growthStage
    })
  }

  return (
    <div className="irrigation-page">
      <div className="irrigation-intro">
        <h2>Smart Irrigation Planner</h2>
        <p>
          Plan irrigation using crop information, soil conditions
          and upcoming weather forecasts.
        </p>
      </div>

      <form
        className="irrigation-form"
        onSubmit={generateAdvisory}
      >
        <h3>Farm Information</h3>

        <div className="irrigation-form-grid">
          <div className="irrigation-field">
            <label>Crop Category</label>
            <select
              value={cropCategory}
              onChange={event => setCropCategory(event.target.value)}
              disabled={loadingCategories}
            >
              <option value="">
                {loadingCategories
                  ? 'Loading categories...'
                  : 'Select crop category'}
              </option>

              {categories.map(category => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>

          <div className="irrigation-field">
            <label>Farm Area (acres)</label>
            <input
              type="number"
              min="0.01"
              step="0.01"
              value={area}
              onChange={event => setArea(event.target.value)}
              placeholder="Enter farm area"
            />
          </div>

          <div className="irrigation-field">
            <label>Soil Type</label>
            <select
              value={soilType}
              onChange={event => setSoilType(event.target.value)}
            >
              <option value="Sandy">Sandy</option>
              <option value="Loamy">Loamy</option>
              <option value="Clay">Clay</option>
            </select>
          </div>

          <div className="irrigation-field">
            <label>Crop Growth Stage</label>
            <select
              value={growthStage}
              onChange={event => setGrowthStage(event.target.value)}
            >
              <option value="Initial">Initial / Seedling</option>
              <option value="Growing">Growing / Vegetative</option>
              <option value="Maturity">Maturity / Harvest</option>
            </select>
          </div>
        </div>

        <h3>Farm Location</h3>

        <div className="irrigation-location-search">
          <input
            type="text"
            value={city}
            onChange={event => setCity(event.target.value)}
            placeholder="Enter farm city, e.g. Ahmedabad"
          />

          <button type="button" onClick={handleLocationSearch}>
            Search Location
          </button>
        </div>

        {locations.length > 0 && (
          <div className="irrigation-location-results">
            {locations.map(location => (
              <button
                type="button"
                key={`${location.id}-${location.latitude}`}
                onClick={() => handleLocationSelect(location)}
              >
                {location.name}
                {location.admin1 ? `, ${location.admin1}` : ''}
                {location.country ? `, ${location.country}` : ''}
              </button>
            ))}
          </div>
        )}

        {weather && (
          <div className="irrigation-weather-status">
            Weather loaded for: <strong>{weather.locationName}</strong>
          </div>
        )}

        {loadingWeather && (
          <p>Loading weather information...</p>
        )}

        {error && (
          <div className="irrigation-error">{error}</div>
        )}

        <button
          className="irrigation-submit"
          type="submit"
          disabled={loadingCategories || loadingWeather}
        >
          Generate Irrigation Advisory
        </button>
      </form>

      {advisory && (
        <section className="irrigation-result">
          <h2>Irrigation Advisory</h2>

          <div className={`irrigation-recommendation ${advisory.status}`}>
            <h3>Recommendation</h3>
            <p>{advisory.recommendation}</p>
            <small>{advisory.reason}</small>
          </div>

          <div className="irrigation-summary">
            <div>
              <span>Crop</span>
              <strong>{advisory.crop}</strong>
            </div>

            <div>
              <span>Farm Area</span>
              <strong>{advisory.area} acres</strong>
            </div>

            <div>
              <span>Location</span>
              <strong>{advisory.location}</strong>
            </div>

            <div>
              <span>Temperature</span>
              <strong>{advisory.temperature} °C</strong>
            </div>

            <div>
              <span>Expected Rainfall (3 days)</span>
              <strong>{advisory.rainfall} mm</strong>
            </div>

            <div>
              <span>Maximum Rain Probability</span>
              <strong>{advisory.rainChance}%</strong>
            </div>
          </div>

          <div className="irrigation-extra-advice">
            <h3>Soil Recommendation</h3>
            <p>{advisory.soilAdvice}</p>

            <h3>Growth Stage Recommendation</h3>
            <p>{advisory.stageAdvice}</p>
          </div>

          <p className="irrigation-disclaimer">
            These are general planning suggestions, not precise
            irrigation quantities. Actual water requirements depend
            on crop variety, soil moisture, soil depth, local climate
            and farming practices. Check field conditions and local
            agricultural recommendations before irrigating.
          </p>
        </section>
      )}
    </div>
  )
}

export default SmartIrrigationPlanner
