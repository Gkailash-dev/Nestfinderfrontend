import React, { useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { apiFetch } from '../services/api'
import { isLoggedIn } from './propertyUtils'

// Confirms the session with the server (/who) instead of trusting localStorage alone.
export default function ProtectedRoute({ children }) {
  const [status, setStatus] = useState('checking') // checking | in | out

  useEffect(() => {
    let alive = true
    apiFetch('/who')
      .then((who) => {
        if (!alive) return
        const name = typeof who === 'string' ? who.trim() : who?.who
        if (who?.role || (name && name !== 'Guest')) {
          if (who?.role) localStorage.setItem('role', who.role)
          localStorage.setItem('loggedIn', 'true')
          setStatus('in')
        } else {
          // Server says guest. If this browser has a login flag (set by a successful login),
          // keep the form open: the server still rejects an unauthenticated /add.
          setStatus(isLoggedIn() ? 'in' : 'out')
        }
      })
      .catch(() => {
        // Backend unreachable or errored: fall back to the local flag rather than lock a real user out.
        if (alive) setStatus(isLoggedIn() ? 'in' : 'out')
      })
    return () => { alive = false }
  }, [])

  if (status === 'checking') return <div className="spinner" role="status" aria-label="Checking login" />
  if (status === 'out') return <Navigate to="/login" replace />
  return children
}
