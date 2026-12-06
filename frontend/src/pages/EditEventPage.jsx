import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import EventForm from '../components/EventForm';
import { fetchEventById, updateEvent, extractErrorMessage } from '../services/api';

function EditEventPage({ onNotify }) {
  const { id } = useParams();
  const navigate = useNavigate();

  const [eventData, setEventData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');

  const loadEvent = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const data = await fetchEventById(id);
      setEventData(data);
    } catch (err) {
      setLoadError(extractErrorMessage(err, 'Failed to load event details.'));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadEvent();
  }, [loadEvent]);

  const handleUpdate = useCallback(
    async (payload) => {
      setIsSubmitting(true);
      setServerError('');
      try {
        const updated = await updateEvent(id, payload);
        onNotify?.(`"${updated.name}" updated successfully!`, 'success');
        navigate('/events');
      } catch (err) {
        setServerError(extractErrorMessage(err, 'Failed to update event.'));
      } finally {
        setIsSubmitting(false);
      }
    },
    [id, navigate, onNotify]
  );

  const handleCancel = useCallback(() => {
    navigate('/events');
  }, [navigate]);

  return (
    <div style={{ maxWidth: '820px' }} className="mx-auto">
      <div className="mb-4">
        <Link to="/events" className="text-decoration-none text-secondary small d-inline-block mb-2">
          <i className="bi bi-arrow-left me-1" /> Back to Events
        </Link>
        <h1 className="h3 fw-bold mb-1">Edit Event</h1>
        <p className="text-secondary mb-0">
          Update event details, schedule, participant limit, or status.
        </p>
      </div>

      <div className="surface-card p-4">
        {loading ? (
          <div className="text-center py-5">
            <div className="spinner-border text-primary mb-2" role="status" />
            <p className="text-secondary mb-0">Loading event details...</p>
          </div>
        ) : loadError ? (
          <div className="alert alert-danger mb-0 d-flex align-items-center justify-content-between">
            <span>{loadError}</span>
            <Link to="/events" className="btn btn-sm btn-outline-danger">
              Back to Events
            </Link>
          </div>
        ) : (
          <EventForm
            initialData={eventData}
            onSubmit={handleUpdate}
            onCancel={handleCancel}
            submitLabel="Update Event"
            isSubmitting={isSubmitting}
            serverError={serverError}
          />
        )}
      </div>
    </div>
  );
}

export default EditEventPage;
