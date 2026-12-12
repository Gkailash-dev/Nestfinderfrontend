import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import axios from 'axios'
import AuthLayout from '../components/AuthLayout'
import { API_BASE } from '../services/api'
import { GoogleIcon } from '../components/Icons'

const art = (
  <svg viewBox="0 0 300 200" aria-hidden="true">
    <circle cx="150" cy="100" r="80" fill="#FFD9C2" />
    <path d="M95 110 L150 62 L205 110V150H95Z" fill="#FFF8F1" />
    <rect x="138" y="118" width="24" height="32" rx="4" fill="#F2583A" />
    <path d="M85 112 L150 55 L215 112" fill="none" stroke="#2B2118" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

export default function Signup() {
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

  async function handleSubmit(e) {
    e.preventDefault()
    setError(null)
    setSuccess(null)

    const u = username.trim()
    const p = password.trim()
    const em = email.trim()

    if (!isValidEmail(em)) {
      setError('Please enter a valid email address')
      return
    }
    if (p.length <= 4) {
      setError('Password must be more than 4 characters')
      return
    }

    setLoading(true)
    try {
      const body = new URLSearchParams({ username: u, password: p, email: em })
      const res = await axios.post(`${API_BASE}/adduser`, body, { withCredentials: true })
      const data = res.data
      setSuccess(data?.message || 'Signup successful! Redirecting...')

      const role = data?.role
      if (role) {
        localStorage.setItem('role', role)
        localStorage.setItem('loggedIn', 'true')
        setTimeout(() => navigate('/user/user_product'), 800)
      } else {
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

  return (
    <AuthLayout title="Your next place starts here." text="Create a free account to list properties and keep a shortlist of homes you like." note="Free for tenants and owners." art={art}>
      <form className="box" onSubmit={handleSubmit} noValidate>
        <h2>Create account</h2>
        <p className="muted" style={{ margin: '6px 0 22px' }}>Already registered? <Link className="link" to="/login">Log in</Link></p>
        {error && <div className="alert err" role="alert">{error}</div>}
        {success && <div className="alert okk" role="status">{success}</div>}
        <div className="field">
          <label htmlFor="su">Username</label>
          <input className="input" id="su" autoComplete="username" required value={username} onChange={(e) => setUsername(e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="se">Email</label>
          <input className="input" id="se" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="sp">Password</label>
          <div className="pw">
            <input className="input" id="sp" type={showPassword ? 'text' : 'password'} autoComplete="new-password" placeholder="More than 4 characters" required value={password} onChange={(e) => setPassword(e.target.value)} />
            <button type="button" onClick={() => setShowPassword((s) => !s)}>{showPassword ? 'Hide' : 'Show'}</button>
          </div>
        </div>
        <button className="btn block" type="submit" disabled={loading}>{loading ? 'Creating account…' : 'Create account'}</button>
        <div className="divider">or</div>
        <button className="btn ghost block" type="button" onClick={() => { window.location.href = 'https://nestfinder-2.onrender.com/oauth2/authorization/google' }}>
          <GoogleIcon />Sign up with Google
        </button>
      </form>
    </AuthLayout>
  )
}
