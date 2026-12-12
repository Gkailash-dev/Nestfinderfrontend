import React from 'react'

export default function Footer() {
  return (
    <footer className="foot">
      <div className="wrap">
        <span>© {new Date().getFullYear()} NestFinder. Rentals listed directly by owners.</span>
        <span>Houses · Parking · Shops</span>
      </div>
    </footer>
  )
}
