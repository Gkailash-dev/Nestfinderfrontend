import React, { useCallback, useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiFetch } from '../services/api';
import Navbar from '../components/Navbar';
import PropertyDetailsDialog from '../components/PropertyDetailsDialog';
import {
  AlertIcon, ArrowUpIcon, HeartFilledIcon, HeartIcon, MapPinIcon, PhoneIcon, PlusIcon,
  RefreshIcon, SearchIcon, TypeIcon, UserIcon, WalletIcon, XIcon,
} from '../components/Icons';

// Filter buttons for the listings page. Values match what AddProperty submits
// and what the backend's /counts endpoint counts.
const PROPERTY_TYPE_FILTERS = [
  { value: 'ALL', label: 'All' },
  { value: 'house', label: 'House' },
  { value: 'shop', label: 'Shop' },
  { value: 'parking', label: 'Parking' },
];

export default function UserProducts() {
  const [properties, setProperties] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [userName, setUserName] = useState('');

  // Filters and sorting
  const [selectedType, setSelectedType] = useState('ALL');
  const [sortBy, setSortBy] = useState('default');
  // Saved favourites are read once, when the page first renders.
  const [favorites, setFavorites] = useState(() => JSON.parse(localStorage.getItem('favorites') || '[]'));
  const [detailsProperty, setDetailsProperty] = useState(null);

  const navigate = useNavigate();
  const searchInputRef = useRef(null);
  const closeDetails = useCallback(() => setDetailsProperty(null), []);

  // Save favorites to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem('favorites', JSON.stringify(favorites));
  }, [favorites]);

  // Apply filters and sorting whenever search, type, sort, or properties change
  useEffect(() => {
    let result = [...properties];

    // Filter by search term
    if (searchTerm.trim() !== '') {
      const term = searchTerm.toLowerCase();
      result = result.filter(p =>
        p.location?.toLowerCase().includes(term) ||
        p.propertyType?.toLowerCase().includes(term) ||
        p.description?.toLowerCase().includes(term) ||
        p.ownerName?.toLowerCase().includes(term)
      );
    }

    // Filter by property type
    if (selectedType !== 'ALL') {
      result = result.filter(p => p.propertyType === selectedType);
    }

    // Apply sorting
    if (sortBy === 'priceLowHigh') {
      result.sort((a, b) => (a.rent || 0) - (b.rent || 0));
    } else if (sortBy === 'priceHighLow') {
      result.sort((a, b) => (b.rent || 0) - (a.rent || 0));
    }

    setFiltered(result);
  }, [searchTerm, properties, selectedType, sortBy]);

  // Scroll to top button visibility
  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 300);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const fetchProperties = () => {
    setLoading(true);
    setError(null);
    apiFetch('/all')
      .then(data => {
        let list = [];
        if (Array.isArray(data)) list = data;
        else if (data?.data) list = data.data;
        else if (data?.properties) list = data.properties;
        else if (data) list = [data];
        setProperties(list);
      })
      .catch(err => {
        console.error(err);
        setError(err.message || 'Failed to load properties');
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchProperties();
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    setUserName(user.name || 'Guest');
  }, []);

  // Helper to get image URL
  const getImageUrl = (property) => {
    const img = property.imageUrl || property.imageUrls || property.image;
    if (!img) return null;
    if (img.startsWith('http')) return img;
    return `https://nestfinder-2.onrender.com/${img.replace(/^\/+/, '')}`;
  };

  // Fallback image based on property type
  const fallbackImage = (type) => {
    const map = {
      APARTMENT: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=600',
      HOUSE: 'https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=600',
      STUDIO: 'https://images.unsplash.com/photo-1536376072261-38c75010e6c9?w=600',
      CONDO: 'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?w=600'
    };
    return map[type] || 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=600';
  };

  // Handle phone click
  const handleCall = (phoneNumber) => {
    if (phoneNumber) {
      window.location.href = `tel:${phoneNumber}`;
    }
  };

  // Toggle favorite
  const toggleFavorite = (propertyId) => {
    setFavorites(prev =>
      prev.includes(propertyId)
        ? prev.filter(id => id !== propertyId)
        : [...prev, propertyId]
    );
  };

  // Clear search
  const clearSearch = () => {
    setSearchTerm('');
    searchInputRef.current?.focus();
  };

  // Reset all filters
  const resetFilters = () => {
    setSearchTerm('');
    setSelectedType('ALL');
    setSortBy('default');
  };

  // Scroll to top
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Navigate to add property page
  const handleAddProperty = () => {
    navigate('/add-property');
  };

  // Share of all listings currently shown
  const percentage = properties.length > 0 ? (filtered.length / properties.length) * 100 : 0;

  return (
    <>
      <Navbar logoutTo="/login" assumeSignedIn />

      <main className="page">
        <section className="page-header">
          <div className="container page-header-inner">
            <div>
              <p>Welcome back, {userName}!</p>
              <h1>Browse properties</h1>
            </div>
            <button type="button" className="btn btn-primary" onClick={handleAddProperty}>
              <PlusIcon /> List a property
            </button>
          </div>
        </section>

        {/* Search, filters and sorting */}
        <section className="toolbar" aria-label="Search and filters">
          <div className="container toolbar-inner">
            <div className="input-group has-action search-box">
              <span className="input-icon"><SearchIcon /></span>
              <label htmlFor="listing-search" className="sr-only">Search properties</label>
              <input
                id="listing-search"
                ref={searchInputRef}
                type="text"
                className="input"
                placeholder="Search by location, type, owner..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
              />
              {searchTerm && (
                <button type="button" className="input-action" onClick={clearSearch} aria-label="Clear search">
                  <XIcon />
                </button>
              )}
            </div>

            <div className="toolbar-row">
              {/* Property type filter (uses the selectedType filter above) */}
              <div className="chips" role="group" aria-label="Filter by property type">
                {PROPERTY_TYPE_FILTERS.map(t => (
                  <button
                    key={t.value}
                    type="button"
                    className="chip"
                    aria-pressed={selectedType === t.value}
                    onClick={() => setSelectedType(t.value)}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              <div className="toolbar-controls">
                <label htmlFor="listing-sort" className="sr-only">Sort properties</label>
                <select id="listing-sort" className="select" value={sortBy} onChange={e => setSortBy(e.target.value)}>
                  <option value="default">Sort by: Default</option>
                  <option value="priceLowHigh">Price: Low to High</option>
                  <option value="priceHighLow">Price: High to Low</option>
                </select>
                <button type="button" className="btn btn-outline btn-sm" onClick={resetFilters}>
                  Reset Filters
                </button>
              </div>
            </div>

            {!loading && !error && (
              <div className="results-meta" aria-live="polite">
                <span><strong>{filtered.length}</strong> properties found</span>
                <span className="progress" aria-hidden="true"><span style={{ width: `${percentage}%` }} /></span>
                <span>{Math.round(percentage)}%</span>
              </div>
            )}
          </div>
        </section>

        {/* Results */}
        <section className="container listings">
          {loading && (
            <div className="state">
              <span className="spinner spinner-lg" aria-hidden="true" />
              Loading...
            </div>
          )}

          {error && (
            <div className="alert alert-error" role="alert">
              <AlertIcon />
              <span className="alert-body">{error}</span>
              <button type="button" className="btn btn-outline btn-sm" onClick={fetchProperties}>
                <RefreshIcon /> Retry
              </button>
            </div>
          )}

          {!loading && !error && (
            filtered.length === 0 ? (
              <div className="card state">
                <span className="state-icon"><SearchIcon /></span>
                <h3>No properties match your search.</h3>
                <p>Try a different search term or filter.</p>
                <button type="button" className="btn btn-outline btn-sm" onClick={resetFilters}>Reset Filters</button>
              </div>
            ) : (
              <div className="property-grid">
                {filtered.map((p, idx) => {
                  const imageUrl = getImageUrl(p) || fallbackImage(p.propertyType);
                  const isFavorite = favorites.includes(p._id || p.id);
                  return (
                    <article key={p._id || p.id || idx} className="card property-card">
                      <div className="property-media">
                        <img
                          src={imageUrl}
                          alt={p.location ? `${p.propertyType || 'Property'} in ${p.location}` : (p.propertyType || 'Property')}
                          loading="lazy"
                          onError={e => { const fb = fallbackImage(p.propertyType); if (e.currentTarget.src !== fb) e.currentTarget.src = fb; }}
                        />
                        <span className="badge"><TypeIcon type={p.propertyType} width={14} height={14} /> {p.propertyType || 'Property'}</span>
                        <button
                          type="button"
                          className={`fav-btn${isFavorite ? ' is-active' : ''}`}
                          onClick={() => toggleFavorite(p._id || p.id || idx)}
                          aria-pressed={isFavorite}
                          aria-label={isFavorite ? 'Remove from favourites' : 'Add to favourites'}
                        >
                          {isFavorite ? <HeartFilledIcon /> : <HeartIcon />}
                        </button>
                      </div>

                      <div className="property-body">
                        <div className="price">INR {p.rent?.toLocaleString()}<span>/mo</span></div>

                        <div className="meta-line location">
                          <MapPinIcon />
                          <span className="truncate">{p.location || 'Location not specified'}</span>
                        </div>

                        <div className="meta-row">
                          {p.ownerName && (
                            <span className="meta-line"><UserIcon /><span className="truncate">{p.ownerName}</span></span>
                          )}
                          {p.phoneNumber && (
                            <span className="meta-line"><PhoneIcon /><span className="truncate">{p.phoneNumber}</span></span>
                          )}
                          {p.advancePayment && (
                            <span className="meta-line"><WalletIcon /><span className="truncate">Advance: {p.advancePayment}</span></span>
                          )}
                        </div>

                        {p.description && <p className="clamp-2">{p.description}</p>}

                        <div className="property-footer">
                          <button type="button" className="btn btn-outline btn-sm" onClick={() => setDetailsProperty(p)}>
                            View details
                          </button>
                          {p.phoneNumber && (
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              onClick={() => handleCall(p.phoneNumber)}
                              aria-label={`Call ${p.phoneNumber}`}
                            >
                              <PhoneIcon /> Call
                            </button>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )
          )}
        </section>
      </main>

      {detailsProperty && (
        <PropertyDetailsDialog
          property={detailsProperty}
          imageUrl={getImageUrl(detailsProperty) || fallbackImage(detailsProperty.propertyType)}
          fallback={fallbackImage(detailsProperty.propertyType)}
          onCall={handleCall}
          onClose={closeDetails}
        />
      )}

      <div className="fab-stack">
        {showScrollTop && (
          <button type="button" className="fab fab-round" onClick={scrollToTop} aria-label="Scroll to top">
            <ArrowUpIcon />
          </button>
        )}
        <button type="button" className="fab" onClick={handleAddProperty} aria-label="List a property">
          <PlusIcon /> <span className="fab-label">List property</span>
        </button>
      </div>
    </>
  );
}
