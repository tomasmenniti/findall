import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'

const navItems = [
  {
    to: '/',
    end: true,
    label: 'Inicio',
    roles: ['consumer', 'store'],
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M3 9.5L12 3l9 6.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1V9.5z" />
      </svg>
    )
  },
  {
    to: '/publicar',
    label: 'Publicar',
    roles: ['consumer', 'store'],
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="9" />
        <path d="M12 8v8M8 12h8" />
      </svg>
    )
  },
  {
    to: '/mis-publicaciones',
    label: 'Mis publicaciones',
    // Solo las tiendas tienen publicaciones propias para gestionar
    roles: ['store'],
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M20 7H4a1 1 0 0 0-1 1v11a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1V8a1 1 0 0 0-1-1z" />
        <path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2" />
      </svg>
    )
  },
  {
    to: '/perfil',
    label: 'Perfil',
    roles: ['consumer', 'store'],
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="8" r="4" />
        <path d="M4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1" />
      </svg>
    )
  }
]

export default function Layout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const visibleItems = navItems.filter((item) => item.roles.includes(user?.role))

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div className="app-shell">
      {/* Sidebar — estilo X/Twitter */}
      <aside className="sidebar">
        <div className="sidebar-inner">
          <NavLink to="/" className="sidebar-logo" end>
            <span className="sidebar-logo-icon" aria-hidden="true">📍</span>
            <span className="sidebar-logo-text">CercaPrecio</span>
          </NavLink>

          <nav className="sidebar-nav" aria-label="Principal">
            {visibleItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}
              >
                <span className="sidebar-link-icon">{item.icon}</span>
                <span className="sidebar-link-label">{item.label}</span>
              </NavLink>
            ))}
          </nav>

          <div className="sidebar-footer">
            <NavLink to="/perfil" className="sidebar-user" title="Ver mi perfil">
              <span className="sidebar-user-avatar" aria-hidden="true">
                {user?.avatar || (user?.role === 'store' ? '🏪' : '👤')}
              </span>
              <div className="sidebar-user-info">
                <span className="sidebar-user-name">{user?.name}</span>
                <span className="sidebar-user-email">{user?.email}</span>
              </div>
            </NavLink>
            <button type="button" className="btn btn-ghost btn-sm sidebar-logout" onClick={handleLogout}>
              Salir
            </button>
          </div>
        </div>
      </aside>

      {/* Contenido principal */}
      <div className="app-content">
        <main className="main">
          <Outlet />
        </main>
      </div>

      {/* Nav inferior solo mobile */}
      <nav className="mobile-nav" aria-label="Navegación móvil">
        {visibleItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) => `mobile-nav-link${isActive ? ' active' : ''}`}
          >
            <span className="mobile-nav-icon">{item.icon}</span>
            <span className="mobile-nav-label">{item.label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
