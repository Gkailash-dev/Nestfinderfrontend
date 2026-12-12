import React, { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { apiFetch } from '../services/api'
import Navbar from '../components/Navbar'
import { isLoggedIn } from '../components/propertyUtils'
import Footer from '../components/Footer'
import PropertyCard from '../components/PropertyCard'
import PropertyDialog from '../components/PropertyDialog'
import { HouseIcon, ParkingIcon, ShopIcon } from '../components/Icons'

const heroArt = (
  <svg viewBox="0 0 400 340" preserveAspectRatio="xMidYMid slice">
    <rect width="400" height="340" fill="#FFD9C2" />
    <circle cx="318" cy="70" r="38" fill="#FFB38A" />
    <path d="M0 250 Q100 200 200 245 T400 230 V340 H0Z" fill="#F7A27C" />
    <path d="M0 285 Q120 245 230 280 T400 270 V340 H0Z" fill="#E98563" />
    <rect x="95" y="130" width="170" height="130" rx="6" fill="#FFF8F1" />
    <path d="M80 138 L180 62 L280 138Z" fill="#F2583A" />
    <rect x="165" y="190" width="40" height="70" rx="5" fill="#2B2118" />
    <rect x="113" y="158" width="36" height="36" rx="5" fill="#FFD9C2" />
    <rect x="215" y="158" width="36" height="36" rx="5" fill="#FFD9C2" />
    <rect x="300" y="190" width="10" height="70" fill="#7A4A2B" />
    <circle cx="305" cy="180" r="30" fill="#2E9E6B" />
    <circle cx="68" cy="228" r="22" fill="#2E9E6B" />
  </svg>
)

export default function Home() {
    const [animated, setAnimated] = useState({ houses: 0, parking: 0, shop: 0 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [featured, setFeatured] = useState([])
  const [selected, setSelected] = useState(null)
  const [q, setQ] = useState('')
  const timer = useRef(null)
  const navigate = useNavigate()
  const loggedIn = isLoggedIn()

  async function fetchWho() {
    try {
      const who = await apiFetch('/who')
      if (who?.role) {
        localStorage.setItem('role', who.role)
        localStorage.setItem('loggedIn', 'true')
      }
    } catch (err) {
      console.warn('who fetch failed', err)
    }
  }

  function animateCounts(h, p, s) {
    const steps = 60
    let n = 0
    clearInterval(timer.current)
    timer.current = setInterval(() => {
      n += 1
      const k = Math.min(n / steps, 1)
      setAnimated({ houses: Math.floor(h * k), parking: Math.floor(p * k), shop: Math.floor(s * k) })
      if (n >= steps) clearInterval(timer.current)
    }, 1500 / steps)
  }

  async function fetchCounts() {
    setLoading(true)
    setError(null)
    try {
      const data = await apiFetch('/counts')
      const c = { houses: data.houses || 0, parking: data.parking || 0, shop: data.shop || 0 }
      animateCounts(c.houses, c.parking, c.shop)
    } catch (err) {
      console.error('Failed to fetch /counts', err)
      setError(err.message || 'Failed to load counts')
    } finally {
      setLoading(false)
    }
  }

  async function fetchFeatured() {
    try {
      const data = await apiFetch('/all')
      const list = Array.isArray(data) ? data : data?.data || data?.properties || []
      setFeatured(list.slice(0, 3))
    } catch (err) {
      console.warn('featured fetch failed', err)
    }
  }

  useEffect(() => {
    fetchCounts()
    fetchWho()
    fetchFeatured()
    return () => clearInterval(timer.current)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function onSearch(e) {
    e.preventDefault()
    const term = q.trim()
    navigate(`/user/user_product${term ? `?q=${encodeURIComponent(term)}` : ''}`)
  }

  const stats = [
    { label: 'Houses', value: animated.houses, icon: <HouseIcon width={26} height={26} stroke="#F2583A" /> },
    { label: 'Parking spots', value: animated.parking, icon: <ParkingIcon width={26} height={26} stroke="#F2583A" /> },
    { label: 'Shops', value: animated.shop, icon: <ShopIcon width={26} height={26} stroke="#F2583A" /> },
  ]

  return (
    <>
      <Navbar />
      <main>
        <section className="hero">
          <div className="wrap">
            <div>
              <h1>Find a rental that feels like <em style={{ fontStyle: 'normal', color: 'var(--primary)' }}>home</em>.</h1>
              <p className="lead">Houses, parking spots and shops listed directly by owners. Search by area, compare rent and call the owner the same day.</p>
              <form className="searchbar" onSubmit={onSearch} role="search">
                <input aria-label="Search listings" placeholder="Try Anna Nagar, 2BHK, shop…" value={q} onChange={(e) => setQ(e.target.value)} />
                <button className="btn" type="submit">Search</button>
              </form>
              {loggedIn ? (
                <Link className="btn" to="/add-property" style={{ marginTop: 16 }}>+ Add property</Link>
              ) : (
                <p className="alert okk" role="note" style={{ marginTop: 16, maxWidth: 520 }}>
                  Want to add a property? <b>Please log in first.</b> <Link className="link" to="/login">Log in</Link>
                </p>
              )}
            </div>
            <div className="hero-art" aria-hidden="true">{heroArt}</div>
          </div>
        </section>

        <div className="wrap">
          {loading ? (
            <div className="spinner" role="status" aria-label="Loading" />
          ) : error ? (
            <div className="alert err">{error}</div>
          ) : (
            <div className="stats">
              {stats.map((s) => (
                <div className="card stat" key={s.label}>
                  <div className="ico">{s.icon}</div>
                  <div><b>{s.value}</b><span className="muted">{s.label} available</span></div>
                </div>
              ))}
            </div>
          )}

          {featured.length > 0 && (
            <>
              <div className="sec-head">
                <div><h2>Fresh listings</h2><p className="muted">Recently added by owners</p></div>
                <Link className="btn ghost" to="/user/user_product">See all listings</Link>
              </div>
              <div className="grid">
                {featured.map((p) => <PropertyCard key={p.id || p._id} property={p} onOpen={setSelected} />)}
              </div>
            </>
          )}

          <div className="steps">
            <div className="card step"><div className="n">1</div><h3>Search your area</h3><p className="muted">Type a locality or keyword and filter by house, parking or shop.</p></div>
            <div className="card step"><div className="n">2</div><h3>Check the details</h3><p className="muted">See rent, advance payment, description and photos before you call.</p></div>
            <div className="card step"><div className="n">3</div><h3>Contact the owner</h3><p className="muted">Phone or email the owner directly. No broker in between.</p></div>
          </div>

          <div className="cta">
            <div>
              <h2>{loggedIn ? 'Own a property to rent out?' : 'Want to add a property?'}</h2>
              <p>{loggedIn ? 'List it in two minutes with one photo and your rent.' : 'Please log in first. After you log in, the Add property button will appear.'}</p>
            </div>
            {loggedIn ? <Link className="btn" to="/add-property">Add property</Link> : <Link className="btn" to="/login">Log in</Link>}
          </div>
        </div>
      </main>
      <Footer />
      <PropertyDialog property={selected} onClose={() => setSelected(null)} />
    </>
  )
}
