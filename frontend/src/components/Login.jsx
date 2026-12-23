
import { useState } from 'react'
import { loginUser } from '../services/authService'

function Login({ onLoginSuccess, onSwitchToRegister }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()

    setError('')

    if (!email.trim() || !password.trim()) {
      setError('Please enter your email and password.')
      return
    }

    try {
      setLoading(true)

      const userData = await loginUser(email, password)

      // Get roles returned by the backend
      const roles = Array.isArray(userData.roles)
        ? userData.roles
        : []

        
      // Allow all supported account roles
const allowedRoles = [
  'Farmer',
  'Buyer',
  'AgriculturalExpert',
  'Admin'
]

// Select the user's role based on priority
const userRole = [
  'Admin',
  'Farmer',
  'Buyer',
  'AgriculturalExpert'
].find(role =>
  roles.includes(role) && allowedRoles.includes(role)
)

if (!userRole) {
  localStorage.removeItem('accessToken')
  localStorage.removeItem('userRole')

  setError(
    'Access denied. Your account does not have an allowed role.'
  )
  return
}

      // Pass user details and role to App.jsx
      onLoginSuccess({
        ...userData,
        role: userRole
      })

    } catch (error) {
      setError(
        error.response?.status === 401
          ? 'Invalid email or password.'
          : 'Unable to log in. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-page">
      <div className="login-card">

        <h1>🌱 AgroConnect</h1>

        <p className="login-subtitle">
  Farmer, Buyer, Agricultural Expert & Admin Login
</p>

        <form onSubmit={handleSubmit}>

          <div className="form-group">
            <label htmlFor="email">Email Address</label>

            <input
              id="email"
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>

            <input
              id="password"
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
          </div>

          {error && (
            <p className="login-error">
              {error}
            </p>
          )}

          <button type="submit" disabled={loading}>
            {loading ? 'Logging in...' : 'Login'}
          </button>

        </form>

        <p className="login-footer">
          Connecting Farmers, Buyers and Experts
        </p>
        <p className="auth-switch">
  New to AgroConnect?{' '}
  <button
    type="button"
    className="auth-switch-button"
    onClick={onSwitchToRegister}
  >
    Create Account
  </button>
</p>

      </div>
    </div>
  )
}

export default Login
