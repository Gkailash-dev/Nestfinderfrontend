import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { apiFetch } from '../services/api';
import Navbar from '../components/Navbar';
import { AlertIcon, ArrowLeftIcon, CheckCircleIcon, UploadIcon, XIcon } from '../components/Icons';

export default function AddProperty() {
  const [ownerName, setOwnerName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [email, setEmail] = useState('');
  const [propertyType, setPropertyType] = useState(''); // will hold selected value
  const [location, setLocation] = useState('');
  const [rent, setRent] = useState('');
  const [description, setDescription] = useState('');
  const [advancePayment, setAdvancePayment] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [fileInputKey, setFileInputKey] = useState(0);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  const navigate = useNavigate();

  useEffect(() => {
    let mounted = true;
    apiFetch('/who')
      .then(() => {})
      .catch(() => {
        if (mounted) navigate('/login');
      });
    return () => { mounted = false; };
  }, [navigate]);

  // Local preview of the chosen image (nothing is uploaded until submit).
  useEffect(() => {
    if (!imageFile) { setPreviewUrl(null); return; }
    const url = URL.createObjectURL(imageFile);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [imageFile]);

  function clearImage() {
    setImageFile(null);
    setFileInputKey(k => k + 1);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!ownerName.trim() || !phoneNumber.trim() || !email.trim() || !propertyType || !location.trim() || rent === '') {
      setError('Please fill required fields');
      return;
    }

    const data = new FormData();
    data.append('ownerName', ownerName.trim());
    data.append('phoneNumber', phoneNumber.trim());
    data.append('email', email.trim());
    data.append('propertyType', propertyType);
    data.append('location', location.trim());
    data.append('rent', String(parseFloat(rent)));
    data.append('description', description.trim());
    data.append('advancePayment', advancePayment.trim());
    if (imageFile) data.append('imageUrls', imageFile);

    setLoading(true);
    try {
      const res = await axios.post('https://nestfinder-2.onrender.com/add', data, { withCredentials: true });
      setSuccess(res.data?.message || 'Property added successfully');
      // Clear form
      setOwnerName('');
      setPhoneNumber('');
      setEmail('');
      setPropertyType('');
      setLocation('');
      setRent('');
      setDescription('');
      setAdvancePayment('');
      clearImage();
    } catch (err) {
      console.error('Add property failed', err);
      const resp = err?.response;
      const msg = resp?.data?.message || resp?.data || err.message || 'Failed to add property';
      setError(msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <Navbar />
      <main className="page">
        <section className="page-header">
          <div className="container page-header-inner">
            <div>
              <Link to="/" className="back-link"><ArrowLeftIcon /> Back</Link>
              <h1>List a property</h1>
              <p>Fill in the details below. Fields marked * are required.</p>
            </div>
          </div>
        </section>

        <div className="container form-page">
          <form className="card form-card" onSubmit={handleSubmit} encType="multipart/form-data">
            <div className="form-section">
              <h2>Owner details</h2>
              <p>How interested renters can reach you.</p>
              <div className="form-grid">
                <InputField id="ownerName" label="Owner Name" value={ownerName} onChange={setOwnerName} placeholder="John Doe" autoComplete="name" required />
                <InputField id="phoneNumber" label="Phone Number" type="tel" value={phoneNumber} onChange={setPhoneNumber} placeholder="+91 98765 43210" autoComplete="tel" required />
                <InputField id="email" label="Email" type="email" value={email} onChange={setEmail} placeholder="owner@example.com" autoComplete="email" required className="span-2" />
              </div>
            </div>

            <div className="form-section">
              <h2>Property</h2>
              <p>What you are renting out and where.</p>
              <div className="form-grid">
                <div className="field">
                  <label className="label" htmlFor="propertyType">Property Type<span className="req">*</span></label>
                  <select
                    id="propertyType"
                    className="select"
                    value={propertyType}
                    onChange={e => setPropertyType(e.target.value)}
                    required
                  >
                    <option value="" disabled>Select type</option>
                    <option value="house">House</option>
                    <option value="shop">Shop</option>
                    <option value="parking">Parking</option>
                  </select>
                </div>
                <InputField id="location" label="Location" value={location} onChange={setLocation} placeholder="City, Area" required />
                <InputField id="rent" label="Rent (INR)" type="number" step="0.01" value={rent} onChange={setRent} placeholder="15000" inputMode="decimal" required />
                <InputField id="advancePayment" label="Advance Payment" value={advancePayment} onChange={setAdvancePayment} placeholder="2 months" />
                <div className="field span-2">
                  <label className="label" htmlFor="description">Description</label>
                  <textarea
                    id="description"
                    className="textarea"
                    value={description}
                    onChange={e => setDescription(e.target.value)}
                    placeholder="Describe the property (amenities, nearby places, etc.)"
                    rows={4}
                  />
                </div>
              </div>
            </div>

            <div className="form-section">
              <h2>Photo</h2>
              <p>A clear photo helps your listing stand out.</p>
              <div className="form-grid">
                <div className="field span-2">
                  <span className="label" id="image-label">Property Image</span>
                  {imageFile ? (
                    <div className="preview">
                      {previewUrl && <img src={previewUrl} alt="Selected property" />}
                      <span className="name">{imageFile.name}</span>
                      <button type="button" className="icon-btn" onClick={clearImage} aria-label="Remove image">
                        <XIcon />
                      </button>
                    </div>
                  ) : (
                    <label className="dropzone">
                      <UploadIcon />
                      <span><strong>Choose an image</strong> or drag it here</span>
                      <span className="hint">JPG, PNG or WebP, up to 10 MB</span>
                      <input
                        key={fileInputKey}
                        type="file"
                        accept="image/*"
                        aria-labelledby="image-label"
                        onChange={e => setImageFile(e.target.files[0] || null)}
                      />
                    </label>
                  )}
                </div>
              </div>
            </div>

            <div className="form-footer">
              {error && (
                <div className="alert alert-error" role="alert"><AlertIcon /><span className="alert-body">{error}</span></div>
              )}
              {success && (
                <div className="alert alert-success" role="status"><CheckCircleIcon /><span className="alert-body">{success}</span></div>
              )}
              <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>
                {loading ? (<><span className="spinner" aria-hidden="true" /> Submitting...</>) : 'Add Property'}
              </button>
            </div>
          </form>
        </div>
      </main>
    </>
  );
}

function InputField({ id, label, value, onChange, placeholder, type = 'text', required, step, className = '', ...rest }) {
  return (
    <div className={`field ${className}`}>
      <label className="label" htmlFor={id}>{label}{required && <span className="req">*</span>}</label>
      <input
        id={id}
        className="input"
        type={type}
        step={step}
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        required={required}
        {...rest}
      />
    </div>
  );
}
