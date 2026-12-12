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
        if (who?.role || (who?.who && who.who !== 'Guest')) {
          if (who.role) localStorage.setItem('role', who.role)
          localStorage.setItem('loggedIn', 'true')
          setStatus('in')
        } else {
          ;['role', 'loggedIn', 'token', 'user'].forEach((k) => localStorage.removeItem(k))
          setStatus('out')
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
