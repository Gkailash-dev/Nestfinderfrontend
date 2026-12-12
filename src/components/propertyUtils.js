export function getImageUrl(property) {
  const img = property.imageUrl || property.imageUrls || property.image
  if (!img || typeof img !== 'string') return null
  if (img.startsWith('http')) return img
  return `https://nestfinder-2.onrender.com/${img.replace(/^\/+/, '')}`
}

export function formatRent(rent) {
  if (rent === undefined || rent === null || rent === '') return '—'
  return `₹${Number(rent).toLocaleString('en-IN')}`
}

const TITLES = { house: 'Family house', shop: 'Retail shop', parking: 'Parking space' }
export function titleFor(p) {
  return TITLES[String(p.propertyType || '').toLowerCase()] || 'Property'
}

export function isLoggedIn() {
  return localStorage.getItem('loggedIn') === 'true' || !!localStorage.getItem('role')
}

export function isAdmin() {
  const role = localStorage.getItem('role')
  return role === 'ADMIN' || role === 'ROLE_ADMIN'
}

export function typeLabel(t) {
  const v = String(t || 'property')
  return v.charAt(0).toUpperCase() + v.slice(1).toLowerCase()
}
