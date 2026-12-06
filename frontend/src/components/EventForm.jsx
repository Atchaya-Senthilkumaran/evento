import { useState, useEffect, useCallback } from 'react';
import { toDateTimeLocalInput } from '../utils/formatters';

const DEFAULT_VALUES = {
  name: '',
  description: '',
  dateTime: '',
  venue: '',
  organizer: '',
  maxParticipants: '',
  status: 'upcoming',
};

function EventForm({
  initialData = null,
  onSubmit,
  onCancel,
  submitLabel = 'Save Event',
  isSubmitting = false,
  serverError = '',
}) {
  const [formData, setFormData] = useState(DEFAULT_VALUES);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (initialData) {
      setFormData({
        name: initialData.name || '',
        description: initialData.description || '',
        dateTime: toDateTimeLocalInput(initialData.dateTime),
        venue: initialData.venue || '',
        organizer: initialData.organizer || '',
        maxParticipants:
          initialData.maxParticipants !== undefined ? String(initialData.maxParticipants) : '',
        status: initialData.status || 'upcoming',
      });
    } else {
      setFormData(DEFAULT_VALUES);
    }
    setErrors({});
  }, [initialData]);

  const handleFieldChange = useCallback((event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => {
      if (!prev[name]) return prev;
      const next = { ...prev };
      delete next[name];
      return next;
    });
  }, []);

  const validateForm = useCallback((values) => {
    const nextErrors = {};

    if (!values.name.trim() || values.name.trim().length < 3) {
      nextErrors.name = 'Event name must be at least 3 characters.';
    }
    if (!values.description.trim() || values.description.trim().length < 10) {
      nextErrors.description = 'Description must be at least 10 characters.';
    }
    if (!values.dateTime) {
      nextErrors.dateTime = 'Please choose a date and time.';
    }
    if (!values.venue.trim() || values.venue.trim().length < 2) {
      nextErrors.venue = 'Venue must be at least 2 characters.';
    }
    if (!values.organizer.trim() || values.organizer.trim().length < 2) {
      nextErrors.organizer = 'Organizer name must be at least 2 characters.';
    }

    const participants = Number(values.maxParticipants);
    if (!values.maxParticipants || !Number.isInteger(participants) || participants < 1) {
      nextErrors.maxParticipants = 'Maximum participants must be a whole number of at least 1.';
    }

    if (!['upcoming', 'completed', 'cancelled'].includes(values.status)) {
      nextErrors.status = 'Please select a valid event status.';
    }

    return nextErrors;
  }, []);

  const handleSubmit = useCallback(
    async (event) => {
      event.preventDefault();
      const validationErrors = validateForm(formData);
      if (Object.keys(validationErrors).length > 0) {
        setErrors(validationErrors);
        return;
      }

      const payload = {
        name: formData.name.trim(),
        description: formData.description.trim(),
        dateTime: new Date(formData.dateTime).toISOString(),
        venue: formData.venue.trim(),
        organizer: formData.organizer.trim(),
        maxParticipants: Number(formData.maxParticipants),
        status: formData.status,
      };

      await onSubmit(payload);
    },
    [formData, validateForm, onSubmit]
  );

  return (
    <form onSubmit={handleSubmit} noValidate>
      {serverError && (
        <div className="alert alert-danger d-flex align-items-center gap-2" role="alert">
          <i className="bi bi-exclamation-triangle-fill" />
          <span>{serverError}</span>
        </div>
      )}

      <div className="row g-3">
        <div className="col-12">
          <label htmlFor="event-name" className="form-label fw-medium">
            Event Name <span className="text-danger">*</span>
          </label>
          <input
            id="event-name"
            name="name"
            type="text"
            className={`form-control ${errors.name ? 'is-invalid' : ''}`}
            placeholder="e.g., Annual Tech Summit 2026"
            value={formData.name}
            onChange={handleFieldChange}
            disabled={isSubmitting}
          />
          {errors.name && <div className="invalid-feedback">{errors.name}</div>}
        </div>

        <div className="col-12">
          <label htmlFor="event-description" className="form-label fw-medium">
            Description <span className="text-danger">*</span>
          </label>
          <textarea
            id="event-description"
            name="description"
            rows={4}
            className={`form-control ${errors.description ? 'is-invalid' : ''}`}
            placeholder="Describe the agenda, speakers, and what attendees can expect..."
            value={formData.description}
            onChange={handleFieldChange}
            disabled={isSubmitting}
          />
          {errors.description && <div className="invalid-feedback">{errors.description}</div>}
        </div>

        <div className="col-md-6">
          <label htmlFor="event-datetime" className="form-label fw-medium">
            Date &amp; Time <span className="text-danger">*</span>
          </label>
          <input
            id="event-datetime"
            name="dateTime"
            type="datetime-local"
            className={`form-control ${errors.dateTime ? 'is-invalid' : ''}`}
            value={formData.dateTime}
            onChange={handleFieldChange}
            disabled={isSubmitting}
          />
          {errors.dateTime && <div className="invalid-feedback">{errors.dateTime}</div>}
        </div>

        <div className="col-md-6">
          <label htmlFor="event-status" className="form-label fw-medium">
            Event Status <span className="text-danger">*</span>
          </label>
          <select
            id="event-status"
            name="status"
            className={`form-select ${errors.status ? 'is-invalid' : ''}`}
            value={formData.status}
            onChange={handleFieldChange}
            disabled={isSubmitting}
          >
            <option value="upcoming">Upcoming</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
          {errors.status && <div className="invalid-feedback">{errors.status}</div>}
        </div>

        <div className="col-md-6">
          <label htmlFor="event-venue" className="form-label fw-medium">
            Venue <span className="text-danger">*</span>
          </label>
          <input
            id="event-venue"
            name="venue"
            type="text"
            className={`form-control ${errors.venue ? 'is-invalid' : ''}`}
            placeholder="e.g., Grand Convention Hall, Room B"
            value={formData.venue}
            onChange={handleFieldChange}
            disabled={isSubmitting}
          />
          {errors.venue && <div className="invalid-feedback">{errors.venue}</div>}
        </div>

        <div className="col-md-6">
          <label htmlFor="event-organizer" className="form-label fw-medium">
            Organizer Name <span className="text-danger">*</span>
          </label>
          <input
            id="event-organizer"
            name="organizer"
            type="text"
            className={`form-control ${errors.organizer ? 'is-invalid' : ''}`}
            placeholder="e.g., Alex Morgan"
            value={formData.organizer}
            onChange={handleFieldChange}
            disabled={isSubmitting}
          />
          {errors.organizer && <div className="invalid-feedback">{errors.organizer}</div>}
        </div>

        <div className="col-md-6">
          <label htmlFor="event-participants" className="form-label fw-medium">
            Maximum Participants <span className="text-danger">*</span>
          </label>
          <input
            id="event-participants"
            name="maxParticipants"
            type="number"
            min="1"
            step="1"
            className={`form-control ${errors.maxParticipants ? 'is-invalid' : ''}`}
            placeholder="e.g., 150"
            value={formData.maxParticipants}
            onChange={handleFieldChange}
            disabled={isSubmitting}
          />
          {errors.maxParticipants && (
            <div className="invalid-feedback">{errors.maxParticipants}</div>
          )}
        </div>
      </div>

      <div className="d-flex flex-wrap justify-content-end gap-2 mt-4 pt-3 border-top">
        <button
          type="button"
          className="btn btn-outline-secondary px-4"
          onClick={onCancel}
          disabled={isSubmitting}
        >
          Cancel
        </button>
        <button type="submit" className="btn btn-primary px-4" disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <span className="spinner-border spinner-border-sm me-2" role="status" />
              Saving...
            </>
          ) : (
            submitLabel
          )}
        </button>
      </div>
    </form>
  );
}

export default EventForm;
