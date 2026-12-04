import { NavLink } from 'react-router-dom'

const navigation = [
  { label: 'Dashboard', path: '/', icon: '▦' },
  { label: 'Applications', path: '/applications', icon: '▣' },
  { label: 'Services', path: '/services', icon: '◈' },
  { label: 'Metrics', path: '/metrics', icon: '⌁' },
  { label: 'Incidents', path: '/incidents', icon: '⚑' },
  { label: 'Thresholds', path: '/thresholds', icon: '⌘' },
]

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="brand-icon">M</div>
        <div>
          <h2>Monitor</h2>
          <span>Incident platform</span>
        </div>
      </div>

      <div className="sidebar-section-label">WORKSPACE</div>

      <nav className="sidebar-nav">
        {navigation.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/'}
            className={({ isActive }) =>
              `nav-link ${isActive ? 'active' : ''}`
            }
          >
            <span className="nav-icon">{item.icon}</span>
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="status-dot" />
        <span>Monitoring platform</span>
      </div>
    </aside>
  )
}