import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { apiFetch } from '../services/api'
import { notifySessionChange, useSession } from '../services/session'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import {
  ArrowRightIcon, BuildingIcon, ChatIcon, HomeIcon, ParkingIcon, PlusIcon,
  SearchIcon, ShieldIcon, ShopIcon, AlertIcon,
} from '../components/Icons'

export default function Home(){
  const [counts, setCounts] = useState({ houses: 0, parking: 0, shop: 0 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const { loggedIn } = useSession()

  async function fetchWho(){
    try {
      const who = await apiFetch('/who')
      if (who?.role) {
        localStorage.setItem('role', who.role)
        localStorage.setItem('loggedIn', 'true')
        notifySessionChange()
      }
    } catch (err) {
      console.warn('who fetch failed', err)
    }
  }

  async function fetchCounts() {
    setLoading(true)
    setError(null)
    try {
      const data = await apiFetch('/counts')
      setCounts({
        houses: data.houses || 0,
        parking: data.parking || 0,
        shop: data.shop || 0
      })
    } catch (err) {
      console.error('Failed to fetch /counts', err)
      setError(err.message || 'Failed to load counts')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchCounts()
    fetchWho()
  }, [])

  // Signed-out visitors are sent to sign in first, as before.
  const browseTo = loggedIn ? '/user/user_product' : '/login'

  const categories = [
    { name: 'Houses', count: `${counts.houses} available`, Icon: HomeIcon },
    { name: 'Parking', count: `${counts.parking} spots`, Icon: ParkingIcon },
    { name: 'Shops', count: `${counts.shop} listings`, Icon: ShopIcon },
    { name: 'Apartments', count: 'Coming soon', Icon: BuildingIcon, disabled: true },
  ]

  return (
    <>
      <Navbar />
      <main className="page">
        {/* Hero */}
        <section className="hero">
          <div className="container hero-inner">
            <div>
              <span className="hero-eyebrow"><ShieldIcon width={16} height={16} /> Rentals listed by owners</span>
              <h1>Find your perfect <span>nest</span>.</h1>
              <p className="hero-lead">
                Discover houses, parking and shops in one place, and contact owners directly.
              </p>
              <div className="hero-cta">
                {loggedIn ? (
                  <>
                    <Link to="/user/user_product" className="btn btn-primary btn-lg"><SearchIcon /> Browse properties</Link>
                    <Link to="/add-property" className="btn btn-outline btn-lg"><PlusIcon /> List a property</Link>
                  </>
                ) : (
                  <>
                    <Link to="/signup" className="btn btn-primary btn-lg">Get started free</Link>
                    <Link to="/login" className="btn btn-outline btn-lg">Sign in</Link>
                  </>
                )}
              </div>
            </div>

            <div className="hero-panel" aria-live="polite">
              <h2>Available right now</h2>
              <p>Live counts from NestFinder listings</p>
              {loading ? (
                <div className="state"><span className="spinner spinner-lg" aria-label="Loading counts" /></div>
              ) : error ? (
                <div className="alert alert-error"><AlertIcon /><span className="alert-body">{error}</span></div>
              ) : (
                <div className="stats">
                  <div className="stat">
                    <HomeIcon />
                    <div className="stat-value">{counts.houses}</div>
                    <div className="stat-label">Houses</div>
                  </div>
                  <div className="stat">
                    <ParkingIcon />
                    <div className="stat-value">{counts.parking}</div>
                    <div className="stat-label">Parking</div>
                  </div>
                  <div className="stat">
                    <ShopIcon />
                    <div className="stat-value">{counts.shop}</div>
                    <div className="stat-label">Shops</div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Categories */}
        <section className="section">
          <div className="container">
            <div className="section-head">
              <div>
                <h2 className="section-title">Browse categories</h2>
                <p className="section-sub">Pick the kind of space you need.</p>
              </div>
              <Link to={browseTo} className="btn btn-ghost btn-sm">See all <ArrowRightIcon /></Link>
            </div>

            <div className="category-grid">
              {categories.map(c => (
                <Link
                  key={c.name}
                  to={browseTo}
                  className={`card category-card${c.disabled ? ' is-disabled' : ''}`}
                  aria-disabled={c.disabled || undefined}
                  tabIndex={c.disabled ? -1 : undefined}
                >
                  <span className="category-icon"><c.Icon /></span>
                  <div>
                    <div className="category-name">{c.name}</div>
                    <div className="category-count">{c.count}</div>
                  </div>
                  {!c.disabled && <span className="arrow"><ArrowRightIcon /></span>}
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="section features">
          <div className="container">
            <div className="section-head">
              <div>
                <h2 className="section-title">Why choose NestFinder?</h2>
                <p className="section-sub">A simple, direct way to rent.</p>
              </div>
            </div>
            <div className="feature-grid">
              <div className="feature">
                <span className="feature-icon"><SearchIcon /></span>
                <div>
                  <h3>Smart search</h3>
                  <p>Find properties that match your needs by location, type or owner.</p>
                </div>
              </div>
              <div className="feature">
                <span className="feature-icon"><ShieldIcon /></span>
                <div>
                  <h3>Verified listings</h3>
                  <p>All properties are verified.</p>
                </div>
              </div>
              <div className="feature">
                <span className="feature-icon"><ChatIcon /></span>
                <div>
                  <h3>Direct contact</h3>
                  <p>Message or call owners instantly — no middlemen.</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CTA */}
        {!loggedIn && (
          <section className="section">
            <div className="container">
              <div className="cta-band">
                <div>
                  <h2>Ready to get started?</h2>
                  <p>Join thousands who found their perfect space.</p>
                </div>
                <Link to="/signup" className="btn btn-light btn-lg">Sign Up Free</Link>
              </div>
            </div>
          </section>
        )}
      </main>
      <Footer />
    </>
  )
}
