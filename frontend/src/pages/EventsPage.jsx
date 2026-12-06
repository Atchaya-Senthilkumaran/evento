import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import StatusBadge from '../components/StatusBadge';
import EventDetailModal from '../components/EventDetailModal';
import ConfirmDeleteModal from '../components/ConfirmDeleteModal';
import { fetchEvents, deleteEvent, extractErrorMessage } from '../services/api';
import { STATUS_OPTIONS, formatDateTime } from '../utils/formatters';

function EventsPage({ onNotify }) {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialStatus = searchParams.get('status') || 'all';
  const [events, setEvents] = useState([]);
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState(
    STATUS_OPTIONS.some((opt) => opt.value === initialStatus) ? initialStatus : 'all'
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [eventToDelete, setEventToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Debounce search input to avoid excessive API requests while typing
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput);
    }, 250);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const loadEvents = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchEvents({
        search: debouncedSearch,
        status: statusFilter,
      });
      setEvents(data);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to fetch events.'));
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, statusFilter]);

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  const handleSearchChange = useCallback((e) => {
    setSearchInput(e.target.value);
  }, []);

  const handleClearSearch = useCallback(() => {
    setSearchInput('');
    setDebouncedSearch('');
  }, []);

  const handleStatusChange = useCallback(
    (statusValue) => {
      setStatusFilter(statusValue);
      if (statusValue === 'all') {
        setSearchParams({});
      } else {
        setSearchParams({ status: statusValue });
      }
    },
    [setSearchParams]
  );

  const handleCreateClick = useCallback(() => {
    navigate('/events/new');
  }, [navigate]);

  const handleOpenDetails = useCallback((eventItem) => {
    setSelectedEvent(eventItem);
  }, []);

  const handleCloseDetails = useCallback(() => {
    setSelectedEvent(null);
  }, []);

  const handleEditEvent = useCallback(
    (eventId) => {
      setSelectedEvent(null);
      navigate(`/events/${eventId}/edit`);
    },
    [navigate]
  );

  const handleRequestDelete = useCallback((eventItem) => {
    setSelectedEvent(null);
    setEventToDelete(eventItem);
  }, []);

  const handleCancelDelete = useCallback(() => {
    if (!isDeleting) {
      setEventToDelete(null);
    }
  }, [isDeleting]);

  const handleConfirmDelete = useCallback(async () => {
    if (!eventToDelete) return;
    setIsDeleting(true);
    try {
      await deleteEvent(eventToDelete._id);
      setEvents((prev) => prev.filter((item) => item._id !== eventToDelete._id));
      onNotify?.(`"${eventToDelete.name}" has been deleted.`, 'success');
      setEventToDelete(null);
    } catch (err) {
      onNotify?.(extractErrorMessage(err, 'Failed to delete event.'), 'danger');
    } finally {
      setIsDeleting(false);
    }
  }, [eventToDelete, onNotify]);

  const handleResetFilters = useCallback(() => {
    setSearchInput('');
    setDebouncedSearch('');
    handleStatusChange('all');
  }, [handleStatusChange]);

  return (
    <div>
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
        <div>
          <h1 className="h3 fw-bold mb-1">Events</h1>
          <p className="text-secondary mb-0">
            Browse, search, filter, and manage all your events.
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={handleCreateClick}>
          <i className="bi bi-plus-lg me-1" /> Create Event
        </button>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="surface-card p-3 mb-4">
        <div className="row g-3 align-items-center">
          <div className="col-lg-5">
            <div className="input-group">
              <span className="input-group-text bg-white border-end-0 text-secondary">
                <i className="bi bi-search" />
              </span>
              <input
                type="text"
                className="form-control border-start-0"
                placeholder="Search events by name..."
                aria-label="Search events by name"
                value={searchInput}
                onChange={handleSearchChange}
              />
              {searchInput && (
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={handleClearSearch}
                  aria-label="Clear search"
                >
                  <i className="bi bi-x-lg" />
                </button>
              )}
            </div>
          </div>

          <div className="col-lg-7">
            <div className="d-flex flex-wrap align-items-center justify-content-lg-end gap-2">
              {STATUS_OPTIONS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  className={`btn btn-sm ${
                    statusFilter === option.value ? 'btn-primary' : 'btn-outline-secondary'
                  }`}
                  onClick={() => handleStatusChange(option.value)}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {error && (
        <div className="alert alert-danger d-flex align-items-center justify-content-between" role="alert">
          <div className="d-flex align-items-center gap-2">
            <i className="bi bi-exclamation-circle-fill" />
            <span>{error}</span>
          </div>
          <button type="button" className="btn btn-sm btn-outline-danger" onClick={loadEvents}>
            Retry
          </button>
        </div>
      )}

      {/* Events Table */}
      <div className="surface-card overflow-hidden">
        {loading ? (
          <div className="p-5 text-center">
            <div className="spinner-border text-primary mb-2" role="status" />
            <p className="text-secondary mb-0">Loading events...</p>
          </div>
        ) : events.length === 0 ? (
          <div className="p-5 text-center">
            <i className="bi bi-calendar-x fs-1 text-secondary d-block mb-2" />
            <h2 className="h5 fw-bold mb-1">No events found</h2>
            <p className="text-secondary mb-3">
              {debouncedSearch || statusFilter !== 'all'
                ? 'Try adjusting your search query or status filter.'
                : 'Get started by creating your first event.'}
            </p>
            {debouncedSearch || statusFilter !== 'all' ? (
              <button
                type="button"
                className="btn btn-outline-secondary"
                onClick={handleResetFilters}
              >
                Reset Filters
              </button>
            ) : (
              <Link to="/events/new" className="btn btn-primary">
                <i className="bi bi-plus-lg me-1" /> Create Event
              </Link>
            )}
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table table-modern mb-0">
              <thead>
                <tr>
                  <th>Event Name</th>
                  <th>Date &amp; Time</th>
                  <th>Venue</th>
                  <th>Organizer</th>
                  <th>Max Participants</th>
                  <th>Status</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {events.map((item) => (
                  <tr
                    key={item._id}
                    className="event-row-clickable"
                    onClick={() => handleOpenDetails(item)}
                  >
                    <td>
                      <div className="fw-semibold text-dark">{item.name}</div>
                      <div
                        className="text-secondary small text-truncate"
                        style={{ maxWidth: '240px' }}
                      >
                        {item.description}
                      </div>
                    </td>
                    <td className="text-nowrap">{formatDateTime(item.dateTime)}</td>
                    <td>{item.venue}</td>
                    <td>{item.organizer}</td>
                    <td>{item.maxParticipants.toLocaleString()}</td>
                    <td>
                      <StatusBadge status={item.status} />
                    </td>
                    <td className="text-end text-nowrap" onClick={(e) => e.stopPropagation()}>
                      <div className="btn-group btn-group-sm" role="group" aria-label="Event actions">
                        <button
                          type="button"
                          className="btn btn-outline-secondary"
                          title="View details"
                          onClick={() => handleOpenDetails(item)}
                        >
                          <i className="bi bi-eye" />
                        </button>
                        <button
                          type="button"
                          className="btn btn-outline-primary"
                          title="Edit event"
                          onClick={() => handleEditEvent(item._id)}
                        >
                          <i className="bi bi-pencil" />
                        </button>
                        <button
                          type="button"
                          className="btn btn-outline-danger"
                          title="Delete event"
                          onClick={() => handleRequestDelete(item)}
                        >
                          <i className="bi bi-trash" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <EventDetailModal
        event={selectedEvent}
        onClose={handleCloseDetails}
        onEdit={handleEditEvent}
        onDelete={handleRequestDelete}
      />

      <ConfirmDeleteModal
        event={eventToDelete}
        isDeleting={isDeleting}
        onCancel={handleCancelDelete}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}

export default EventsPage;
