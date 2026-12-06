import { useState, useEffect, useCallback } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import DashboardPage from './pages/DashboardPage';
import EventsPage from './pages/EventsPage';
import CreateEventPage from './pages/CreateEventPage';
import EditEventPage from './pages/EditEventPage';
import { getHealthStatus } from './services/api';

function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [healthStatus, setHealthStatus] = useState(null);
  const [notification, setNotification] = useState(null);

  const checkBackendHealth = useCallback(async () => {
    try {
      const data = await getHealthStatus();
      setHealthStatus(data);
    } catch {
      setHealthStatus({ status: 'offline', database: 'disconnected' });
    }
  }, []);

  useEffect(() => {
    checkBackendHealth();
    const interval = setInterval(checkBackendHealth, 30000);
    return () => clearInterval(interval);
  }, [checkBackendHealth]);

  const handleOpenSidebar = useCallback(() => {
    setSidebarOpen(true);
  }, []);

  const handleCloseSidebar = useCallback(() => {
    setSidebarOpen(false);
  }, []);

  const handleNotify = useCallback((message, type = 'success') => {
    setNotification({ id: Date.now(), message, type });
  }, []);

  const handleDismissNotification = useCallback(() => {
    setNotification(null);
  }, []);

  useEffect(() => {
    if (!notification) return undefined;
    const timer = setTimeout(() => {
      setNotification(null);
    }, 4500);
    return () => clearTimeout(timer);
  }, [notification]);

  return (
    <div className="app-shell">
      <Sidebar
        isOpen={sidebarOpen}
        onClose={handleCloseSidebar}
        healthStatus={healthStatus}
      />

      <div className="app-main">
        <header className="mobile-topbar">
          <div className="d-flex align-items-center gap-2">
            <span className="brand-mark" style={{ width: '32px', height: '32px', fontSize: '0.95rem' }}>
              <i className="bi bi-calendar2-event" />
            </span>
            <span className="fw-bold">Evento</span>
          </div>
          <button
            type="button"
            className="btn btn-outline-secondary btn-sm"
            onClick={handleOpenSidebar}
            aria-label="Open navigation menu"
          >
            <i className="bi bi-list fs-5" />
          </button>
        </header>

        <main className="page-container">
          {healthStatus && healthStatus.status === 'ok' && healthStatus.database !== 'connected' && (
            <div className="alert alert-warning d-flex align-items-center gap-2 mb-4" role="alert">
              <i className="bi bi-database-exclamation fs-5" />
              <div>
                <strong>MongoDB Atlas is not connected yet.</strong> Add your{' '}
                <code>MONGODB_URI</code> in <code>backend/.env</code> and restart the backend server.
              </div>
            </div>
          )}

          {notification && (
            <div
              className={`alert alert-${notification.type} alert-dismissible fade show d-flex align-items-center gap-2 mb-4`}
              role="alert"
            >
              <i
                className={`bi ${
                  notification.type === 'success' ? 'bi-check-circle-fill' : 'bi-exclamation-circle-fill'
                }`}
              />
              <span>{notification.message}</span>
              <button
                type="button"
                className="btn-close"
                aria-label="Close"
                onClick={handleDismissNotification}
              />
            </div>
          )}

          <Routes>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/events" element={<EventsPage onNotify={handleNotify} />} />
            <Route path="/events/new" element={<CreateEventPage onNotify={handleNotify} />} />
            <Route path="/events/:id/edit" element={<EditEventPage onNotify={handleNotify} />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

export default App;
