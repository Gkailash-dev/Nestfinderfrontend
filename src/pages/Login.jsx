import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import axios from 'axios'
import AuthLayout, { GoogleButton } from '../components/AuthLayout'
import { AlertIcon, EyeIcon, EyeOffIcon, GoogleIcon, LockIcon, UserIcon } from '../components/Icons'

export default function Login(){
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [showPassword, setShowPassword] = useState(false)
  const navigate = useNavigate()

  async function handleSubmit(e){
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      const body = new URLSearchParams({ username: username.trim(), password: password.trim() })
      const res = await axios.post('https://nestfinder-2.onrender.com/login', body, { withCredentials: true })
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
    <AuthLayout>
      <h1>Welcome back</h1>
      <p className="sub">Sign in to continue to your account.</p>

      <form className="auth-form" onSubmit={handleSubmit}>
        <div className="field">
          <label className="label" htmlFor="login-username">Username</label>
          <div className="input-group">
            <span className="input-icon"><UserIcon /></span>
            <input
              id="login-username"
              type="text"
              name="username"
              className="input"
              placeholder="Enter your username"
              autoComplete="username"
              value={username}
              onChange={e => setUsername(e.target.value)}
              required
            />
          </div>
        </div>

        <div className="field">
          <label className="label" htmlFor="login-password">Password</label>
          <div className="input-group has-action">
            <span className="input-icon"><LockIcon /></span>
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              name="password"
              className="input"
              placeholder="Enter your password"
              autoComplete="current-password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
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
        </div>
        <div className="auth-row">
          <a href="/forgot-password">Forgot password?</a>
        </div>

        {error && (
          <div className="alert alert-error" role="alert">
            <AlertIcon /><span className="alert-body">{error}</span>
          </div>
        )}

        <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={loading}>
          {loading ? (<><span className="spinner" aria-hidden="true" /> Signing in...</>) : 'Sign In'}
        </button>

        <div className="divider">OR</div>

        <GoogleButton onClick={() => { window.location.href = 'https://nestfinder-2.onrender.com/oauth2/authorization/google' }}>
          <GoogleIcon /> Continue with Google
        </GoogleButton>
      </form>

      <p className="auth-switch">
        Don't have an account?
        <Link to="/signup">Sign Up</Link>
      </p>
    </AuthLayout>
  )
}
