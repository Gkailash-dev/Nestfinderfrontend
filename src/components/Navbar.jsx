import React, { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { HouseIcon, MenuIcon } from './Icons'
import { isLoggedIn, isAdmin, rememberNext } from './propertyUtils'

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()
  const loggedIn = isLoggedIn()
  const close = () => setOpen(false)

  function handleLogout() {
    ;['token', 'role', 'loggedIn', 'user'].forEach((k) => localStorage.removeItem(k))
    close()
    navigate('/')
    window.location.reload()
  }

  const cls = ({ isActive }) => (isActive ? 'on' : undefined)

  return (
    <header className="nav">
      <div className="wrap">
        <Link className="brand" to="/" onClick={close}>
          <i><HouseIcon width={20} height={20} stroke="#fff" strokeWidth={2.4} /></i>
          NestFinder
        </Link>
        <button className="menu" aria-label="Toggle menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
          <MenuIcon />
        </button>
        <nav className={`links${open ? ' open' : ''}`}>
          <NavLink to="/" end className={cls} onClick={close}>Home</NavLink>
          <NavLink to="/user/user_product" className={cls} onClick={close}>Browse</NavLink>
          <NavLink to={loggedIn ? '/add-property' : '/login'} className={cls} onClick={() => { if (!loggedIn) rememberNext('/add-property'); close() }}>List a property</NavLink>
          {isAdmin() && <NavLink to="/admin/dashboard" className={cls} onClick={close}>Admin</NavLink>}
          {loggedIn ? (
            <button className="navlink" onClick={handleLogout}>Log out</button>
          ) : (
            <>
              <NavLink to="/login" className={cls} onClick={close}>Log in</NavLink>
              <Link className="btn sm" to="/signup" onClick={close}>Sign up</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  )
}
