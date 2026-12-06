import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import StatCard from '../components/StatCard';
import StatusBadge from '../components/StatusBadge';
import { fetchEventStats, extractErrorMessage } from '../services/api';
import { formatDateTime } from '../utils/formatters';

function DashboardPage() {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadStats = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchEventStats();
      setStats(data);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load dashboard statistics.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  const handleGoToEvents = useCallback(
    (statusFilter) => {
      navigate(statusFilter ? `/events?status=${statusFilter}` : '/events');
    },
    [navigate]
  );

  const handleCreateClick = useCallback(() => {
    navigate('/events/new');
  }, [navigate]);

  const handleViewAllUpcoming = useCallback(() => {
    handleGoToEvents('upcoming');
  }, [handleGoToEvents]);

  const handleViewAllCompleted = useCallback(() => {
    handleGoToEvents('completed');
  }, [handleGoToEvents]);

  const upcomingRate =
    stats && stats.totalEvents > 0
      ? Math.round((stats.upcomingEvents / stats.totalEvents) * 100)
      : 0;

  return (
    <div>
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
        <div>
          <h1 className="h3 fw-bold mb-1">Dashboard</h1>
          <p className="text-secondary mb-0">
            Overview of your scheduled, completed, and cancelled events.
          </p>
        </div>
        <div className="d-flex gap-2">
          <button
            type="button"
            className="btn btn-outline-secondary"
            onClick={loadStats}
            disabled={loading}
          >
            <i className="bi bi-arrow-clockwise me-1" /> Refresh
          </button>
          <button type="button" className="btn btn-primary" onClick={handleCreateClick}>
            <i className="bi bi-plus-lg me-1" /> Create Event
          </button>
        </div>
      </div>

      {error && (
        <div className="alert alert-danger d-flex align-items-center justify-content-between" role="alert">
          <div className="d-flex align-items-center gap-2">
            <i className="bi bi-exclamation-circle-fill" />
            <span>{error}</span>
          </div>
          <button type="button" className="btn btn-sm btn-outline-danger" onClick={loadStats}>
            Retry
          </button>
        </div>
      )}

      {loading && !stats ? (
        <div className="surface-card p-5 text-center">
          <div className="spinner-border text-primary mb-2" role="status" />
          <p className="text-secondary mb-0">Loading event statistics...</p>
        </div>
      ) : (
        <>
          <div className="row g-3 mb-4">
            <div className="col-sm-6 col-xl-3">
              <StatCard
                title="Total Events"
                value={stats?.totalEvents ?? 0}
                subtitle="All tracked events"
                icon="bi-calendar2-range"
                iconBg="#eef2ff"
                iconColor="#4f46e5"
              />
            </div>
            <div className="col-sm-6 col-xl-3">
              <StatCard
                title="Upcoming Events"
                value={stats?.upcomingEvents ?? 0}
                subtitle={`${upcomingRate}% of total events`}
                icon="bi-calendar-event"
                iconBg="#e0f2fe"
                iconColor="#0284c7"
              />
            </div>
            <div className="col-sm-6 col-xl-3">
              <StatCard
                title="Completed Events"
                value={stats?.completedEvents ?? 0}
                subtitle={`${stats?.completionRate ?? 0}% completion rate`}
                icon="bi-check2-circle"
                iconBg="#ecfdf5"
                iconColor="#059669"
              />
            </div>
            <div className="col-sm-6 col-xl-3">
              <StatCard
                title="Cancelled Events"
                value={stats?.cancelledEvents ?? 0}
                subtitle="Marked as cancelled"
                icon="bi-x-circle"
                iconBg="#fef2f2"
                iconColor="#dc2626"
              />
            </div>
          </div>

          <div className="surface-card p-4 mb-4">
            <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
              <h2 className="h5 fw-bold mb-0">Event Statistics</h2>
              <Link to="/events" className="btn btn-sm btn-outline-primary">
                Manage All Events
              </Link>
            </div>

            <div className="row g-4 align-items-center">
              <div className="col-md-6">
                <div className="mb-3">
                  <div className="d-flex justify-content-between small fw-medium mb-1">
                    <span>Upcoming</span>
                    <span>
                      {stats?.upcomingEvents ?? 0} / {stats?.totalEvents ?? 0}
                    </span>
                  </div>
                  <div className="progress" style={{ height: '8px' }}>
                    <div
                      className="progress-bar bg-primary"
                      role="progressbar"
                      style={{ width: `${upcomingRate}%` }}
                      aria-valuenow={upcomingRate}
                      aria-valuemin="0"
                      aria-valuemax="100"
                    />
                  </div>
                </div>

                <div>
                  <div className="d-flex justify-content-between small fw-medium mb-1">
                    <span>Completed</span>
                    <span>
                      {stats?.completedEvents ?? 0} / {stats?.totalEvents ?? 0}
                    </span>
                  </div>
                  <div className="progress" style={{ height: '8px' }}>
                    <div
                      className="progress-bar bg-success"
                      role="progressbar"
                      style={{ width: `${stats?.completionRate ?? 0}%` }}
                      aria-valuenow={stats?.completionRate ?? 0}
                      aria-valuemin="0"
                      aria-valuemax="100"
                    />
                  </div>
                </div>
              </div>

              <div className="col-md-6">
                <div className="row g-3">
                  <div className="col-6">
                    <div className="p-3 rounded-3 bg-light">
                      <div className="text-secondary small">Total Capacity</div>
                      <div className="h5 fw-bold mb-0">
                        {(stats?.totalCapacity ?? 0).toLocaleString()}
                      </div>
                    </div>
                  </div>
                  <div className="col-6">
                    <div className="p-3 rounded-3 bg-light">
                      <div className="text-secondary small">Upcoming Capacity</div>
                      <div className="h5 fw-bold mb-0">
                        {(stats?.upcomingCapacity ?? 0).toLocaleString()}
                      </div>
                    </div>
                  </div>
                  <div className="col-6">
                    <div className="p-3 rounded-3 bg-light">
                      <div className="text-secondary small">Avg. Participants</div>
                      <div className="h5 fw-bold mb-0">
                        {(stats?.avgParticipants ?? 0).toLocaleString()}
                      </div>
                    </div>
                  </div>
                  <div className="col-6">
                    <div className="p-3 rounded-3 bg-light">
                      <div className="text-secondary small">Completion Rate</div>
                      <div className="h5 fw-bold mb-0">{stats?.completionRate ?? 0}%</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="row g-4">
            <div className="col-lg-6">
              <div className="surface-card h-100">
                <div className="p-3 px-4 border-bottom d-flex align-items-center justify-content-between">
                  <h2 className="h6 fw-bold mb-0">Upcoming Events</h2>
                  <button
                    type="button"
                    className="btn btn-sm btn-link text-decoration-none p-0"
                    onClick={handleViewAllUpcoming}
                  >
                    View all
                  </button>
                </div>
                <div className="p-3 px-4">
                  {stats?.upcomingHighlights?.length > 0 ? (
                    <div className="list-group list-group-flush">
                      {stats.upcomingHighlights.map((item) => (
                        <div
                          key={item._id}
                          className="list-group-item px-0 py-3 d-flex justify-content-between align-items-start gap-3"
                        >
                          <div className="min-w-0">
                            <Link
                              to={`/events/${item._id}/edit`}
                              className="fw-semibold text-dark text-decoration-none d-block text-truncate"
                            >
                              {item.name}
                            </Link>
                            <div className="text-secondary small mt-1">
                              <i className="bi bi-clock me-1" />
                              {formatDateTime(item.dateTime)} &middot;{' '}
                              <i className="bi bi-geo-alt me-1" />
                              {item.venue}
                            </div>
                          </div>
                          <StatusBadge status={item.status} />
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-4 text-secondary">
                      <i className="bi bi-calendar-plus fs-3 d-block mb-2" />
                      <p className="mb-2 small">No upcoming events scheduled yet.</p>
                      <Link to="/events/new" className="btn btn-sm btn-primary">
                        Create Event
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="col-lg-6">
              <div className="surface-card h-100">
                <div className="p-3 px-4 border-bottom d-flex align-items-center justify-content-between">
                  <h2 className="h6 fw-bold mb-0">Completed Events</h2>
                  <button
                    type="button"
                    className="btn btn-sm btn-link text-decoration-none p-0"
                    onClick={handleViewAllCompleted}
                  >
                    View all
                  </button>
                </div>
                <div className="p-3 px-4">
                  {stats?.recentCompleted?.length > 0 ? (
                    <div className="list-group list-group-flush">
                      {stats.recentCompleted.map((item) => (
                        <div
                          key={item._id}
                          className="list-group-item px-0 py-3 d-flex justify-content-between align-items-start gap-3"
                        >
                          <div className="min-w-0">
                            <Link
                              to={`/events/${item._id}/edit`}
                              className="fw-semibold text-dark text-decoration-none d-block text-truncate"
                            >
                              {item.name}
                            </Link>
                            <div className="text-secondary small mt-1">
                              <i className="bi bi-clock me-1" />
                              {formatDateTime(item.dateTime)} &middot;{' '}
                              <i className="bi bi-person me-1" />
                              {item.organizer}
                            </div>
                          </div>
                          <StatusBadge status={item.status} />
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-4 text-secondary">
                      <i className="bi bi-check2-all fs-3 d-block mb-2" />
                      <p className="mb-0 small">No completed events recorded yet.</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default DashboardPage;
