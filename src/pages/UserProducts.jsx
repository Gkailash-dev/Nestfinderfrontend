import React, { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { apiFetch } from '../services/api'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import PropertyCard from '../components/PropertyCard'
import PropertyDialog from '../components/PropertyDialog'
import { isLoggedIn, rememberNext, takeNext } from '../components/propertyUtils'

const TYPES = [
  { value: 'ALL', label: 'All' },
  { value: 'house', label: 'Houses' },
  { value: 'parking', label: 'Parking' },
  { value: 'shop', label: 'Shops' },
]

export default function UserProducts() {
  const location = useLocation()
  const navigate = useNavigate()
  const loggedIn = isLoggedIn()
  const params = new URLSearchParams(location.search)
  const message = params.get('message')

  const [properties, setProperties] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [searchTerm, setSearchTerm] = useState(params.get('q') || '')
  const [selectedType, setSelectedType] = useState('ALL')
  const [sortBy, setSortBy] = useState('default')
  const [favorites, setFavorites] = useState(() => {
    try { return JSON.parse(localStorage.getItem('favorites') || '[]') } catch { return [] }
  })
  const [selected, setSelected] = useState(null)
  const [reloadKey, setReloadKey] = useState(0)
  const searchRef = useRef(null)

  useEffect(() => {
    localStorage.setItem('favorites', JSON.stringify(favorites))
  }, [favorites])

  // A guest who asked to add a property is sent on to the form once logged in.
  useEffect(() => {
    if (!isLoggedIn()) return
    const next = takeNext()
    if (next) navigate(next, { replace: true })
  }, [navigate])

  useEffect(() => {
    let cancelled = false
    apiFetch('/all')
      .then((data) => {
        if (cancelled) return
        let list = []
        if (Array.isArray(data)) list = data
        else if (data?.data) list = data.data
        else if (data?.properties) list = data.properties
        else if (data) list = [data]
        setProperties(list)
        setError(null)
      })
      .catch((err) => {
        if (cancelled) return
        console.error(err)
        setError(err.message || 'Failed to load properties')
      })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [reloadKey])

  function retry() {
    setLoading(true)
    setError(null)
    setReloadKey((k) => k + 1)
  }

  const filtered = useMemo(() => {
    let result = [...properties]
    const term = searchTerm.trim().toLowerCase()
    if (term) {
      result = result.filter((p) =>
        p.location?.toLowerCase().includes(term) ||
        p.propertyType?.toLowerCase().includes(term) ||
        p.description?.toLowerCase().includes(term) ||
        p.ownerName?.toLowerCase().includes(term))
    }
    if (selectedType !== 'ALL') {
      result = result.filter((p) => String(p.propertyType || '').toLowerCase() === selectedType)
    }
    if (sortBy === 'priceLowHigh') result.sort((a, b) => (a.rent || 0) - (b.rent || 0))
    else if (sortBy === 'priceHighLow') result.sort((a, b) => (b.rent || 0) - (a.rent || 0))
    return result
  }, [properties, searchTerm, selectedType, sortBy])

  const idOf = (p) => p.id || p._id

  function toggleFavorite(p) {
    const id = idOf(p)
    setFavorites((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
  }

  function resetFilters() {
    setSearchTerm('')
    setSelectedType('ALL')
    setSortBy('default')
    searchRef.current?.focus()
  }

  return (
    <>
      <Navbar />
      <main className="wrap">
        <div className="page-head" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'end', gap: 16, flexWrap: 'wrap' }}>
          <div>
            <h1 className="page-title">Browse rentals</h1>
            {!loading && !error && <p className="muted" aria-live="polite">{filtered.length} {filtered.length === 1 ? 'property' : 'properties'} found</p>}
          </div>
          {loggedIn ? (
            <Link className="btn" to="/add-property">+ Add property</Link>
          ) : (
            <Link className="btn ghost" to="/login" onClick={() => rememberNext('/add-property')}>Log in to add a property</Link>
          )}
        </div>
        {message && <div className="alert okk" role="status">{message}</div>}

        <div className="toolbar">
          <input ref={searchRef} className="input" type="search" placeholder="Search location, owner, description" aria-label="Search listings" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
          <div className="chips" role="group" aria-label="Property type">
            {TYPES.map((t) => (
              <button key={t.value} className={`chip${selectedType === t.value ? ' on' : ''}`} aria-pressed={selectedType === t.value} onClick={() => setSelectedType(t.value)}>{t.label}</button>
            ))}
          </div>
          <select className="input" aria-label="Sort" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
            <option value="default">Sort: Default</option>
            <option value="priceLowHigh">Rent: Low to High</option>
            <option value="priceHighLow">Rent: High to Low</option>
          </select>
          <button className="btn ghost sm" onClick={resetFilters}>Reset</button>
        </div>

        {loading ? (
          <div className="spinner" role="status" aria-label="Loading" />
        ) : error ? (
          <div className="alert err">{error} <button className="btn sm" onClick={retry} style={{ marginLeft: 8 }}>Retry</button></div>
        ) : filtered.length === 0 ? (
          <div className="empty card">No listings match that search. Try a different area or clear the filter.</div>
        ) : (
          <div className="grid">
            {filtered.map((p) => (
              <PropertyCard key={idOf(p) || `${p.location}-${p.rent}`} property={p} favorite={favorites.includes(idOf(p))} onToggleFavorite={toggleFavorite} onOpen={setSelected} />
            ))}
          </div>
        )}
        <div style={{ height: 56 }} />
      </main>
      <Footer />
      <PropertyDialog property={selected} onClose={() => setSelected(null)} />
    </>
  )
}
