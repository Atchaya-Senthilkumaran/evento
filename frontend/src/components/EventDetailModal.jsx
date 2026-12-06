import { useCallback } from 'react';
import StatusBadge from './StatusBadge';
import { formatDateTime } from '../utils/formatters';

function EventDetailModal({ event, onClose, onEdit, onDelete }) {
  const handlePanelClick = useCallback((e) => {
    e.stopPropagation();
  }, []);

  const handleEditClick = useCallback(() => {
    if (event) onEdit(event._id);
  }, [event, onEdit]);

  const handleDeleteClick = useCallback(() => {
    if (event) onDelete(event);
  }, [event, onDelete]);

  if (!event) return null;

  return (
    <div
      className="modal-backdrop-custom"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="event-detail-title"
    >
      <div className="modal-panel p-4" onClick={handlePanelClick}>
        <div className="d-flex align-items-start justify-content-between gap-3 mb-3">
          <div>
            <StatusBadge status={event.status} />
            <h4 id="event-detail-title" className="fw-bold mt-2 mb-0">
              {event.name}
            </h4>
          </div>
          <button
            type="button"
            className="btn-close"
            onClick={onClose}
            aria-label="Close modal"
          />
        </div>

        <p className="text-secondary mb-4" style={{ whiteSpace: 'pre-line' }}>
          {event.description}
        </p>

        <div className="row g-3 bg-light rounded-3 p-3 mb-4">
          <div className="col-sm-6">
            <div className="text-secondary small mb-1">
              <i className="bi bi-clock me-1" /> Date &amp; Time
            </div>
            <div className="fw-medium">{formatDateTime(event.dateTime)}</div>
          </div>
          <div className="col-sm-6">
            <div className="text-secondary small mb-1">
              <i className="bi bi-geo-alt me-1" /> Venue
            </div>
            <div className="fw-medium">{event.venue}</div>
          </div>
          <div className="col-sm-6">
            <div className="text-secondary small mb-1">
              <i className="bi bi-person me-1" /> Organizer
            </div>
            <div className="fw-medium">{event.organizer}</div>
          </div>
          <div className="col-sm-6">
            <div className="text-secondary small mb-1">
              <i className="bi bi-people me-1" /> Max Participants
            </div>
            <div className="fw-medium">{event.maxParticipants.toLocaleString()}</div>
          </div>
        </div>

        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
          <button type="button" className="btn btn-outline-danger btn-sm" onClick={handleDeleteClick}>
            <i className="bi bi-trash me-1" /> Delete Event
          </button>
          <div className="d-flex gap-2">
            <button type="button" className="btn btn-outline-secondary" onClick={onClose}>
              Close
            </button>
            <button type="button" className="btn btn-primary" onClick={handleEditClick}>
              <i className="bi bi-pencil-square me-1" /> Edit Event
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default EventDetailModal;
