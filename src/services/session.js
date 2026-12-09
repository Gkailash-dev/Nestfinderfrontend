import { useEffect, useState } from 'react';

// Login state the app keeps in localStorage.
// Login.jsx sets `role` and `loggedIn`; ProtectedRoute and the pages read them.

const EVENT = 'nestfinder:session';

export function isLoggedIn() {
  return localStorage.getItem('loggedIn') === 'true' || !!localStorage.getItem('role');
}

export function getRole() {
  return localStorage.getItem('role');
}

// Clears everything the app stores for a signed-in user.
export function clearSession() {
  localStorage.removeItem('role');
  localStorage.removeItem('loggedIn');
  // Older keys some pages still remove; harmless if absent.
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  window.dispatchEvent(new Event(EVENT));
}

// Tell components on the page that the stored login changed.
export function notifySessionChange() {
  window.dispatchEvent(new Event(EVENT));
}

// Re-renders when the stored login changes (this tab or another tab).
export function useSession() {
  const read = () => ({ loggedIn: isLoggedIn(), role: getRole() });
  const [session, setSession] = useState(read);
  useEffect(() => {
    const update = () => setSession(read());
    window.addEventListener(EVENT, update);
    window.addEventListener('storage', update);
    return () => {
      window.removeEventListener(EVENT, update);
      window.removeEventListener('storage', update);
    };
  }, []);
  return session;
}

export const isAdminRole = role => role === 'ADMIN' || role === 'ROLE_ADMIN';
