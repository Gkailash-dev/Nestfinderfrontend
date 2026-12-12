import React, { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import axios from 'axios'
import { apiFetch } from '../services/api'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'

export default function AddProperty() {
  const [ownerName, setOwnerName] = useState('')
  const [phoneNumber, setPhoneNumber] = useState('')
  const [email, setEmail] = useState('')
  const [propertyType, setPropertyType] = useState('')
  const [location, setLocation] = useState('')
  const [rent, setRent] = useState('')
  const [description, setDescription] = useState('')
  const [advancePayment, setAdvancePayment] = useState('')
  const [imageFile, setImageFile] = useState(null)
  const [preview, setPreview] = useState(null)

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)
  const navigate = useNavigate()

  useEffect(() => {
    let mounted = true
    apiFetch('/who')
      .then(() => {})
      .catch(() => {
        if (mounted) navigate('/login')
      })
    return () => { mounted = false }
  }, [navigate])

  useEffect(() => {
    if (!imageFile) { setPreview(null); return }
    const url = URL.createObjectURL(imageFile)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [imageFile])

  async function handleSubmit(e) {
    e.preventDefault()
    setError(null)
    setSuccess(null)

    if (!ownerName.trim() || !phoneNumber.trim() || !email.trim() || !propertyType || !location.trim() || rent === '') {
      setError('Please fill required fields')
      return
    }

    const data = new FormData()
    data.append('ownerName', ownerName.trim())
    data.append('phoneNumber', phoneNumber.trim())
    data.append('email', email.trim())
    data.append('propertyType', propertyType)
    data.append('location', location.trim())
    data.append('rent', String(parseFloat(rent)))
    data.append('description', description.trim())
    data.append('advancePayment', advancePayment.trim())
    if (imageFile) data.append('imageUrls', imageFile)

    setLoading(true)
    try {
      const res = await axios.post('https://nestfinder-2.onrender.com/add', data, { withCredentials: true })
      setSuccess(res.data?.message || 'Property added successfully')
      setOwnerName('')
      setPhoneNumber('')
      setEmail('')
      setPropertyType('')
      setLocation('')
      setRent('')
      setDescription('')
      setAdvancePayment('')
      setImageFile(null)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (err) {
      console.error('Add property failed', err)
      const resp = err?.response
      const msg = resp?.data?.message || resp?.data || err.message || 'Failed to add property'
      setError(`${msg}`)
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <Navbar />
      <main className="wrap" style={{ maxWidth: 820 }}>
        <div className="page-head">
          <h1 className="page-title">List your property</h1>
          <p className="muted">Tenants will see these details. Fields marked * are required.</p>
        </div>
        <form onSubmit={handleSubmit}>
          {success && <div className="alert okk" role="status">{success}</div>}
          {error && <div className="alert err" role="alert">{error}</div>}

          <div className="card form-card">
            <h3>Owner details</h3>
            <div className="cols">
              <div className="field"><label htmlFor="on">Owner name *</label><input className="input" id="on" autoComplete="name" value={ownerName} onChange={(e) => setOwnerName(e.target.value)} /></div>
              <div className="field"><label htmlFor="ph">Phone number *</label><input className="input" id="ph" inputMode="tel" autoComplete="tel" value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)} /></div>
              <div className="field full"><label htmlFor="em">Email *</label><input className="input" id="em" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} /></div>
            </div>
          </div>

          <div className="card form-card">
            <h3>Property</h3>
            <div className="cols">
              <div className="field">
                <label htmlFor="pt">Type *</label>
                <select className="input" id="pt" value={propertyType} onChange={(e) => setPropertyType(e.target.value)}>
                  <option value="" disabled>Select type</option>
                  <option value="house">House</option>
                  <option value="shop">Shop</option>
                  <option value="parking">Parking</option>
                </select>
              </div>
              <div className="field"><label htmlFor="lo">Location *</label><input className="input" id="lo" placeholder="Area, city" value={location} onChange={(e) => setLocation(e.target.value)} /></div>
              <div className="field"><label htmlFor="re">Monthly rent (₹) *</label><input className="input" id="re" type="number" min="0" placeholder="15000" value={rent} onChange={(e) => setRent(e.target.value)} /></div>
              <div className="field"><label htmlFor="ad">Advance payment</label><input className="input" id="ad" placeholder="e.g. 50000" value={advancePayment} onChange={(e) => setAdvancePayment(e.target.value)} /></div>
              <div className="field full"><label htmlFor="de">Description</label><textarea className="input" id="de" placeholder="Floor, size, water and parking, nearby landmarks" value={description} onChange={(e) => setDescription(e.target.value)} /></div>
            </div>
          </div>

          <div className="card form-card">
            <h3>Photo</h3>
            <label className="drop" htmlFor="img">
              {preview ? <img src={preview} alt="Selected property preview" /> : <span><b style={{ color: 'var(--primary)' }}>Choose a photo</b> or drop it here<br /><small>JPG or PNG, up to 10 MB</small></span>}
            </label>
            <input id="img" type="file" accept="image/*" hidden onChange={(e) => setImageFile(e.target.files?.[0] || null)} />
            {imageFile && <button type="button" className="btn ghost sm" style={{ marginTop: 12 }} onClick={() => setImageFile(null)}>Remove photo</button>}
          </div>

          <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', marginBottom: 56 }}>
            <Link className="btn ghost" to="/user/user_product">Cancel</Link>
            <button className="btn" type="submit" disabled={loading}>{loading ? 'Publishing…' : 'Publish listing'}</button>
          </div>
        </form>
      </main>
      <Footer />
    </>
  )
}
