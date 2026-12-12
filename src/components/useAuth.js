import { useEffect, useState } from 'react'
import { apiFetch } from '../services/api'
import { isAdmin, isLoggedIn } from './propertyUtils'

let whoOnce = null

// Asks the server who is logged in (once per page load) and returns a result the UI can trust.
function checkWho() {
  if (!whoOnce) {
    whoOnce = apiFetch('/who')
      .then((who) => {
        const name = typeof who === 'string' ? who.trim() : who?.who
        if (who?.role || (name && name !== 'Guest')) {
          if (who?.role) localStorage.setItem('role', who.role)
          localStorage.setItem('loggedIn', 'true')
          return true
        }
        return false
      })
      .catch(() => false)
  }
  return whoOnce
}

// Login state for the UI. Starts from the saved flag, then upgrades to "logged in"
// if the server confirms a session (e.g. after Google sign-in, or login on another domain).
export default function useAuth() {
  const [, force] = useState(0)
  const [verified, setVerified] = useState(false)

  useEffect(() => {
    let alive = true
    checkWho().then((ok) => {
      if (alive && ok) { setVerified(true); force((n) => n + 1) }
    })
    return () => { alive = false }
  }, [])

  return { loggedIn: verified || isLoggedIn(), admin: isAdmin(), verified }
}
