import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, Trash2, X } from 'lucide-react';

/**
 * Safe deletion confirmation dialog.
 *
 * Explains exact consequences before deleting any node or topic:
 * - For topics/subtopics with child nodes, offers all 3 safe options:
 *   1. Delete topic only & preserve contents (recommended)
 *   2. Move contents to another topic/subtopic
 *   3. Delete topic and all descendant contents
 * - For individual nodes, explains how many connections will be removed.
 */
export default function ConfirmDeleteModal({
  node,
  nodes,
  connections,
  onCancel,
  onConfirm,
}) {
  const [strategy, setStrategy] = useState('preserve');
  const [moveTargetId, setMoveTargetId] = useState('node-central');

  useEffect(() => {
    setStrategy('preserve');
    setMoveTargetId(node?.parentTopicId || 'node-central');
  }, [node?.id, node?.parentTopicId]);

  useEffect(() => {
    if (!node) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        onCancel();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [node, onCancel]);

  const impact = useMemo(() => {
    if (!node) return null;

    const childrenByParent = new Map();
    for (const n of nodes) {
      if (!n.parentTopicId) continue;
      const list = childrenByParent.get(n.parentTopicId) || [];
      list.push(n);
      childrenByParent.set(n.parentTopicId, list);
    }

    const directChildren = childrenByParent.get(node.id) || [];
    const descendantIds = new Set();
    const queue = [...directChildren];
    while (queue.length > 0) {
      const cur = queue.shift();
      if (!cur || descendantIds.has(cur.id)) continue;
      descendantIds.add(cur.id);
      for (const kid of childrenByParent.get(cur.id) || []) {
        if (!descendantIds.has(kid.id)) queue.push(kid);
      }
    }

    const affectedConns = connections.filter(
      (c) => c.sourceId === node.id || c.targetId === node.id
    );
    const moveOptions = nodes.filter(
      (n) =>
        (n.type === 'central' || n.type === 'topic' || n.type === 'subtopic') &&
        n.id !== node.id &&
        !descendantIds.has(n.id)
    );

    const parentNode = nodes.find((n) => n.id === node.parentTopicId);

    return {
      directChildren,
      descendantCount: descendantIds.size,
      affectedConnsCount: affectedConns.length,
      moveOptions,
      parentTitle: parentNode?.title || 'Personal Brain',
    };
  }, [node, nodes, connections]);

  if (!node || !impact) return null;

  const hasChildren = impact.directChildren.length > 0;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-modal-title"
      onClick={onCancel}
    >
      <div className="modal-card modal-wide" onClick={(e) => e.stopPropagation()}>
        <header className="modal-header">
          <div className="modal-title-row">
            <AlertTriangle size={17} className="modal-danger-icon" aria-hidden="true" />
            <h2 id="delete-modal-title" className="modal-title">
              Delete “{node.title}”?
            </h2>
          </div>
          <button
            type="button"
            className="icon-close-btn"
            onClick={onCancel}
            aria-label="Cancel deletion"
          >
            <X size={16} />
          </button>
        </header>

        <p className="modal-body-text">
          {hasChildren ? (
            <>
              This item contains{' '}
              <strong>{impact.directChildren.length}</strong> direct{' '}
              {impact.directChildren.length === 1 ? 'child' : 'children'} (
              <strong>{impact.descendantCount}</strong> total nested items) and{' '}
              <strong>{impact.affectedConnsCount}</strong> direct{' '}
              {impact.affectedConnsCount === 1 ? 'connection' : 'connections'}.
              Choose the safest option:
            </>
          ) : (
            <>
              Removing this node will also remove{' '}
              <strong>{impact.affectedConnsCount}</strong>{' '}
              {impact.affectedConnsCount === 1 ? 'connection' : 'connections'}{' '}
              attached to it. You can undo this action immediately after deleting.
            </>
          )}
        </p>

        {hasChildren && (
          <fieldset className="delete-options">
            <legend className="sr-only">How to handle child items</legend>

            <label className={`delete-option ${strategy === 'preserve' ? 'is-selected' : ''}`}>
              <input
                type="radio"
                name="delete-strategy"
                value="preserve"
                checked={strategy === 'preserve'}
                onChange={() => setStrategy('preserve')}
              />
              <div>
                <strong>Delete only this item &amp; preserve contents</strong>
                <span className="delete-rec">Recommended</span>
                <p>
                  Re-attaches direct items under <em>{impact.parentTitle}</em> so
                  no knowledge is lost.
                </p>
              </div>
            </label>

            <label className={`delete-option ${strategy === 'move' ? 'is-selected' : ''}`}>
              <input
                type="radio"
                name="delete-strategy"
                value="move"
                checked={strategy === 'move'}
                onChange={() => setStrategy('move')}
              />
              <div className="delete-option-body">
                <strong>Move contents to another topic or subtopic</strong>
                <select
                  className="editor-select"
                  value={moveTargetId}
                  onChange={(e) => {
                    setStrategy('move');
                    setMoveTargetId(e.target.value);
                  }}
                >
                  {impact.moveOptions.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.title} ({opt.type})
                    </option>
                  ))}
                </select>
              </div>
            </label>

            <label className={`delete-option is-danger ${strategy === 'cascade' ? 'is-selected' : ''}`}>
              <input
                type="radio"
                name="delete-strategy"
                value="cascade"
                checked={strategy === 'cascade'}
                onChange={() => setStrategy('cascade')}
              />
              <div>
                <strong>Delete this item and all {impact.descendantCount} contents</strong>
                <p>
                  Removes the entire branch and its attached connections (still
                  recoverable via Undo right afterward).
                </p>
              </div>
            </label>
          </fieldset>
        )}

        <footer className="modal-actions">
          <button type="button" className="panel-action-btn" onClick={onCancel}>
            Cancel
          </button>
          <button
            type="button"
            className="danger-btn"
            onClick={() => onConfirm(node.id, hasChildren ? strategy : 'cascade', moveTargetId)}
          >
            <Trash2 size={14} aria-hidden="true" />
            {hasChildren && strategy === 'cascade'
              ? `Delete All (${impact.descendantCount + 1})`
              : 'Confirm Delete'}
          </button>
        </footer>
      </div>
    </div>
  );
}
