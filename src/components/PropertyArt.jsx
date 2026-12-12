import React from 'react'

const PALETTE = { house: ['#FFD9C2', '#F2583A'], parking: ['#D9ECE3', '#2E9E6B'], shop: ['#FFE9B8', '#E58A1F'] }

// Illustrated placeholder shown when a listing has no photo (or it fails to load).
export default function PropertyArt({ type }) {
  const t = String(type || 'house').toLowerCase()
  const [a, b] = PALETTE[t] || PALETTE.house
  return (
    <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="400" height="300" fill={a} />
      <rect y="195" width="400" height="105" fill={b} opacity=".18" />
      {t === 'parking' ? (
        <>
          <rect x="60" y="150" width="280" height="14" rx="7" fill={b} opacity=".35" />
          <path d="M120 140 l18-34 h104 l18 34z" fill={b} />
          <rect x="100" y="138" width="200" height="34" rx="12" fill={b} />
          <circle cx="150" cy="176" r="15" fill="#2B2118" />
          <circle cx="250" cy="176" r="15" fill="#2B2118" />
          <text x="200" y="64" textAnchor="middle" fontSize="46" fontWeight="800" fill={b} fontFamily="sans-serif">P</text>
        </>
      ) : t === 'shop' ? (
        <>
          <rect x="80" y="90" width="240" height="100" rx="6" fill="#fff" />
          <path d="M70 90 h260 l-14 -34 h-232z" fill={b} />
          <path d="M90 90 v14 a20 20 0 0 0 40 0 v-14 M130 90 v14 a20 20 0 0 0 40 0 v-14 M170 90 v14 a20 20 0 0 0 40 0 v-14 M210 90 v14 a20 20 0 0 0 40 0 v-14 M250 90 v14 a20 20 0 0 0 40 0 v-14" fill={b} opacity=".6" />
          <rect x="100" y="130" width="90" height="60" rx="4" fill={a} />
          <rect x="215" y="130" width="85" height="60" rx="4" fill={a} />
        </>
      ) : (
        <>
          <rect x="95" y="100" width="210" height="95" rx="6" fill="#fff" />
          <path d="M80 106 L200 36 L320 106z" fill={b} />
          <rect x="180" y="140" width="40" height="55" rx="5" fill="#2B2118" />
          <rect x="115" y="122" width="38" height="34" rx="5" fill={a} />
          <rect x="247" y="122" width="38" height="34" rx="5" fill={a} />
        </>
      )}
    </svg>
  )
}
