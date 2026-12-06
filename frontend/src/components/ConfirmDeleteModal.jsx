import { useCallback } from 'react';

function ConfirmDeleteModal({ event, isDeleting, onCancel, onConfirm }) {
  const handlePanelClick = useCallback((e) => {
    e.stopPropagation();
  }, []);

  if (!event) return null;

  return (
    <div
      className="modal-backdrop-custom"
      onClick={onCancel}
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-modal-title"
    >
      <div className="modal-panel p-4" style={{ maxWidth: '440px' }} onClick={handlePanelClick}>
        <div className="d-flex align-items-center gap-3 mb-3">
          <div
            className="stat-icon-box"
            style={{ backgroundColor: '#fef2f2', color: '#dc2626' }}
          >
            <i className="bi bi-exclamation-triangle" />
          </div>
          <div>
            <h5 id="delete-modal-title" className="fw-bold mb-0">
              Delete Event
            </h5>
            <small className="text-secondary">This action cannot be undone</small>
          </div>
        </div>

        <p className="text-secondary mb-4">
          Are you sure you want to permanently delete{' '}
          <strong className="text-dark">{event.name}</strong>?
        </p>

        <div className="d-flex justify-content-end gap-2">
          <button
            type="button"
            className="btn btn-outline-secondary"
            onClick={onCancel}
            disabled={isDeleting}
          >
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-danger"
            onClick={onConfirm}
            disabled={isDeleting}
          >
            {isDeleting ? (
              <>
                <span className="spinner-border spinner-border-sm me-2" role="status" />
                Deleting...
              </>
            ) : (
              'Delete Event'
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ConfirmDeleteModal;
