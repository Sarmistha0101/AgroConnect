
import { useState } from 'react'
import {
  searchLocation,
  getWeatherForecast,
} from '../services/weatherService'
import './WeatherAdvisory.css'

function getWeatherDescription(code) {
  if (code === 0) return 'Clear sky'
  if ([1, 2, 3].includes(code)) return 'Partly cloudy'
  if ([45, 48].includes(code)) return 'Foggy'
  if ([51, 53, 55].includes(code)) return 'Drizzle'
  if ([61, 63, 65].includes(code)) return 'Rain'
  if ([66, 67].includes(code)) return 'Freezing rain'
  if ([71, 73, 75, 77].includes(code)) return 'Snow'
  if ([80, 81, 82].includes(code)) return 'Rain showers'
  if ([85, 86].includes(code)) return 'Snow showers'
  if ([95, 96, 99].includes(code)) return 'Thunderstorm'
  return 'Weather unavailable'
}

function getWeatherIcon(code) {
  if (code === 0) return '☀️'
  if ([1, 2, 3].includes(code)) return '⛅'
  if ([45, 48].includes(code)) return '🌫️'
  if ([51, 53, 55, 61, 63, 65, 80, 81, 82].includes(code)) {
    return '🌧️'
  }
  if ([95, 96, 99].includes(code)) return '⛈️'
  if ([71, 73, 75, 77, 85, 86].includes(code)) return '❄️'
  return '🌤️'
}

function getFarmingAdvisory(current, daily) {
  const advice = []

  if (current.precipitation > 0) {
    advice.push({
      title: 'Rainfall detected',
      message:
        'Rainfall is currently reported. Check field drainage and avoid unnecessary irrigation.',
      type: 'info',
    })
  }

  if (current.relative_humidity_2m >= 80) {
    advice.push({
      title: 'High humidity',
      message:
        'High humidity can favour some crop diseases. Monitor leaves and ensure good field ventilation.',
      type: 'warning',
    })
  }

  if (current.temperature_2m >= 35) {
    advice.push({
      title: 'High temperature',
      message:
        'High temperatures may stress crops. Monitor soil moisture and irrigate according to crop requirements.',
      type: 'warning',
    })
  }

  if (current.wind_speed_10m >= 25) {
    advice.push({
      title: 'Strong wind',
      message:
        'Avoid spraying during strong winds and check vulnerable plants and structures.',
      type: 'warning',
    })
  }

  const rainChance = Math.max(
    ...(daily.precipitation_probability_max || [0])
  )

  if (rainChance >= 70) {
    advice.push({
      title: 'Rain expected',
      message:
        'A high rain probability is forecast. Check drainage and consider postponing irrigation.',
      type: 'info',
    })
  }

  if (daily.uv_index_max?.[0] >= 8) {
    advice.push({
      title: 'High UV level',
      message:
        'Strong sunlight is forecast. Plan outdoor farm work during cooler hours where possible.',
      type: 'warning',
    })
  }

  if (advice.length === 0) {
    advice.push({
      title: 'Weather conditions look moderate',
      message:
        'Continue regular crop monitoring and follow the irrigation schedule appropriate for your crop.',
      type: 'success',
    })
  }

  return advice
}

function WeatherAdvisory() {
  const [city, setCity] = useState('')
  const [locations, setLocations] = useState([])
  const [weather, setWeather] = useState(null)
  const [selectedLocation, setSelectedLocation] = useState(null)

  const [loading, setLoading] = useState(false)
  const [searching, setSearching] = useState(false)
  const [error, setError] = useState('')

  const handleSearch = async (event) => {
    event.preventDefault()

    if (!city.trim()) {
      setError('Please enter a city or location.')
      return
    }

    setSearching(true)
    setError('')
    setLocations([])
    setWeather(null)
    setSelectedLocation(null)

    try {
      const results = await searchLocation(city)

      setLocations(results)
    } catch (err) {
      setError(err.message || 'Unable to search for location.')
    } finally {
      setSearching(false)
    }
  }

  const handleSelectLocation = async (location) => {
    setSelectedLocation(location)
    setLocations([])
    setWeather(null)
    setError('')
    setLoading(true)

    try {
      const data = await getWeatherForecast(
        location.latitude,
        location.longitude
      )

      setWeather(data)
    } catch (err) {
      setError(err.message || 'Unable to load weather information.')
    } finally {
      setLoading(false)
    }
  }

  const formatDay = (dateString) => {
    return new Date(`${dateString}T12:00:00`).toLocaleDateString(
      'en-IN',
      { weekday: 'short' }
    )
  }

  const formatDate = (dateString) => {
    return new Date(`${dateString}T12:00:00`).toLocaleDateString(
      'en-IN',
      { day: 'numeric', month: 'short' }
    )
  }

  const current = weather?.current
  const daily = weather?.daily

  const advisories =
    current && daily ? getFarmingAdvisory(current, daily) : []

  return (
    <div className="weather-page">
      <div className="weather-heading">
        <div>
          <h1>Weather-Based Crop Advisory</h1>
          <p>
            Monitor weather conditions and make better farming decisions.
          </p>
        </div>

        <span className="weather-heading-icon">🌦️</span>
      </div>

      <form className="weather-search" onSubmit={handleSearch}>
        <input
          type="text"
          value={city}
          onChange={(event) => setCity(event.target.value)}
          placeholder="Enter city name, e.g. Ahmedabad"
        />

        <button type="submit" disabled={searching}>
          {searching ? 'Searching...' : 'Search Location'}
        </button>
      </form>

      {error && <div className="weather-error">{error}</div>}

      {locations.length > 0 && (
        <div className="weather-location-results">
          <h3>Select your location</h3>

          {locations.map((location) => (
            <button
              key={`${location.id}-${location.latitude}`}
              type="button"
              onClick={() => handleSelectLocation(location)}
            >
              📍 {location.name}
              {location.admin1 ? `, ${location.admin1}` : ''}
              {location.country ? `, ${location.country}` : ''}
            </button>
          ))}
        </div>
      )}

      {loading && (
        <div className="weather-loading">
          Loading weather information...
        </div>
      )}

      {weather && current && daily && selectedLocation && (
        <>
          <section className="current-weather-card">
            <div className="current-weather-location">
              <div>
                <h2>
                  📍 {selectedLocation.name}
                  {selectedLocation.admin1
                    ? `, ${selectedLocation.admin1}`
                    : ''}
                </h2>

                <p>{getWeatherDescription(current.weather_code)}</p>
              </div>

              <span className="current-weather-icon">
                {getWeatherIcon(current.weather_code)}
              </span>
            </div>

            <div className="current-temperature">
              {Math.round(current.temperature_2m)}°C
            </div>

            <p className="feels-like">
              Feels like {Math.round(current.apparent_temperature)}°C
            </p>

            <div className="weather-metrics">
              <div>
                <span>💧 Humidity</span>
                <strong>{current.relative_humidity_2m}%</strong>
              </div>

              <div>
                <span>💨 Wind speed</span>
                <strong>{current.wind_speed_10m} km/h</strong>
              </div>

              <div>
                <span>🌧️ Precipitation</span>
                <strong>{current.precipitation} mm</strong>
              </div>
            </div>
          </section>

          <section className="forecast-section">
            <h2>7-Day Weather Forecast</h2>

            <div className="forecast-grid">
              {daily.time.map((date, index) => (
                <div className="forecast-card" key={date}>
                  <h3>{index === 0 ? 'Today' : formatDay(date)}</h3>

                  <p className="forecast-date">
                    {formatDate(date)}
                  </p>

                  <span className="forecast-icon">
                    {getWeatherIcon(daily.weather_code[index])}
                  </span>

                  <p className="forecast-description">
                    {getWeatherDescription(daily.weather_code[index])}
                  </p>

                  <strong>
                    {Math.round(daily.temperature_2m_max[index])}°
                    {' / '}
                    {Math.round(daily.temperature_2m_min[index])}°
                  </strong>

                  <p className="forecast-rain">
                    🌧️ {daily.precipitation_probability_max[index] ?? 0}%
                    rain chance
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section className="farming-advisory-section">
            <h2>🌱 Farming Advisory</h2>

            <p className="advisory-intro">
              General suggestions based on the current weather and forecast.
              Always consider your crop, soil and local agricultural guidance.
            </p>

            <div className="advisory-list">
              {advisories.map((advisory, index) => (
                <div
                  className={`advisory-card advisory-${advisory.type}`}
                  key={index}
                >
                  <h3>{advisory.title}</h3>
                  <p>{advisory.message}</p>
                </div>
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  )
}

export default WeatherAdvisory
