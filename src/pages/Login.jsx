import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import axios from 'axios'
import AuthLayout from '../components/AuthLayout'
import { API_BASE } from '../services/api'
import { GoogleIcon } from '../components/Icons'

const art = (
  <svg viewBox="0 0 300 200" aria-hidden="true">
    <rect x="40" y="70" width="220" height="120" rx="10" fill="#FFF8F1" />
    <path d="M25 78 L150 12 L275 78Z" fill="#2B2118" />
    <rect x="128" y="125" width="44" height="65" rx="6" fill="#F2583A" />
    <rect x="62" y="95" width="42" height="36" rx="6" fill="#FFD9C2" />
    <rect x="196" y="95" width="42" height="36" rx="6" fill="#FFD9C2" />
  </svg>
)

export default function Login() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [showPassword, setShowPassword] = useState(false)
  const navigate = useNavigate()

  async function handleSubmit(e) {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      const body = new URLSearchParams({ username: username.trim(), password: password.trim() })
      const res = await axios.post(`${API_BASE}/login`, body, { withCredentials: true })
      const data = res.data
      const role = data?.role
      const message = data?.message || 'Login successful'
      if (role) {
        localStorage.setItem('role', role)
        localStorage.setItem('loggedIn', 'true')
        if (role === 'ADMIN' || role === 'ROLE_ADMIN') {
          window.location.href = 'https://nestfinderfrontend.vercel.app/admin/dashboard'
          return
        } else {
          window.location.href = `https://nestfinderfrontend.vercel.app/user/user_product?message=${encodeURIComponent(message)}`
          return
        }
      }
      navigate('/')
    } catch (err) {
      console.error('Login error', err)
      const resp = err?.response
      const msg = resp?.data?.message || resp?.data || err.message || 'Login failed'
      setError(`${msg}`)
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout title="Welcome back." text="Log in to save favourites and manage the properties you have listed." note="Your session stays active for this browser only." art={art}>
      <form className="box" onSubmit={handleSubmit}>
        <h2>Log in</h2>
        <p className="muted" style={{ margin: '6px 0 22px' }}>New here? <Link className="link" to="/signup">Create an account</Link></p>
        {error && <div className="alert err" role="alert">{error}</div>}
        <div className="field">
          <label htmlFor="lu">Username</label>
          <input className="input" id="lu" autoComplete="username" required value={username} onChange={(e) => setUsername(e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="lp">Password</label>
          <div className="pw">
            <input className="input" id="lp" type={showPassword ? 'text' : 'password'} autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
            <button type="button" onClick={() => setShowPassword((s) => !s)}>{showPassword ? 'Hide' : 'Show'}</button>
          </div>
        </div>
        <button className="btn block" type="submit" disabled={loading}>{loading ? 'Logging in…' : 'Log in'}</button>
        <div className="divider">or</div>
        <button className="btn ghost block" type="button" onClick={() => { window.location.href = 'https://nestfinder-2.onrender.com/oauth2/authorization/google' }}>
          <GoogleIcon />Continue with Google
        </button>
      </form>
    </AuthLayout>
  )
}
