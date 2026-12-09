import React, { useEffect } from 'react';
import { MailIcon, MapPinIcon, PhoneIcon, TypeIcon, UserIcon, WalletIcon, XIcon } from './Icons';

// Property details, using only data already loaded on the page.
// Fields with no value are left out.
export default function PropertyDetailsDialog({ property: p, imageUrl, fallback, onCall, onClose }) {
  // Close on Escape and stop the page scrolling behind the dialog.
  useEffect(() => {
    const onKey = e => { if (e.key === 'Escape') onClose(); };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  const has = v => v !== null && v !== undefined && String(v).trim() !== '';
  const rows = [
    ['Location', p.location, MapPinIcon],
    ['Advance payment', p.advancePayment, WalletIcon],
    ['Status', p.status, null],
    ['Owner', p.ownerName, UserIcon],
    ['Phone', p.phoneNumber, PhoneIcon],
    ['Email', p.email, MailIcon],
  ].filter(([, v]) => has(v));

  return (
    <div className="dialog-backdrop" onClick={onClose}>
      <div
        className="dialog details-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="property-details-title"
        onClick={e => e.stopPropagation()}
      >
        <div className="details-media">
          <img
            src={imageUrl}
            alt={p.location ? `${p.propertyType || 'Property'} in ${p.location}` : (p.propertyType || 'Property')}
            onError={e => { if (fallback && e.currentTarget.src !== fallback) e.currentTarget.src = fallback; }}
          />
          <button type="button" className="icon-btn details-close" onClick={onClose} aria-label="Close details" autoFocus>
            <XIcon />
          </button>
        </div>

        <div className="dialog-body">
          <div className="details-head">
            <span className="badge"><TypeIcon type={p.propertyType} width={14} height={14} /> {p.propertyType || 'Property'}</span>
            {p.rent != null && (
              <div className="price">INR {p.rent.toLocaleString()}<span>/mo</span></div>
            )}
          </div>
          <h2 id="property-details-title" className="dialog-title details-title">
            {p.location || 'Property details'}
          </h2>

          {rows.length > 0 && (
            <dl className="details-list">
              {rows.map(([label, value, Icon]) => (
                <React.Fragment key={label}>
                  <dt>{Icon && <Icon />}{label}</dt>
                  <dd>
                    {label === 'Email' ? <a href={`mailto:${value}`}>{value}</a> : value}
                  </dd>
                </React.Fragment>
              ))}
            </dl>
          )}

          {has(p.description) && (
            <div className="details-desc">
              <h3>Description</h3>
              <p>{p.description}</p>
            </div>
          )}

          {has(p.phoneNumber) && (
            <button type="button" className="btn btn-primary btn-lg btn-block details-call" onClick={() => onCall(p.phoneNumber)}>
              <PhoneIcon /> Call owner
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
