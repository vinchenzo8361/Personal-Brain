import { RotateCcw, X } from 'lucide-react';

/**
 * Recoverable deletion toast allowing instant Undo back into IndexedDB.
 */
export default function UndoToast({ undoEntry, onUndo, onDismiss }) {
  if (!undoEntry) return null;

  return (
    <div className="undo-toast" role="status" aria-live="polite">
      <span className="undo-toast-text">
        Deleted <strong>{undoEntry.label}</strong>
      </span>
      <button type="button" className="undo-toast-btn" onClick={onUndo}>
        <RotateCcw size={13} aria-hidden="true" />
        Undo
      </button>
      <button
        type="button"
        className="icon-close-btn"
        onClick={onDismiss}
        aria-label="Dismiss notification"
      >
        <X size={14} />
      </button>
    </div>
  );
}
