import { useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/useAuth'

const pageTitles: Record<string, string> = {
  '/': 'Dashboard',
  '/applications': 'Applications',
  '/services': 'Services',
  '/metrics': 'Metrics',
  '/incidents': 'Incidents',
  '/thresholds': 'Thresholds',
}

export default function Header() {
  const location = useLocation()
  const navigate = useNavigate()
  const { user, logout } = useAuth()

  const title = pageTitles[location.pathname] ?? 'Dashboard'

  function handleLogout() {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <header className="topbar">
      <div>
        <p className="breadcrumb">Workspace / {title}</p>
        <h1>{title}</h1>
      </div>

      <div className="header-actions">
        <span className="environment-label">
          <span className="status-dot" />
          Development
        </span>

        <span className="header-email">{user?.email}</span>

        <button
          type="button"
          className="logout-button"
          onClick={handleLogout}
        >
          Sign out
        </button>
      </div>
    </header>
  )
}
