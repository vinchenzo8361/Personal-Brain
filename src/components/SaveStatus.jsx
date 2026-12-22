import { AlertTriangle, CheckCircle2, Loader2, Save } from 'lucide-react';

/**
 * Visible saving indicator and explicit Save / Retry button.
 *
 * Status reflects real IndexedDB transaction results from saveManager.js:
 * - `saved`   -> only shown after database writes succeed
 * - `unsaved` -> changes queued for short auto-save pause or manual save
 * - `saving`  -> IndexedDB write currently in flight
 * - `error`   -> write failed; items remain queued for retry
 */
export default function SaveStatus({ saveState, storagePersistence, onSaveNow }) {
  const { status, pendingCount, lastSavedAt, lastError } = saveState;

  const formattedTime = lastSavedAt
    ? new Date(lastSavedAt).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      })
    : null;

  const persistenceTip =
    storagePersistence === 'granted'
      ? 'Persistent browser storage granted.'
      : storagePersistence === 'denied'
        ? 'Browser did not grant persistent storage — regular JSON backups recommended (Part H).'
        : 'Storage persistence status unavailable — regular JSON backups recommended (Part H).';

  let label = 'Saved';
  let Icon = CheckCircle2;
  let tooltip = formattedTime
    ? `All changes saved locally at ${formattedTime}. ${persistenceTip}`
    : `Stored locally in IndexedDB. ${persistenceTip}`;

  if (status === 'unsaved') {
    label = pendingCount > 1 ? `Unsaved (${pendingCount})` : 'Unsaved changes';
    Icon = Save;
    tooltip = `Changes will auto-save shortly, or click Save now. ${persistenceTip}`;
  } else if (status === 'saving') {
    label = 'Saving...';
    Icon = Loader2;
    tooltip = 'Writing changes to local IndexedDB database...';
  } else if (status === 'error') {
    label = 'Save failed — retry';
    Icon = AlertTriangle;
    tooltip = `${lastError || 'Could not write to IndexedDB.'} Click Retry Save to try again.`;
  }

  return (
    <div className="save-status-group" title={tooltip}>
      <span
        className={`save-indicator is-${status}`}
        role="status"
        aria-live="polite"
      >
        <Icon
          size={13}
          className={status === 'saving' ? 'spin-icon' : undefined}
          aria-hidden="true"
        />
        <span className="save-indicator-text">{label}</span>
      </span>

      <button
        type="button"
        className={`save-btn ${status === 'error' ? 'is-error' : status === 'unsaved' ? 'is-pending' : ''}`}
        onClick={onSaveNow}
        disabled={status === 'saving'}
        aria-label={status === 'error' ? 'Retry saving changes' : 'Save changes now'}
      >
        <Save size={13} aria-hidden="true" />
        <span>{status === 'error' ? 'Retry' : 'Save'}</span>
      </button>
    </div>
  );
}
