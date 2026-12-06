import { useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import EventForm from '../components/EventForm';
import { createEvent, extractErrorMessage } from '../services/api';

function CreateEventPage({ onNotify }) {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');

  const handleCreate = useCallback(
    async (payload) => {
      setIsSubmitting(true);
      setServerError('');
      try {
        const created = await createEvent(payload);
        onNotify?.(`"${created.name}" created successfully!`, 'success');
        navigate('/events');
      } catch (err) {
        setServerError(extractErrorMessage(err, 'Failed to create event.'));
      } finally {
        setIsSubmitting(false);
      }
    },
    [navigate, onNotify]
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
        <h1 className="h3 fw-bold mb-1">Create New Event</h1>
        <p className="text-secondary mb-0">
          Fill in the details below to schedule and publish a new eventtt.
        </p>
      </div>

      <div className="surface-card p-4">
        <EventForm
          onSubmit={handleCreate}
          onCancel={handleCancel}
          submitLabel="Create Event"
          isSubmitting={isSubmitting}
          serverError={serverError}
        />
      </div>
    </div>
  );
}

export default CreateEventPage;
