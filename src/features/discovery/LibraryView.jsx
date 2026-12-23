import { useMemo, useState } from 'react';
import {
  FileText,
  LocateFixed,
  Maximize2,
  Plus,
  Search,
} from 'lucide-react';
import { getNodeTypeMeta } from '../../data/nodeTypes.js';

const LIBRARY_FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'topic', label: 'Topics' },
  { id: 'subtopic', label: 'Subtopics' },
  { id: 'concept', label: 'Concepts' },
  { id: 'note', label: 'Notes' },
  { id: 'idea', label: 'Ideas' },
  { id: 'question', label: 'Questions' },
  { id: 'source', label: 'Sources' },
  { id: 'documents', label: 'Documents' },
];

/**
 * Practical Library view for browsing, filtering, searching, and opening
 * every item stored in the brain without relying solely on the network canvas.
 * Reads directly from the exact same IndexedDB node records.
 */
export default function LibraryView({
  nodes,
  connections,
  documents = [],
  selectedNodeId,
  onSelectNode,
  onShowOnBrain,
  onOpenTopic,
  onOpenAddKnowledge,
}) {
  const [filterType, setFilterType] = useState('all');
  const [topicFilter, setTopicFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [sortBy, setSortBy] = useState('updated');

  const nodeById = useMemo(() => new Map(nodes.map((n) => [n.id, n])), [nodes]);

  const linkCounts = useMemo(() => {
    const map = new Map();
    for (const c of connections) {
      map.set(c.sourceId, (map.get(c.sourceId) || 0) + 1);
      map.set(c.targetId, (map.get(c.targetId) || 0) + 1);
    }
    return map;
  }, [connections]);

  const topics = useMemo(
    () =>
      nodes
        .filter((n) => n.type === 'topic')
        .sort((a, b) => a.title.localeCompare(b.title)),
    [nodes]
  );

  // Resolve top-level owning topic for any node
  const owningTopicId = (node) => {
    let cursor = node;
    const seen = new Set();
    while (cursor && !seen.has(cursor.id)) {
      seen.add(cursor.id);
      if (cursor.type === 'topic') return cursor.id;
      cursor = cursor.parentTopicId ? nodeById.get(cursor.parentTopicId) : null;
    }
    return null;
  };

  const counts = useMemo(() => {
    const c = {
      all: nodes.filter((n) => n.type !== 'central').length,
      topic: 0,
      subtopic: 0,
      concept: 0,
      note: 0,
      idea: 0,
      question: 0,
      source: 0,
      documents: documents.length,
    };
    for (const n of nodes) {
      if (c[n.type] !== undefined) c[n.type] += 1;
    }
    return c;
  }, [nodes, documents.length]);

  const filteredItems = useMemo(() => {
    if (filterType === 'documents') return [];
    const q = query.trim().toLowerCase();

    const list = nodes.filter((n) => {
      if (n.type === 'central') return false;
      if (filterType !== 'all' && n.type !== filterType) return false;
      if (topicFilter !== 'all' && owningTopicId(n) !== topicFilter) return false;
      if (!q) return true;
      return (
        n.title.toLowerCase().includes(q) ||
        (n.content || '').toLowerCase().includes(q) ||
        (n.sourceMeta?.url || '').toLowerCase().includes(q) ||
        (n.sourceMeta?.creator || '').toLowerCase().includes(q)
      );
    });

    list.sort((a, b) => {
      if (sortBy === 'title') return a.title.localeCompare(b.title);
      if (sortBy === 'links') return (linkCounts.get(b.id) || 0) - (linkCounts.get(a.id) || 0);
      if (sortBy === 'type') return a.type.localeCompare(b.type) || a.title.localeCompare(b.title);
      return String(b.updatedAt || '').localeCompare(String(a.updatedAt || ''));
    });
    return list;
  }, [nodes, filterType, topicFilter, query, sortBy, linkCounts]);

  return (
    <section className="library-view" aria-label="Knowledge Library">
      <header className="library-header">
        <div className="library-header-top">
          <div>
            <h1 className="library-title">Library</h1>
            <p className="library-subtitle">
              {counts.all} items across {topics.length} topics
            </p>
          </div>

          <button
            type="button"
            className="primary-btn"
            onClick={() => onOpenAddKnowledge(topicFilter !== 'all' ? topicFilter : '')}
          >
            <Plus size={14} aria-hidden="true" />
            Add Knowledge
          </button>
        </div>

        <div className="library-search-row">
          <label className="topic-search is-compact library-search">
            <Search size={13} aria-hidden="true" />
            <input
              type="search"
              placeholder="Search titles, content, URLs, creators..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>

          <select
            className="editor-select compact-select"
            value={topicFilter}
            onChange={(e) => setTopicFilter(e.target.value)}
            aria-label="Filter by topic"
          >
            <option value="all">All Topics</option>
            {topics.map((t) => (
              <option key={t.id} value={t.id}>
                {t.title}
              </option>
            ))}
          </select>

          <select
            className="editor-select compact-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort items"
          >
            <option value="updated">Recently Updated</option>
            <option value="title">Title A–Z</option>
            <option value="links">Most Connected</option>
            <option value="type">Type</option>
          </select>
        </div>

        <div className="topic-filters" role="tablist" aria-label="Filter by knowledge type">
          {LIBRARY_FILTERS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              role="tab"
              aria-selected={filterType === opt.id}
              className={`topic-filter-pill ${filterType === opt.id ? 'is-active' : ''}`}
              onClick={() => setFilterType(opt.id)}
            >
              <span>{opt.label}</span>
              <span className="filter-count">{counts[opt.id] ?? 0}</span>
            </button>
          ))}
        </div>
      </header>

      <div className="library-list-scroll">
        {filterType === 'documents' ? (
          <div className="topic-empty-state">
            <FileText size={26} aria-hidden="true" />
            <p>
              In-app Documents (both Live Combined and Standalone modes) and node
              merging arrive in <strong>Part D</strong>.
            </p>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="topic-empty-state">
            <p>No items matched your search and filters.</p>
            <button
              type="button"
              className="panel-action-btn"
              onClick={() => {
                setQuery('');
                setFilterType('all');
                setTopicFilter('all');
              }}
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div className="library-list">
            {filteredItems.map((item) => {
              const meta = getNodeTypeMeta(item.type);
              const parent = item.parentTopicId ? nodeById.get(item.parentTopicId) : null;
              const isSelected = selectedNodeId === item.id;
              const relCount = linkCounts.get(item.id) || 0;

              return (
                <article
                  key={item.id}
                  className={`library-item ${isSelected ? 'is-selected' : ''}`}
                >
                  <button
                    type="button"
                    className="library-item-main"
                    onClick={() => onSelectNode(item.id)}
                  >
                    <div className="library-item-meta">
                      <span
                        className="topic-node-type"
                        style={{ color: meta.coreColor, borderColor: meta.color }}
                      >
                        <span
                          className="node-chip-dot"
                          style={{ backgroundColor: meta.color }}
                          aria-hidden="true"
                        />
                        {meta.shortLabel}
                      </span>
                      {parent && parent.type !== 'central' && (
                        <span className="library-parent">{parent.title}</span>
                      )}
                      <span className="topic-node-links">{relCount} links</span>
                    </div>
                    <h3 className="library-item-title">{item.title}</h3>
                    <p className="library-item-excerpt">
                      {item.content || item.sourceMeta?.url || 'No description added yet.'}
                    </p>
                  </button>

                  <div className="library-item-actions">
                    <button
                      type="button"
                      className="ctrl-btn"
                      onClick={() => onShowOnBrain(item.id)}
                      title="Show on Brain network"
                      aria-label={`Show ${item.title} on Brain network`}
                    >
                      <LocateFixed size={14} />
                    </button>
                    {(item.type === 'topic' || item.type === 'subtopic') && (
                      <button
                        type="button"
                        className="ctrl-btn"
                        onClick={() => onOpenTopic(item.id)}
                        title={`Open full ${item.type} view`}
                        aria-label={`Open full view for ${item.title}`}
                      >
                        <Maximize2 size={14} />
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
