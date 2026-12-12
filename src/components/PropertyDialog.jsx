import React, { useEffect, useRef } from 'react'
import { PropertyImage } from './PropertyCard'
import { formatRent, titleFor, typeLabel } from './propertyUtils'

export default function PropertyDialog({ property, onClose }) {
  const ref = useRef(null)

  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (property && !d.open) d.showModal()
    if (!property && d.open) d.close()
  }, [property])

  const p = property
  return (
    <dialog ref={ref} onClose={onClose} onClick={(e) => { if (e.target === ref.current) onClose() }} aria-label="Property details">
      {p && (
        <>
          <div className="dlg-img"><PropertyImage property={p} /></div>
          <div className="dlg-body">
            <span className="pill">{typeLabel(p.propertyType)}</span>
            <h2 style={{ marginTop: 8 }}>{titleFor(p)}</h2>
            <p className="muted">{p.location}</p>
            <div className="dlg-grid">
              <div><small>Monthly rent</small><b>{formatRent(p.rent)}</b></div>
              <div><small>Advance payment</small><b>{p.advancePayment || '—'}</b></div>
              <div><small>Owner</small><b>{p.ownerName || '—'}</b></div>
              <div><small>Phone</small><b>{p.phoneNumber || '—'}</b></div>
              <div style={{ gridColumn: '1/-1' }}><small>Email</small><b>{p.email || '—'}</b></div>
            </div>
            {p.description && <p>{p.description}</p>}
            <div className="dlg-actions">
              <button className="btn ghost" onClick={onClose}>Close</button>
              {p.email && <a className="btn ghost" href={`mailto:${p.email}`}>Email owner</a>}
              {p.phoneNumber && <a className="btn" href={`tel:${p.phoneNumber}`}>Call owner</a>}
            </div>
          </div>
        </>
      )}
    </dialog>
  )
}
