import React, { useState } from 'react'
import PropertyArt from './PropertyArt'
import { HeartIcon } from './Icons'
import { getImageUrl, titleFor } from './propertyUtils'
import { formatRent, typeLabel } from './propertyUtils'

export function PropertyImage({ property }) {
  const [failed, setFailed] = useState(false)
  const url = getImageUrl(property)
  if (!url || failed) return <PropertyArt type={property.propertyType} />
  return <img src={url} alt={`${titleFor(property)} in ${property.location || 'listing'}`} loading="lazy" onError={() => setFailed(true)} />
}

export default function PropertyCard({ property, favorite, onToggleFavorite, onOpen }) {
  return (
    <article className="card prop" role="button" tabIndex={0}
      onClick={() => onOpen(property)}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onOpen(property) } }}>
      <div className="img">
        <PropertyImage property={property} />
        <span className="tag">{typeLabel(property.propertyType)}</span>
        {onToggleFavorite && (
          <button className={`heart${favorite ? ' on' : ''}`} aria-label={favorite ? 'Remove from favourites' : 'Save to favourites'} aria-pressed={!!favorite}
            onClick={(e) => { e.stopPropagation(); onToggleFavorite(property) }}>
            <HeartIcon />
          </button>
        )}
      </div>
      <div className="body">
        <h3>{titleFor(property)}</h3>
        <p className="loc">{property.location || 'Location not given'}</p>
        <p className="rent">{formatRent(property.rent)} <small>/ month</small></p>
      </div>
    </article>
  )
}
