import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { apiFetch } from '../services/api'
import Navbar from '../components/Navbar'
import { formatRent, typeLabel } from '../components/propertyUtils'

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('dashboard')
  const [counts, setCounts] = useState({ houses: 0, parking: 0, shop: 0 })
  const [users, setUsers] = useState([])
  const [properties, setProperties] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [deleteModal, setDeleteModal] = useState({ show: false, type: null, id: null })
  const [searchTerm, setSearchTerm] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    setSearchTerm('')
    if (activeTab === 'dashboard') fetchCounts()
    else if (activeTab === 'users') fetchUsers()
    else if (activeTab === 'properties') fetchProperties()
  }, [activeTab])

  const fetchCounts = async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await apiFetch('/counts')
      setCounts({ houses: data.houses || 0, parking: data.parking || 0, shop: data.shop || 0 })
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const fetchUsers = async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await apiFetch('/admin/getuser')
      setUsers(Array.isArray(data) ? data : [])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const fetchProperties = async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await apiFetch('/all')
      let list = []
      if (Array.isArray(data)) list = data
      else if (data?.data) list = data.data
      else if (data?.properties) list = data.properties
      else if (data) list = [data]
      setProperties(list)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async () => {
    const { type, id } = deleteModal
    if (!id) return
    setLoading(true)
    setError(null)
    try {
      if (type === 'user') {
        await apiFetch(`/admin/delete/${id}`, { method: 'DELETE' })
        setUsers(users.filter((u) => u.id !== id && u._id !== id))
      } else if (type === 'property') {
        await apiFetch(`/admin/deletepro/${id}`, { method: 'DELETE' })
        setProperties(properties.filter((p) => p.id !== id && p._id !== id))
      }
      setDeleteModal({ show: false, type: null, id: null })
    } catch (err) {
      setError(err.message)
      setDeleteModal({ show: false, type: null, id: null })
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = () => {
    ;['token', 'user', 'role', 'loggedIn'].forEach((k) => localStorage.removeItem(k))
    navigate('/login')
  }

  const term = searchTerm.toLowerCase()
  const has = (v) => (v?.toLowerCase?.() || '').includes(term)
  const filteredUsers = users.filter((u) => has(u.name) || has(u.username) || has(u.email) || has(u.phoneNumber))
  const filteredProperties = properties.filter((p) => has(p.location) || has(p.propertyType) || has(p.ownerName))

  const maxCount = Math.max(counts.houses, counts.parking, counts.shop, 1)
  const bars = [['Houses', counts.houses], ['Parking', counts.parking], ['Shops', counts.shop]]

  const tabs = [['dashboard', 'Overview'], ['users', 'Users'], ['properties', 'Properties']]
  const idOf = (x) => x.id || x._id

  return (
    <>
      <Navbar />
      <div className="wrap admin">
        <div className="side-nav" role="tablist" aria-label="Admin sections">
          {tabs.map(([k, label]) => (
            <button key={k} role="tab" aria-selected={activeTab === k} className={activeTab === k ? 'on' : ''} onClick={() => setActiveTab(k)}>{label}</button>
          ))}
          <button onClick={handleLogout}>Log out</button>
        </div>

        <main>
          {error && <div className="alert err" role="alert">{error}</div>}
          {loading && <div className="spinner" role="status" aria-label="Loading" />}

          {activeTab === 'dashboard' && !loading && (
            <>
              <h1 style={{ fontSize: '1.9rem', marginBottom: 18 }}>Overview</h1>
              <div className="kpis">
                <div className="card kpi"><small>Houses</small><b>{counts.houses}</b></div>
                <div className="card kpi"><small>Parking</small><b>{counts.parking}</b></div>
                <div className="card kpi"><small>Shops</small><b>{counts.shop}</b></div>
              </div>
              <div className="card" style={{ padding: '22px 22px 44px' }}>
                <h3>Listings by type</h3>
                <p className="muted" style={{ fontSize: '.88rem', marginBottom: 12 }}>Current totals</p>
                <div className="bars">
                  {bars.map(([label, n]) => (
                    <div key={label} className={n === Math.max(...bars.map((b) => b[1])) && n > 0 ? 'hi' : ''} style={{ height: `${Math.max((n / maxCount) * 100, 4)}%` }} title={`${label}: ${n}`}>
                      <span>{label} ({n})</span>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {activeTab === 'users' && !loading && (
            <>
              <h1 style={{ fontSize: '1.9rem', marginBottom: 18 }}>Users</h1>
              <input className="input" style={{ maxWidth: 360, marginBottom: 16 }} placeholder="Search users" aria-label="Search users" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
              <div className="card tablebox">
                <table>
                  <thead><tr><th>Name</th><th>Email</th><th>Role</th><th /></tr></thead>
                  <tbody>
                    {filteredUsers.map((u) => (
                      <tr key={idOf(u)}>
                        <td><b>{u.username || u.name}</b></td>
                        <td>{u.email}</td>
                        <td><span className={`pill${String(u.role || '').includes('ADMIN') ? '' : ' ok'}`}>{u.role || 'USER'}</span></td>
                        <td style={{ textAlign: 'right' }}><button className="btn danger sm" onClick={() => setDeleteModal({ show: true, type: 'user', id: idOf(u) })}>Delete</button></td>
                      </tr>
                    ))}
                    {filteredUsers.length === 0 && <tr><td colSpan="4" className="muted">No users found.</td></tr>}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {activeTab === 'properties' && !loading && (
            <>
              <h1 style={{ fontSize: '1.9rem', marginBottom: 18 }}>Properties</h1>
              <input className="input" style={{ maxWidth: 360, marginBottom: 16 }} placeholder="Search properties" aria-label="Search properties" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
              <div className="card tablebox">
                <table>
                  <thead><tr><th>Location</th><th>Type</th><th>Owner</th><th>Rent</th><th /></tr></thead>
                  <tbody>
                    {filteredProperties.map((p) => (
                      <tr key={idOf(p)}>
                        <td><b>{p.location}</b></td>
                        <td><span className="pill">{typeLabel(p.propertyType)}</span></td>
                        <td>{p.ownerName}</td>
                        <td>{formatRent(p.rent)}/mo</td>
                        <td style={{ textAlign: 'right' }}><button className="btn danger sm" onClick={() => setDeleteModal({ show: true, type: 'property', id: idOf(p) })}>Delete</button></td>
                      </tr>
                    ))}
                    {filteredProperties.length === 0 && <tr><td colSpan="5" className="muted">No properties found.</td></tr>}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </main>
      </div>

      <ConfirmDialog
        open={deleteModal.show}
        title={`Delete this ${deleteModal.type || 'item'}?`}
        busy={loading}
        onCancel={() => setDeleteModal({ show: false, type: null, id: null })}
        onConfirm={handleDelete}
      />
    </>
  )
}

function ConfirmDialog({ open, title, busy, onCancel, onConfirm }) {
  const ref = React.useRef(null)
  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (open && !d.open) d.showModal()
    if (!open && d.open) d.close()
  }, [open])
  return (
    <dialog ref={ref} onClose={onCancel} style={{ maxWidth: 420 }}>
      <div className="dlg-body">
        <h2>{title}</h2>
        <p className="muted" style={{ marginTop: 8 }}>This cannot be undone.</p>
        <div className="dlg-actions">
          <button className="btn ghost" onClick={onCancel}>Cancel</button>
          <button className="btn danger" onClick={onConfirm} disabled={busy}>{busy ? 'Deleting…' : 'Delete'}</button>
        </div>
      </div>
    </dialog>
  )
}
