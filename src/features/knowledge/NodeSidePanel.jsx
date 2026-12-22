import {
  ArrowLeft,
  ArrowRight,
  ExternalLink,
  FileText,
  Lock,
  Maximize2,
  Pencil,
  Check,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { getNodeTypeMeta } from '../../data/nodeTypes.js';
import { getRelationshipMeta } from '../../data/relationshipTypes.js';

/**
 * Wider right-side inspector displaying full node details and connections.
 * Includes direct Title / Description editing wired to IndexedDB auto-save
 * and the manual Save button (full creation & organization arrive in Part C).
 */
export default function NodeSidePanel({
  node,
  nodes,
  connections,
  onClose,
  onSelectNode,
  onUpdateNode,
  onOpenTopic,
}) {
  const [isEditing, setIsEditing] = useState(false);

  // Reset inline editor cleanly whenever the selected node changes
  useEffect(() => {
    setIsEditing(false);
  }, [node?.id]);

  if (!node) return null;

  const meta = getNodeTypeMeta(node.type);
  const nodeById = new Map(nodes.map((n) => [n.id, n]));
  const parentNode = node.parentTopicId ? nodeById.get(node.parentTopicId) : null;

  const childNodes = nodes.filter((n) => n.parentTopicId === node.id);

  const outgoing = connections
    .filter((c) => c.sourceId === node.id)
    .map((conn) => ({ conn, other: nodeById.get(conn.targetId) }))
    .filter((item) => item.other);

  const incoming = connections
    .filter((c) => c.targetId === node.id)
    .map((conn) => ({ conn, other: nodeById.get(conn.sourceId) }))
    .filter((item) => item.other);

  const isCentral = node.type === 'central';

  return (
    <aside className="side-panel" aria-label={`Details for ${node.title}`}>
      <header className="side-panel-header">
        <div className="side-panel-badges">
          <span
            className="type-badge"
            style={{
              borderColor: meta.color,
              color: meta.coreColor,
            }}
          >
            <span
              className="type-badge-dot"
              style={{ backgroundColor: meta.color }}
              aria-hidden="true"
            />
            {meta.label}
          </span>
          {isCentral && (
            <span className="meta-pill">
              <Lock size={11} aria-hidden="true" />
              Fixed Anchor
            </span>
          )}
          {node.isSample && (
            <span className="meta-pill is-subtle">Sample</span>
          )}
        </div>

        <div className="side-panel-actions">
          {!isCentral && (
            <button
              type="button"
              className={`panel-action-btn ${isEditing ? 'is-active' : ''}`}
              onClick={() => setIsEditing((prev) => !prev)}
              title={isEditing ? 'Finish editing' : 'Edit title and content'}
              aria-pressed={isEditing}
            >
              {isEditing ? <Check size={14} aria-hidden="true" /> : <Pencil size={14} aria-hidden="true" />}
              <span>{isEditing ? 'Done' : 'Edit'}</span>
            </button>
          )}
          <button
            type="button"
            className="icon-close-btn"
            onClick={onClose}
            title="Close inspector"
            aria-label="Close panel"
          >
            <X size={16} />
          </button>
        </div>
      </header>

      <div className="side-panel-body">
        {parentNode && (
          <div className="breadcrumb-row">
            <span className="breadcrumb-label">Branch:</span>
            <button
              type="button"
              className="breadcrumb-link"
              onClick={() => onSelectNode(parentNode.id)}
            >
              {parentNode.title}
            </button>
          </div>
        )}

        {isEditing && !isCentral ? (
          <div className="inline-editor">
            <label className="editor-label" htmlFor="node-title-input">
              Title
            </label>
            <input
              id="node-title-input"
              type="text"
              className="editor-input"
              value={node.title}
              onChange={(event) => onUpdateNode(node.id, { title: event.target.value })}
              placeholder="Node title"
            />

            <label className="editor-label" htmlFor="node-content-input">
              Notes / Content
            </label>
            <textarea
              id="node-content-input"
              className="editor-textarea"
              rows={6}
              value={node.content}
              onChange={(event) => onUpdateNode(node.id, { content: event.target.value })}
              placeholder="Write knowledge notes, observations, or details..."
            />

            <p className="editor-hint">
              Changes auto-save to IndexedDB shortly after you pause typing, or
              click Save in the top bar anytime.
            </p>
          </div>
        ) : (
          <>
            <h2 className="panel-title">{node.title}</h2>
            <p className="panel-content">
              {node.content || 'No description added yet.'}
            </p>

            {onOpenTopic && (node.type === 'topic' || node.type === 'subtopic') && (
              <button
                type="button"
                className="open-topic-btn"
                onClick={() => onOpenTopic(node.id)}
              >
                <Maximize2 size={14} aria-hidden="true" />
                <span>
                  Open Full {node.type === 'topic' ? 'Topic' : 'Branch'} View
                </span>
              </button>
            )}
          </>
        )}

        {/* Source metadata block */}
        {node.type === 'source' && node.sourceMeta && (
          <section className="panel-section">
            <h3 className="panel-section-title">Source Details</h3>
            <dl className="meta-list">
              {node.sourceMeta.creator && (
                <>
                  <dt>Creator / Publisher</dt>
                  <dd>{node.sourceMeta.creator}</dd>
                </>
              )}
              {node.sourceMeta.publicationInfo && (
                <>
                  <dt>Publication</dt>
                  <dd>{node.sourceMeta.publicationInfo}</dd>
                </>
              )}
              {node.sourceMeta.url && (
                <>
                  <dt>Link</dt>
                  <dd>
                    <a
                      href={node.sourceMeta.url}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="source-link"
                    >
                      {node.sourceMeta.url}
                      <ExternalLink size={12} aria-hidden="true" />
                    </a>
                  </dd>
                </>
              )}
              {node.sourceMeta.personalNotes && (
                <>
                  <dt>Notes</dt>
                  <dd>{node.sourceMeta.personalNotes}</dd>
                </>
              )}
            </dl>
          </section>
        )}

        {/* Branch children */}
        {childNodes.length > 0 && (
          <section className="panel-section">
            <h3 className="panel-section-title">
              Branching From Here ({childNodes.length})
            </h3>
            <div className="chip-list">
              {childNodes.map((child) => {
                const childMeta = getNodeTypeMeta(child.type);
                return (
                  <button
                    key={child.id}
                    type="button"
                    className="node-chip"
                    onClick={() => onSelectNode(child.id)}
                  >
                    <span
                      className="node-chip-dot"
                      style={{ backgroundColor: childMeta.color }}
                      aria-hidden="true"
                    />
                    {child.title}
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* Outgoing connections */}
        {outgoing.length > 0 && (
          <section className="panel-section">
            <h3 className="panel-section-title">
              Outgoing Connections ({outgoing.length})
            </h3>
            <ul className="connection-list">
              {outgoing.map(({ conn, other }) => {
                const rel = getRelationshipMeta(conn.relationshipType);
                const otherMeta = getNodeTypeMeta(other.type);
                return (
                  <li key={conn.id} className="connection-item">
                    <div className="connection-rel" title={rel.description}>
                      <ArrowRight size={12} aria-hidden="true" />
                      <span>{rel.label}</span>
                    </div>
                    <button
                      type="button"
                      className="connection-target"
                      onClick={() => onSelectNode(other.id)}
                    >
                      <span
                        className="node-chip-dot"
                        style={{ backgroundColor: otherMeta.color }}
                        aria-hidden="true"
                      />
                      <span>{other.title}</span>
                    </button>
                    {conn.note && (
                      <p className="connection-note">{conn.note}</p>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        {/* Incoming connections */}
        {incoming.length > 0 && (
          <section className="panel-section">
            <h3 className="panel-section-title">
              Incoming Connections ({incoming.length})
            </h3>
            <ul className="connection-list">
              {incoming.map(({ conn, other }) => {
                const rel = getRelationshipMeta(conn.relationshipType);
                const otherMeta = getNodeTypeMeta(other.type);
                return (
                  <li key={conn.id} className="connection-item">
                    <div className="connection-rel" title={rel.description}>
                      <ArrowLeft size={12} aria-hidden="true" />
                      <span>{rel.label}</span>
                    </div>
                    <button
                      type="button"
                      className="connection-target"
                      onClick={() => onSelectNode(other.id)}
                    >
                      <span
                        className="node-chip-dot"
                        style={{ backgroundColor: otherMeta.color }}
                        aria-hidden="true"
                      />
                      <span>{other.title}</span>
                    </button>
                    {conn.note && (
                      <p className="connection-note">{conn.note}</p>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        {/* Linked documents slot (schema ready in IndexedDB for Part D) */}
        <section className="panel-section">
          <h3 className="panel-section-title">Linked Documents</h3>
          <div className="empty-slot">
            <FileText size={14} aria-hidden="true" />
            <span>
              Document linking and merging arrive in Part D. The database table
              is already ready so documents stay in your Library while linking
              straight to nodes here.
            </span>
          </div>
        </section>

        <footer className="panel-footer-note">
          Coordinates: ({Math.round(node.position?.x ?? 0)},{' '}
          {Math.round(node.position?.y ?? 0)})
          {node.position?.locked ? ' · Locked' : ' · Drag node on map to adjust'}
        </footer>
      </div>
    </aside>
  );
}
