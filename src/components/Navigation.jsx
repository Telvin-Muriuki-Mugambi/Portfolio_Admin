import { useEffect, useState } from 'react'
import SideNav from './SideNav'
import Dashboard from '../pages/Dashboard'
import Experience from '../pages/Experience'
import TechStack from '../pages/TechStack'
import Projects from '../pages/Projects'
import Blog from '../pages/Blog'
import Newsletter from '../pages/Newsletter'
import Socials from '../pages/Socials'
import Inquiries from '../pages/Inquiries'
import Login from '../pages/Login'
import { useAuth } from '../context/useAuth'

const routes = {
  '/': { id: 'dashboard', component: Dashboard },
  '/experience': { id: 'experience', component: Experience },
  '/tech-stack': { id: 'tech-stack', component: TechStack },
  '/projects': { id: 'projects', component: Projects },
  '/blog': { id: 'blog', component: Blog },
  '/newsletter': { id: 'newsletter', component: Newsletter },
  '/socials': { id: 'socials', component: Socials },
  '/inquiries': { id: 'inquiries', component: Inquiries },
}

function getRoute() {
  return routes[window.location.pathname] ?? routes['/']
}

export default function Navigation() {
  const [route, setRoute] = useState(getRoute)
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const [logoutError, setLogoutError] = useState('')
  const { user, isLoading, initializationError, logout } = useAuth()
  const Page = route.component

  useEffect(() => {
    const handlePopState = () => setRoute(getRoute())
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  useEffect(() => {
    if (isLoading) return
    if (!user && window.location.pathname !== '/login') {
      window.history.replaceState({}, '', '/login')
    } else if (user && window.location.pathname === '/login') {
      window.history.replaceState({}, '', '/')
    }
  }, [isLoading, user])

  async function handleLogout() {
    setLogoutError('')
    try {
      await logout()
    } catch (error) {
      setLogoutError(error.message || 'Unable to sign out. Please try again.')
    }
  }

  if (isLoading) {
    return <main className="auth-loading" role="status">Checking your session…</main>
  }

  if (!user) {
    return (
      <Login
        onAuthenticated={() => {
          window.history.replaceState({}, '', '/')
          setRoute(getRoute())
        }}
        initializationError={initializationError}
      />
    )
  }

  function navigate(event, path) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    window.history.pushState({}, '', path)
    setRoute(getRoute())
    setMobileNavOpen(false)
    window.scrollTo({ top: 0, behavior: 'instant' })
  }

  return (
    <div className="app-shell">
      <SideNav
        activePage={route.id}
        mobileOpen={mobileNavOpen}
        onNavigate={navigate}
        onClose={() => setMobileNavOpen(false)}
        onLogout={handleLogout}
        logoutError={logoutError}
      />
      {mobileNavOpen && (
        <button
          className="nav-scrim"
          type="button"
          aria-label="Close navigation"
          onClick={() => setMobileNavOpen(false)}
        />
      )}
      <div className="app-main">
        <header className="mobile-header">
          <button
            type="button"
            className="icon-button mobile-menu-button"
            aria-label="Open navigation menu"
            aria-expanded={mobileNavOpen}
            onClick={() => setMobileNavOpen(true)}
          >
            <span className="material-symbols-outlined">menu</span>
          </button>
          <span className="mobile-brand">Claire Mercer <span>ADMIN</span></span>
          <a className="mobile-site-link" href="/">View Site ↗</a>
        </header>
        <main className="page-main">
          <Page onNavigate={navigate} />
          <footer className="site-footer">
            <span>© 2026 Claire Mercer · Studio Admin</span>
            <a href="/">Public Site ↗</a>
          </footer>
        </main>
      </div>
    </div>
  )
}
