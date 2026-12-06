import { useCallback } from 'react';
import { NavLink } from 'react-router-dom';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: 'bi-grid-1x2-fill', end: true },
  { to: '/events', label: 'All Events', icon: 'bi-calendar3-week', end: true },
  { to: '/events/new', label: 'Create Event', icon: 'bi-plus-circle', end: false },
];

function Sidebar({ isOpen, onClose, healthStatus }) {
  const handleNavClick = useCallback(() => {
    onClose();
  }, [onClose]);

  const getLinkClassName = useCallback(
    ({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`,
    []
  );

  const isDbConnected = healthStatus?.database === 'connected';
  const isApiOnline = healthStatus?.status === 'ok';

  return (
    <>
      {isOpen && <div className="sidebar-backdrop d-lg-none" onClick={onClose} aria-hidden="true" />}

      <aside className={`app-sidebar ${isOpen ? 'open' : ''}`} aria-label="Sidebar Navigation">
        <div className="sidebar-brand">
          <div className="d-flex align-items-center gap-2">
            <span className="brand-mark">
              <i className="bi bi-calendar2-event" />
            </span>
            <div>
              <div className="fw-bold text-white lh-sm">Evento</div>
              <small className="text-secondary" style={{ fontSize: '0.72rem' }}>
                Event Manager
              </small>
            </div>
          </div>
          <button
            type="button"
            className="btn btn-sm btn-link text-light d-lg-none p-0"
            onClick={onClose}
            aria-label="Close sidebar"
          >
            <i className="bi bi-x-lg fs-5" />
          </button>
        </div>

        <nav className="sidebar-nav">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={getLinkClassName}
              onClick={handleNavClick}
            >
              <i className={`bi ${item.icon}`} />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="d-flex align-items-center justify-content-between mb-1">
            <span className="text-secondary">Backend API</span>
            <span className={`badge ${isApiOnline ? 'text-bg-success' : 'text-bg-danger'}`}>
              {isApiOnline ? 'Online' : 'Offline'}
            </span>
          </div>
          <div className="d-flex align-items-center justify-content-between">
            <span className="text-secondary">MongoDB Atlas</span>
            <span className={`badge ${isDbConnected ? 'text-bg-success' : 'text-bg-warning'}`}>
              {healthStatus?.database || 'Checking...'}
            </span>
          </div>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
