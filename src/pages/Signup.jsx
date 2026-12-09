import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import axios from 'axios'
import AuthLayout, { GoogleButton } from '../components/AuthLayout'
import {
  AlertIcon, CheckCircleIcon, CheckIcon, EyeIcon, EyeOffIcon, GoogleIcon, LockIcon, MailIcon, UserIcon,
} from '../components/Icons'

export default function Signup(){
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)
  const [showPassword, setShowPassword] = useState(false)
  const navigate = useNavigate()

  function isValidEmail(e) {
    return /^\S+@\S+\.\S+$/.test(e)
  }

  async function handleSubmit(e){
    e.preventDefault()
    setError(null)
    setSuccess(null)

    const u = username.trim()
    const p = password.trim()
    const em = email.trim()

    // Validate email
    if (!isValidEmail(em)) {
      setError('Please enter a valid email address')
      return
    }

    // Validate password length
    if (p.length <= 4) {
      setError('Password must be more than 4 characters')
      return
    }

    setLoading(true)
    try {
      const body = new URLSearchParams({ username: u, password: p, email: em })
      const res = await axios.post('https://nestfinder-2.onrender.com/adduser', body, { withCredentials: true })
      const data = res.data
      setSuccess(data?.message || 'Signup successful! Redirecting...')

      const role = data?.role
      if (role) {
        localStorage.setItem('role', role)
        localStorage.setItem('loggedIn', 'true')
        // Redirect to user dashboard
        setTimeout(() => navigate('/user/user_product'), 800)
      } else {
        // If no role returned, still redirect to dashboard
        localStorage.setItem('loggedIn', 'true')
        setTimeout(() => navigate('/user/user_product'), 800)
      }
    } catch (err) {
      console.error('Signup error', err)
      const resp = err?.response
      const msg = resp?.data?.message || resp?.data || err.message || 'Signup failed'
      setError(`${msg}`)
    } finally {
      setLoading(false)
    }
  }

  const getPasswordStrength = (pwd) => {
    if (pwd.length === 0) return 0
    if (pwd.length < 6) return 1
    if (pwd.length < 10) return 2
    return 3
  }

  const passwordStrength = getPasswordStrength(password)
  const strengthLabel = ['', 'Weak', 'Medium', 'Strong'][passwordStrength]

  return (
    <AuthLayout>
      <h1>Create your account</h1>
      <p className="sub">Join us and start finding your perfect space.</p>

      <form className="auth-form" onSubmit={handleSubmit}>
        <div className="field">
          <label className="label" htmlFor="signup-username">Username</label>
          <div className="input-group">
            <span className="input-icon"><UserIcon /></span>
            <input
              id="signup-username"
              type="text"
              name="username"
              className="input"
              placeholder="Choose a username"
              autoComplete="username"
              value={username}
              onChange={e => setUsername(e.target.value)}
              required
            />
          </div>
        </div>

        <div className="field">
          <label className="label" htmlFor="signup-email">Email</label>
          <div className="input-group">
            <span className="input-icon"><MailIcon /></span>
            <input
              id="signup-email"
              type="email"
              name="email"
              className="input"
              placeholder="Enter your email"
              autoComplete="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
            />
          </div>
        </div>

        <div className="field">
          <label className="label" htmlFor="signup-password">Password</label>
          <div className="input-group has-action">
            <span className="input-icon"><LockIcon /></span>
            <input
              id="signup-password"
              type={showPassword ? 'text' : 'password'}
              name="password"
              className="input"
              placeholder="Create a password"
              autoComplete="new-password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
              aria-describedby="password-rule"
            />
            <button
              type="button"
              className="input-action"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOffIcon /> : <EyeIcon />}
            </button>
          </div>
          {password && (
            <>
              <div className="strength" data-level={passwordStrength} aria-hidden="true">
                <span /><span /><span />
              </div>
              <span className="hint">Strength: {strengthLabel}</span>
            </>
          )}
          <span id="password-rule" className={`rule${password.length > 4 ? ' ok' : ''}`}>
            {password.length > 4 ? <CheckIcon /> : <span aria-hidden="true">•</span>} Password must be more than 4 characters
          </span>
        </div>

        {error && (
          <div className="alert alert-error" role="alert">
            <AlertIcon /><span className="alert-body">{error}</span>
          </div>
        )}

        {success && (
          <div className="alert alert-success" role="status">
            <CheckCircleIcon /><span className="alert-body">{success}</span>
          </div>
        )}

        <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={loading}>
          {loading ? (<><span className="spinner" aria-hidden="true" /> Creating account...</>) : 'Sign Up'}
        </button>

        <p className="terms">
          By signing up, you agree to our{' '}
          <a href="/terms">Terms of Service</a> and{' '}
          <a href="/privacy">Privacy Policy</a>
        </p>

        <div className="divider">OR</div>

        <GoogleButton onClick={() => { window.location.href = 'https://nestfinder-2.onrender.com/oauth2/authorization/google' }}>
          <GoogleIcon /> Continue with Google
        </GoogleButton>
      </form>

      <p className="auth-switch">
        Already have an account?
        <Link to="/login">Sign In</Link>
      </p>
    </AuthLayout>
  )
}
