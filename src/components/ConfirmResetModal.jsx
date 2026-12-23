import { useEffect } from 'react';
import { RotateCcw, X } from 'lucide-react';

/**
 * Confirmation dialog guarding the Reset Node Positions action so users
 * don't accidentally undo careful manual layout adjustments.
 */
export default function ConfirmResetModal({ open, nodeCount, onCancel, onConfirm }) {
  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        onCancel();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reset-modal-title"
      onClick={onCancel}
    >
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <header className="modal-header">
          <div className="modal-title-row">
            <RotateCcw size={16} className="modal-accent-icon" aria-hidden="true" />
            <h2 id="reset-modal-title" className="modal-title">
              Reset Node Positions?
            </h2>
          </div>
          <button
            type="button"
            className="icon-close-btn"
            onClick={onCancel}
            aria-label="Cancel reset"
          >
            <X size={16} />
          </button>
        </header>

        <p className="modal-body-text">
          This will return all <strong>{nodeCount}</strong> nodes (including any
          manually dragged nodes) to their original default layout positions and
          save the updated layout to IndexedDB.
        </p>

        <p className="modal-safe-note">
          Your node titles, notes, connections, sources, and custom items will{' '}
          <strong>not</strong> be deleted or overwritten. The central Personal
          Brain node remains fixed.
        </p>

        <footer className="modal-actions">
          <button type="button" className="panel-action-btn" onClick={onCancel}>
            Cancel
          </button>
          <button type="button" className="primary-btn" onClick={onConfirm}>
            <RotateCcw size={14} aria-hidden="true" />
            Reset Positions
          </button>
        </footer>
      </div>
    </div>
  );
}
