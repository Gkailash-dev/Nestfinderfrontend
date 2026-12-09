import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiFetch } from '../services/api';
import { clearSession } from '../services/session';
import Brand from '../components/Brand';
import {
  AlertIcon, ChartIcon, GridIcon, HomeIcon, LogoutIcon, ParkingIcon, SearchIcon, ShopIcon,
  TrashIcon, UsersIcon, XIcon,
} from '../components/Icons';

const TABS = [
  { key: 'dashboard', label: 'Dashboard', Icon: GridIcon },
  { key: 'users', label: 'Users', Icon: UsersIcon },
  { key: 'properties', label: 'Properties', Icon: HomeIcon },
];

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [counts, setCounts] = useState({ houses: 0, parking: 0, shop: 0 });
  const [users, setUsers] = useState([]);
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [deleteModal, setDeleteModal] = useState({ show: false, type: null, id: null });
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    if (activeTab === 'dashboard') fetchCounts();
    else if (activeTab === 'users') fetchUsers();
    else if (activeTab === 'properties') fetchProperties();
  }, [activeTab]);

  // Delete dialog: close with Escape
  useEffect(() => {
    if (!deleteModal.show) return;
    const onKey = e => { if (e.key === 'Escape') setDeleteModal({ show: false, type: null, id: null }); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [deleteModal.show]);

  const fetchCounts = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiFetch('/counts');
      setCounts({
        houses: data.houses || 0,
        parking: data.parking || 0,
        shop: data.shop || 0,
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiFetch('/admin/getuser');
      setUsers(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchProperties = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiFetch('/all');
      let list = [];
      if (Array.isArray(data)) list = data;
      else if (data?.data) list = data.data;
      else if (data?.properties) list = data.properties;
      else if (data) list = [data];
      setProperties(list);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    const { type, id } = deleteModal;
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      if (type === 'user') {
        await apiFetch(`/admin/delete/${id}`, { method: 'DELETE' });
        setUsers(users.filter(u => u.id !== id && u._id !== id));
      } else if (type === 'property') {
        await apiFetch(`/admin/deletepro/${id}`, { method: 'DELETE' });
        setProperties(properties.filter(p => p.id !== id && p._id !== id));
      }
      setDeleteModal({ show: false, type: null, id: null });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    clearSession();
    navigate('/login');
  };

  const filteredUsers = users.filter(user =>
    (user.username?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
    (user.email?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
    (user.phoneNumber?.toLowerCase() || '').includes(searchTerm.toLowerCase())
  );

  const filteredProperties = properties.filter(p =>
    (p.location?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
    (p.propertyType?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
    (p.ownerName?.toLowerCase() || '').includes(searchTerm.toLowerCase())
  );

  // For bar chart: find max count
  const maxCount = Math.max(counts.houses, counts.parking, counts.shop, 1);
  const total = counts.houses + counts.parking + counts.shop;

  const heading = {
    dashboard: ['Dashboard', 'Overview of your listings'],
    users: ['User Management', 'Manage registered users'],
    properties: ['Property Management', 'Manage property listings'],
  }[activeTab];

  const closeModal = () => setDeleteModal({ show: false, type: null, id: null });

  return (
    <div className="admin">
      {/* Sidebar (desktop) / top bar (mobile) */}
      <aside className="admin-side">
        <div className="admin-side-top">
          <div className="brand-stack">
            <Brand onDark to="/admin/dashboard" />
          </div>
          <button type="button" className="btn btn-outline btn-sm admin-signout" onClick={handleLogout}>
            <LogoutIcon /> Sign out
          </button>
        </div>

        <nav className="admin-tabs" aria-label="Admin sections">
          {TABS.map(tab => (
            <button
              key={tab.key}
              type="button"
              className="admin-tab"
              aria-current={activeTab === tab.key ? 'page' : undefined}
              onClick={() => setActiveTab(tab.key)}
            >
              <tab.Icon /> {tab.label}
            </button>
          ))}
        </nav>

        <button type="button" className="btn btn-outline admin-signout admin-signout-desktop" onClick={handleLogout}>
          <LogoutIcon /> Sign out
        </button>
      </aside>

      {/* Main content */}
      <main className="admin-main">
        <div className="admin-head">
          <div>
            <h1>{heading[0]}</h1>
            <p>{heading[1]}</p>
          </div>
          {activeTab !== 'dashboard' && (
            <div className="input-group has-action search-box">
              <span className="input-icon"><SearchIcon /></span>
              <label htmlFor="admin-search" className="sr-only">Search {activeTab}</label>
              <input
                id="admin-search"
                type="text"
                className="input"
                placeholder="Search..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
              />
              {searchTerm && (
                <button type="button" className="input-action" onClick={() => setSearchTerm('')} aria-label="Clear search">
                  <XIcon />
                </button>
              )}
            </div>
          )}
        </div>

        {error && (
          <div className="alert alert-error" role="alert" style={{ marginBottom: 20 }}>
            <AlertIcon /><span className="alert-body">{error}</span>
          </div>
        )}

        {loading && (
          <div className="state"><span className="spinner spinner-lg" aria-label="Loading" /></div>
        )}

        {!loading && activeTab === 'dashboard' && (
          <>
            <div className="stat-grid">
              <div className="card stat-card is-total">
                <div className="stat-card-top">
                  <div>
                    <div className="label-sm">Total listings</div>
                    <div className="value">{total}</div>
                  </div>
                  <span className="icon"><ChartIcon /></span>
                </div>
                <div>
                  <div className="bar-label"><span>Across all categories</span></div>
                  <div className="bar"><span style={{ width: total ? '100%' : '0%' }} /></div>
                </div>
              </div>
              {[
                { label: 'Houses', value: counts.houses, Icon: HomeIcon },
                { label: 'Parking Spaces', value: counts.parking, Icon: ParkingIcon },
                { label: 'Shops', value: counts.shop, Icon: ShopIcon },
              ].map(stat => (
                <div key={stat.label} className="card stat-card">
                  <div className="stat-card-top">
                    <div>
                      <div className="label-sm">{stat.label}</div>
                      <div className="value">{stat.value}</div>
                    </div>
                    <span className="icon"><stat.Icon /></span>
                  </div>
                  <div>
                    <div className="bar-label">
                      <span>{Math.round((stat.value / maxCount) * 100)}% of max</span>
                    </div>
                    <div className="bar"><span style={{ width: `${(stat.value / maxCount) * 100}%` }} /></div>
                  </div>
                </div>
              ))}
            </div>

            <div className="card panel">
              <h3>Recent Activity</h3>
              <p>No recent activity to display.</p>
            </div>
          </>
        )}

        {!loading && activeTab === 'users' && (
          <div className="card table-card">
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th className="right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.length === 0 ? (
                  <tr><td colSpan="5" className="empty">No users found</td></tr>
                ) : (
                  filteredUsers.map(user => (
                    <tr key={user.id || user._id}>
                      <td data-label="ID" className="mono" title={user.id || user._id}>{user.id || user._id}</td>
                      <td data-label="Name" className="strong">{user.username}</td>
                      <td data-label="Email">{user.email}</td>
                      <td data-label="Phone">{user.phoneNumber || '—'}</td>
                      <td className="actions">
                        <button
                          type="button"
                          className="btn btn-danger-soft btn-sm"
                          onClick={() => setDeleteModal({ show: true, type: 'user', id: user.id || user._id })}
                        >
                          <TrashIcon /> Delete
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {!loading && activeTab === 'properties' && (
          <div className="card table-card">
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Type</th>
                  <th>Location</th>
                  <th>Rent</th>
                  <th>Owner</th>
                  <th className="right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredProperties.length === 0 ? (
                  <tr><td colSpan="6" className="empty">No properties found</td></tr>
                ) : (
                  filteredProperties.map(prop => (
                    <tr key={prop.id || prop._id}>
                      <td data-label="ID" className="mono" title={prop.id || prop._id}>{prop.id || prop._id}</td>
                      <td data-label="Type"><span className="badge">{prop.propertyType}</span></td>
                      <td data-label="Location" className="strong">{prop.location}</td>
                      <td data-label="Rent">INR {prop.rent?.toLocaleString()}/mo</td>
                      <td data-label="Owner">{prop.ownerName}</td>
                      <td className="actions">
                        <button
                          type="button"
                          className="btn btn-danger-soft btn-sm"
                          onClick={() => setDeleteModal({ show: true, type: 'property', id: prop.id || prop._id })}
                        >
                          <TrashIcon /> Delete
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </main>

      {/* Delete confirmation */}
      {deleteModal.show && (
        <div className="dialog-backdrop" onClick={closeModal}>
          <div
            className="dialog dialog-sm"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-title"
            aria-describedby="delete-desc"
            onClick={e => e.stopPropagation()}
          >
            <div className="dialog-body">
              <span className="state-icon" style={{ background: 'var(--error-bg)', color: 'var(--error)' }}><TrashIcon /></span>
              <h2 id="delete-title" className="dialog-title" style={{ marginTop: 16 }}>Confirm delete</h2>
              <p id="delete-desc" style={{ color: 'var(--text-secondary)', marginTop: 8 }}>
                Are you sure you want to delete this {deleteModal.type}? This action cannot be undone.
              </p>
              <div className="dialog-actions">
                <button type="button" className="btn btn-outline" onClick={closeModal} autoFocus>Cancel</button>
                <button type="button" className="btn btn-danger" onClick={handleDelete}>Delete</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
