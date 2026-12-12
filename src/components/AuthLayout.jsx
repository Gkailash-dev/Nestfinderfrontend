import React from 'react'
import Navbar from './Navbar'

export default function AuthLayout({ title, text, note, art, children }) {
  return (
    <>
      <Navbar />
      <main className="auth">
        <div className="side">
          <div><h2>{title}</h2><p>{text}</p></div>
          {art}
          <small>{note}</small>
        </div>
        <div className="form">{children}</div>
      </main>
    </>
  )
}
