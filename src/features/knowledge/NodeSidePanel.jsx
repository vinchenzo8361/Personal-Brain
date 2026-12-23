import {
  ArrowLeft,
  ArrowRight,
  Check,
  ExternalLink,
  FileText,
  Link2,
  Lock,
  Maximize2,
  Pencil,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { getNodeTypeMeta } from '../../data/nodeTypes.js';
import { RELATIONSHIP_TYPE_LIST, getRelationshipMeta } from '../../data/relationshipTypes.js';
import { extractUrlsFromText, normalizeUrl } from './linkExtractor.js';

const EDITABLE_TYPES = [
  { id: 'topic', label: 'Major Topic' },
  { id: 'subtopic', label: 'Subtopic' },
  { id: 'concept', label: 'Concept' },
  { id: 'note', label: 'Note / Discovery' },
  { id: 'idea', label: 'Idea / Thought' },
  { id: 'question', label: 'Question' },
  { id: 'source', label: 'Source / Reference' },
];

/**
 * Full-featured right-side inspector & editor wired straight to IndexedDB.
 * Supports editing titles, content, types, parent branch, source metadata,
 * pasted-URL extraction, adding/editing/removing connections, and safe deletion.
 */
export default function NodeSidePanel({
  node,
  nodes,
  connections,
  onClose,
  onSelectNode,
  onUpdateNode,
  onAddConnection,
  onUpdateConnection,
  onDeleteConnection,
  onExtractUrl,
  onRequestDeleteNode,
  onOpenTopic,
  onOpenAddKnowledge,
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [showAddConn, setShowAddConn] = useState(false);
  const [newConnTargetId, setNewConnTargetId] = useState('');
  const [newConnType, setNewConnType] = useState('related_to');
  const [newConnNote, setNewConnNote] = useState('');

  useEffect(() => {
    setIsEditing(false);
    setShowAddConn(false);
    setNewConnTargetId('');
    setNewConnNote('');
  }, [node?.id]);

  const nodeById = useMemo(() => new Map(nodes.map((n) => [n.id, n])), [nodes]);

  const branchOptions = useMemo(() => {
    if (!node) return [];
    return nodes
      .filter(
        (n) =>
          (n.type === 'central' || n.type === 'topic' || n.type === 'subtopic') &&
          n.id !== node.id
      )
      .sort((a, b) => a.title.localeCompare(b.title));
  }, [nodes, node]);

  const connectableNodes = useMemo(() => {
    if (!node) return [];
    return nodes
      .filter((n) => n.id !== node.id && n.type !== 'central')
      .sort((a, b) => a.title.localeCompare(b.title));
  }, [nodes, node]);

  if (!node) return null;

  const meta = getNodeTypeMeta(node.type);
  const isCentral = node.type === 'central';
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

  const existingSourceUrls = new Set(
    nodes
      .filter((n) => n.type === 'source' && n.sourceMeta?.url)
      .map((n) => normalizeUrl(n.sourceMeta.url).toLowerCase())
  );

  const detectedUrls =
    node.type === 'source' ? [] : extractUrlsFromText(node.content);
  const unextractedUrls = detectedUrls.filter(
    (u) => !existingSourceUrls.has(normalizeUrl(u).toLowerCase())
  );

  const handleAddConnectionSubmit = (e) => {
    e.preventDefault();
    if (!newConnTargetId || !onAddConnection) return;
    onAddConnection({
      sourceId: node.id,
      targetId: newConnTargetId,
      relationshipType: newConnType,
      note: newConnNote.trim(),
    });
    setNewConnTargetId('');
    setNewConnNote('');
    setShowAddConn(false);
  };

  return (
    <aside className="side-panel" aria-label={`Details for ${node.title}`}>
      <header className="side-panel-header">
        <div className="side-panel-badges">
          <span
            className="type-badge"
            style={{ borderColor: meta.color, color: meta.coreColor }}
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
            <>
              <button
                type="button"
                className={`panel-action-btn ${isEditing ? 'is-active' : ''}`}
                onClick={() => setIsEditing((prev) => !prev)}
                title={isEditing ? 'Finish editing' : 'Edit node'}
                aria-pressed={isEditing}
              >
                {isEditing ? <Check size={14} aria-hidden="true" /> : <Pencil size={14} aria-hidden="true" />}
                <span>{isEditing ? 'Done' : 'Edit'}</span>
              </button>
              {onRequestDeleteNode && (
                <button
                  type="button"
                  className="icon-close-btn is-danger-hover"
                  onClick={() => onRequestDeleteNode(node)}
                  title="Delete node safely"
                  aria-label={`Delete ${node.title}`}
                >
                  <Trash2 size={15} />
                </button>
              )}
            </>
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
              onChange={(e) => onUpdateNode(node.id, { title: e.target.value })}
            />

            <div className="editor-split-row">
              <div>
                <label className="editor-label" htmlFor="node-type-select">
                  Node Type
                </label>
                <select
                  id="node-type-select"
                  className="editor-select"
                  value={node.type}
                  onChange={(e) => onUpdateNode(node.id, { type: e.target.value })}
                >
                  {EDITABLE_TYPES.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="editor-label" htmlFor="node-parent-select">
                  Primary Branch
                </label>
                <select
                  id="node-parent-select"
                  className="editor-select"
                  value={node.parentTopicId || 'node-central'}
                  onChange={(e) =>
                    onUpdateNode(node.id, { parentTopicId: e.target.value })
                  }
                >
                  {branchOptions.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.title}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <label className="editor-label" htmlFor="node-content-input">
              Notes / Content
            </label>
            <textarea
              id="node-content-input"
              className="editor-textarea"
              rows={6}
              value={node.content}
              onChange={(e) => onUpdateNode(node.id, { content: e.target.value })}
              placeholder="Write knowledge notes, observations, or details..."
            />

            {node.type === 'source' && (
              <div className="source-fields-grid">
                <div>
                  <label className="editor-label">URL</label>
                  <input
                    type="url"
                    className="editor-input"
                    value={node.sourceMeta?.url || ''}
                    onChange={(e) =>
                      onUpdateNode(node.id, {
                        sourceMeta: { ...node.sourceMeta, url: e.target.value },
                      })
                    }
                    placeholder="https://..."
                  />
                </div>
                <div>
                  <label className="editor-label">Creator / Publisher</label>
                  <input
                    type="text"
                    className="editor-input"
                    value={node.sourceMeta?.creator || ''}
                    onChange={(e) =>
                      onUpdateNode(node.id, {
                        sourceMeta: { ...node.sourceMeta, creator: e.target.value },
                      })
                    }
                  />
                </div>
                <div>
                  <label className="editor-label">Publication Info</label>
                  <input
                    type="text"
                    className="editor-input"
                    value={node.sourceMeta?.publicationInfo || ''}
                    onChange={(e) =>
                      onUpdateNode(node.id, {
                        sourceMeta: {
                          ...node.sourceMeta,
                          publicationInfo: e.target.value,
                        },
                      })
                    }
                  />
                </div>
                <div>
                  <label className="editor-label">Personal Notes</label>
                  <input
                    type="text"
                    className="editor-input"
                    value={node.sourceMeta?.personalNotes || ''}
                    onChange={(e) =>
                      onUpdateNode(node.id, {
                        sourceMeta: {
                          ...node.sourceMeta,
                          personalNotes: e.target.value,
                        },
                      })
                    }
                  />
                </div>
              </div>
            )}

            <p className="editor-hint">
              Changes auto-save to IndexedDB shortly after pausing, or click Save
              in the top bar anytime.
            </p>
          </div>
        ) : (
          <>
            <h2 className="panel-title">{node.title}</h2>
            <p className="panel-content">
              {node.content || 'No description added yet.'}
            </p>

            {/* Quick action buttons for topics & subtopics */}
            <div className="panel-quick-actions">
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

              {onOpenAddKnowledge && (node.type === 'topic' || node.type === 'subtopic') && (
                <button
                  type="button"
                  className="panel-action-btn full-width-btn"
                  onClick={() => onOpenAddKnowledge(node.id)}
                >
                  <Plus size={14} aria-hidden="true" />
                  <span>Add Knowledge to {node.title}</span>
                </button>
              )}
            </div>
          </>
        )}

        {/* Detect pasted URLs not yet turned into Source nodes */}
        {unextractedUrls.length > 0 && onExtractUrl && (
          <div className="url-extract-box">
            {unextractedUrls.map((url) => (
              <div key={url} className="url-extract-row">
                <Link2 size={13} aria-hidden="true" />
                <span className="url-extract-text" title={url}>
                  {url}
                </span>
                <button
                  type="button"
                  className="tiny-text-btn"
                  onClick={() => onExtractUrl(node.id, url)}
                >
                  Save as Source
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Source metadata block */}
        {node.type === 'source' && !isEditing && node.sourceMeta && (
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

        {/* Connections header with inline Add Connection toggle */}
        <section className="panel-section">
          <div className="section-title-row">
            <h3 className="panel-section-title">
              Connections ({outgoing.length + incoming.length})
            </h3>
            {onAddConnection && !isCentral && (
              <button
                type="button"
                className="tiny-text-btn"
                onClick={() => setShowAddConn((prev) => !prev)}
              >
                <Plus size={12} aria-hidden="true" />
                {showAddConn ? 'Cancel' : 'Connect'}
              </button>
            )}
          </div>

          {showAddConn && (
            <form className="inline-conn-form" onSubmit={handleAddConnectionSubmit}>
              <select
                className="editor-select"
                value={newConnType}
                onChange={(e) => setNewConnType(e.target.value)}
                aria-label="Relationship type"
              >
                {RELATIONSHIP_TYPE_LIST.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.label}
                  </option>
                ))}
              </select>
              <select
                className="editor-select"
                value={newConnTargetId}
                onChange={(e) => setNewConnTargetId(e.target.value)}
                aria-label="Target node"
                required
              >
                <option value="">Choose target node...</option>
                {connectableNodes.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.title} ({getNodeTypeMeta(opt.type).shortLabel})
                  </option>
                ))}
              </select>
              <input
                type="text"
                className="editor-input"
                value={newConnNote}
                onChange={(e) => setNewConnNote(e.target.value)}
                placeholder="Optional note explaining why..."
              />
              <button type="submit" className="primary-btn" disabled={!newConnTargetId}>
                Add Connection
              </button>
            </form>
          )}

          {outgoing.length > 0 && (
            <ul className="connection-list">
              {outgoing.map(({ conn, other }) => {
                const rel = getRelationshipMeta(conn.relationshipType);
                const otherMeta = getNodeTypeMeta(other.type);
                return (
                  <li key={conn.id} className="connection-item">
                    <div className="connection-row-top">
                      <div className="connection-rel" title={rel.description}>
                        <ArrowRight size={12} aria-hidden="true" />
                        {isEditing && onUpdateConnection ? (
                          <select
                            className="inline-rel-select"
                            value={conn.relationshipType}
                            onChange={(e) =>
                              onUpdateConnection(conn.id, {
                                relationshipType: e.target.value,
                              })
                            }
                          >
                            {RELATIONSHIP_TYPE_LIST.map((r) => (
                              <option key={r.id} value={r.id}>
                                {r.label}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <span>{rel.label}</span>
                        )}
                      </div>
                      {isEditing && onDeleteConnection && (
                        <button
                          type="button"
                          className="tiny-icon-btn"
                          onClick={() => onDeleteConnection(conn.id)}
                          title="Remove connection"
                          aria-label="Remove connection"
                        >
                          <X size={12} />
                        </button>
                      )}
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
          )}

          {incoming.length > 0 && (
            <ul className="connection-list connection-list-spaced">
              {incoming.map(({ conn, other }) => {
                const rel = getRelationshipMeta(conn.relationshipType);
                const otherMeta = getNodeTypeMeta(other.type);
                return (
                  <li key={conn.id} className="connection-item">
                    <div className="connection-row-top">
                      <div className="connection-rel" title={rel.description}>
                        <ArrowLeft size={12} aria-hidden="true" />
                        <span>{rel.label}</span>
                      </div>
                      {isEditing && onDeleteConnection && (
                        <button
                          type="button"
                          className="tiny-icon-btn"
                          onClick={() => onDeleteConnection(conn.id)}
                          title="Remove connection"
                          aria-label="Remove connection"
                        >
                          <X size={12} />
                        </button>
                      )}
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
          )}

          {outgoing.length === 0 && incoming.length === 0 && (
            <p className="editor-hint">No connections yet.</p>
          )}
        </section>

        {/* Linked documents slot (ready for Part D) */}
        <section className="panel-section">
          <h3 className="panel-section-title">Linked Documents</h3>
          <div className="empty-slot">
            <FileText size={14} aria-hidden="true" />
            <span>
              Document linking and merging arrive in Part D. Documents stay in
              your Library while linking straight to nodes here.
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
