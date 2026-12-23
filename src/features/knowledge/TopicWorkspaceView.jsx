import {
  ArrowLeft,
  ArrowRight,
  Check,
  Maximize2,
  Pencil,
  Plus,
  Search,
  Sparkles,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { getNodeTypeMeta } from '../../data/nodeTypes.js';
import { getRelationshipMeta } from '../../data/relationshipTypes.js';
import NodeSidePanel from './NodeSidePanel.jsx';

const FILTER_OPTIONS = [
  { id: 'all', label: 'All Nodes' },
  { id: 'subtopic', label: 'Subtopics' },
  { id: 'concept', label: 'Concepts' },
  { id: 'note', label: 'Notes' },
  { id: 'idea', label: 'Ideas' },
  { id: 'question', label: 'Questions' },
  { id: 'source', label: 'Sources' },
  { id: 'cross', label: 'Cross-Topic Links' },
];

/**
 * Full-screen Topic / Branch Workspace.
 *
 * Takes over the entire main workspace below TopNav so users can explore and
 * edit a major topic (and every subtopic, concept, note, idea, question, source,
 * and cross-topic relationship inside it) without the brain canvas competing
 * for screen space. Uses the exact same IndexedDB nodes and save system.
 */
export default function TopicWorkspaceView({
  topicId,
  nodes,
  connections,
  onBackToBrain,
  onOpenTopic,
  onUpdateNode,
  onAddConnection,
  onUpdateConnection,
  onDeleteConnection,
  onExtractUrl,
  onRequestDeleteNode,
  onOpenAddKnowledge,
}) {
  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [activeNodeId, setActiveNodeId] = useState(null);
  const [editingTopic, setEditingTopic] = useState(false);

  // Reset local filters when switching to a different topic
  useEffect(() => {
    setFilter('all');
    setQuery('');
    setActiveNodeId(null);
    setEditingTopic(false);
  }, [topicId]);

  const nodeById = useMemo(
    () => new Map(nodes.map((node) => [node.id, node])),
    [nodes]
  );

  const topic = nodeById.get(topicId) ?? null;

  // Gather every descendant belonging to this branch recursively (safe against cycles)
  const { descendantNodes, directSubtopics, directLeaves, branchIdSet } = useMemo(() => {
    if (!topic) {
      return {
        descendantNodes: [],
        directSubtopics: [],
        directLeaves: [],
        branchIdSet: new Set(),
      };
    }

    const childrenByParent = new Map();
    for (const node of nodes) {
      if (!node.parentTopicId) continue;
      const list = childrenByParent.get(node.parentTopicId) || [];
      list.push(node);
      childrenByParent.set(node.parentTopicId, list);
    }

    const visited = new Set([topic.id]);
    const descendants = [];
    const queue = [...(childrenByParent.get(topic.id) || [])];

    while (queue.length > 0) {
      const current = queue.shift();
      if (!current || visited.has(current.id)) continue;
      visited.add(current.id);
      descendants.push(current);
      const kids = childrenByParent.get(current.id) || [];
      for (const kid of kids) {
        if (!visited.has(kid.id)) queue.push(kid);
      }
    }

    const directKids = childrenByParent.get(topic.id) || [];
    const subtopics = directKids.filter((n) => n.type === 'subtopic');
    const leaves = directKids.filter((n) => n.type !== 'subtopic');

    return {
      descendantNodes: descendants,
      directSubtopics: subtopics,
      directLeaves: leaves,
      branchIdSet: visited,
    };
  }, [nodes, topic]);

  // Cross-topic connections reaching outside this topic branch (either direction)
  const crossConnections = useMemo(() => {
    if (!topic) return [];
    return connections
      .filter((conn) => {
        const srcIn = branchIdSet.has(conn.sourceId);
        const dstIn = branchIdSet.has(conn.targetId);
        if (srcIn === dstIn) return false;
        // Skip the structural `part_of` edge linking this topic up to Personal Brain
        const otherId = srcIn ? conn.targetId : conn.sourceId;
        const other = nodeById.get(otherId);
        if (!other || other.type === 'central') return false;
        if (otherId === topic.parentTopicId && conn.relationshipType === 'part_of') {
          return false;
        }
        return true;
      })
      .map((conn) => {
        const srcIn = branchIdSet.has(conn.sourceId);
        const localNode = nodeById.get(srcIn ? conn.sourceId : conn.targetId);
        const externalNode = nodeById.get(srcIn ? conn.targetId : conn.sourceId);
        return {
          conn,
          direction: srcIn ? 'out' : 'in',
          localNode,
          externalNode,
        };
      })
      .filter((item) => item.localNode && item.externalNode);
  }, [branchIdSet, connections, nodeById, topic]);

  // Helper to resolve which major topic owns an external node
  const findOwningTopic = (node) => {
    let cursor = node;
    const seen = new Set();
    while (cursor && !seen.has(cursor.id)) {
      seen.add(cursor.id);
      if (cursor.type === 'topic') return cursor;
      if (!cursor.parentTopicId) return null;
      cursor = nodeById.get(cursor.parentTopicId);
    }
    return null;
  };

  // Counts for filter pills
  const counts = useMemo(() => {
    const c = {
      all: descendantNodes.length,
      subtopic: 0,
      concept: 0,
      note: 0,
      idea: 0,
      question: 0,
      source: 0,
      cross: crossConnections.length,
    };
    for (const node of descendantNodes) {
      if (c[node.type] !== undefined) c[node.type] += 1;
    }
    return c;
  }, [descendantNodes, crossConnections.length]);

  const normalizedQuery = query.trim().toLowerCase();
  const matchesFilterAndQuery = (node) => {
    if (filter !== 'all' && filter !== 'cross' && node.type !== filter) return false;
    if (!normalizedQuery) return true;
    return (
      node.title.toLowerCase().includes(normalizedQuery) ||
      (node.content || '').toLowerCase().includes(normalizedQuery)
    );
  };

  const filteredCross = useMemo(() => {
    if (!normalizedQuery) return crossConnections;
    return crossConnections.filter(({ localNode, externalNode, conn }) => {
      const rel = getRelationshipMeta(conn.relationshipType).label.toLowerCase();
      return (
        localNode.title.toLowerCase().includes(normalizedQuery) ||
        externalNode.title.toLowerCase().includes(normalizedQuery) ||
        rel.includes(normalizedQuery) ||
        (conn.note || '').toLowerCase().includes(normalizedQuery)
      );
    });
  }, [crossConnections, normalizedQuery]);

  if (!topic) {
    return (
      <section className="topic-workspace">
        <div className="topic-empty-state">
          <h2>Topic not found</h2>
          <button type="button" className="primary-btn" onClick={onBackToBrain}>
            <ArrowLeft size={15} />
            Back to Brain
          </button>
        </div>
      </section>
    );
  }

  const topicMeta = getNodeTypeMeta(topic.type);
  const parentTopic = topic.parentTopicId ? nodeById.get(topic.parentTopicId) : null;
  const activeNode = activeNodeId ? nodeById.get(activeNodeId) ?? null : null;

  const renderNodeCard = (node) => {
    const meta = getNodeTypeMeta(node.type);
    const isSelected = activeNodeId === node.id;
    const relCount = connections.filter(
      (c) => c.sourceId === node.id || c.targetId === node.id
    ).length;

    return (
      <button
        key={node.id}
        type="button"
        className={`topic-node-card ${isSelected ? 'is-selected' : ''}`}
        onClick={() => setActiveNodeId(node.id)}
      >
        <div className="topic-node-card-top">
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
          <span className="topic-node-links">{relCount} links</span>
        </div>
        <h4 className="topic-node-card-title">{node.title}</h4>
        <p className="topic-node-card-excerpt">
          {node.content || 'No description added yet.'}
        </p>
      </button>
    );
  };

  const showNodeSections = filter !== 'cross';
  const showCrossSection = filter === 'all' || filter === 'cross';

  // Organize nodes under subtopics for clear browsing when showing all/filtered nodes
  const subtopicSections = directSubtopics
    .map((sub) => {
      const subChildren = descendantNodes.filter((n) => n.parentTopicId === sub.id);
      const visibleChildren = subChildren.filter(matchesFilterAndQuery);
      const subMatchesSelf = matchesFilterAndQuery(sub);
      return { sub, visibleChildren, subMatchesSelf };
    })
    .filter((section) => {
      if (filter === 'subtopic') return section.subMatchesSelf;
      if (filter === 'all' && !normalizedQuery) return true;
      return section.subMatchesSelf || section.visibleChildren.length > 0;
    });

  const visibleDirectLeaves = directLeaves.filter(matchesFilterAndQuery);
  const nothingMatched =
    showNodeSections &&
    subtopicSections.length === 0 &&
    visibleDirectLeaves.length === 0 &&
    (!showCrossSection || filteredCross.length === 0);

  return (
    <div className="topic-workspace-shell">
      <div className="topic-workspace">
        {/* Compact sticky workspace toolbar (keeps maximum height for content) */}
        <header className="topic-header is-compact">
          <div className="topic-header-bar">
            <div className="topic-header-left">
              <button
                type="button"
                className="compact-back-btn"
                onClick={onBackToBrain}
                title="Back to full network view"
              >
                <ArrowLeft size={14} aria-hidden="true" />
                <span>Brain</span>
              </button>

              <span className="topic-bar-sep" aria-hidden="true">/</span>

              {parentTopic && parentTopic.type !== 'central' && (
                <>
                  <button
                    type="button"
                    className="breadcrumb-link compact-crumb"
                    onClick={() => onOpenTopic(parentTopic.id)}
                  >
                    {parentTopic.title}
                  </button>
                  <span className="topic-bar-sep" aria-hidden="true">/</span>
                </>
              )}

              <span
                className="node-chip-dot"
                style={{ backgroundColor: topicMeta.color }}
                aria-hidden="true"
              />
              <h1 className="topic-title-compact">{topic.title}</h1>

              <div className="topic-inline-stats">
                <span className="compact-stat">{topicMeta.shortLabel}</span>
                <span className="compact-stat">{descendantNodes.length} nodes</span>
                <span className="compact-stat is-accent">
                  <Sparkles size={10} aria-hidden="true" />
                  {crossConnections.length} cross-links
                </span>
                {topic.isSample && (
                  <span className="compact-stat is-muted">Sample</span>
                )}
              </div>
            </div>

            <div className="side-panel-actions">
              {onOpenAddKnowledge && (
                <button
                  type="button"
                  className="primary-btn compact-action-btn"
                  onClick={() => onOpenAddKnowledge(topic.id)}
                >
                  <Plus size={13} aria-hidden="true" />
                  <span>Add</span>
                </button>
              )}
              {topic.type !== 'central' && (
                <button
                  type="button"
                  className={`panel-action-btn ${editingTopic ? 'is-active' : ''}`}
                  onClick={() => setEditingTopic((prev) => !prev)}
                >
                  {editingTopic ? <Check size={13} /> : <Pencil size={13} />}
                  <span>{editingTopic ? 'Done' : 'Edit'}</span>
                </button>
              )}
            </div>
          </div>

          <div className="topic-toolbar is-compact">
            <div className="topic-filters" role="tablist" aria-label="Filter topic nodes">
              {FILTER_OPTIONS.map((opt) => {
                const count = counts[opt.id] ?? 0;
                if (opt.id !== 'all' && count === 0) return null;
                const isActive = filter === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    className={`topic-filter-pill ${isActive ? 'is-active' : ''}`}
                    onClick={() => setFilter(opt.id)}
                  >
                    <span>{opt.label}</span>
                    <span className="filter-count">{count}</span>
                  </button>
                );
              })}
            </div>

            <label className="topic-search is-compact">
              <Search size={13} aria-hidden="true" />
              <input
                type="search"
                placeholder={`Filter ${topic.title}...`}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </label>
          </div>
        </header>

        {/* Scrollable topic content (description lives here so header stays compact!) */}
        <div className="topic-content-scroll">
          {editingTopic && topic.type !== 'central' ? (
            <section className="topic-summary-strip is-editing">
              <label className="editor-label" htmlFor="topic-edit-title">
                Topic Title
              </label>
              <input
                id="topic-edit-title"
                type="text"
                className="editor-input topic-title-input"
                value={topic.title}
                onChange={(e) => onUpdateNode(topic.id, { title: e.target.value })}
              />
              <label className="editor-label" htmlFor="topic-edit-desc">
                Description
              </label>
              <textarea
                id="topic-edit-desc"
                className="editor-textarea"
                rows={3}
                value={topic.content}
                onChange={(e) => onUpdateNode(topic.id, { content: e.target.value })}
              />
            </section>
          ) : (
            topic.content && (
              <p className="topic-summary-strip">{topic.content}</p>
            )
          )}
          {showNodeSections && subtopicSections.map(({ sub, visibleChildren }) => (
            <section key={sub.id} className="topic-branch-section">
              <div className="topic-branch-header">
                <button
                  type="button"
                  className="topic-branch-title-btn"
                  onClick={() => setActiveNodeId(sub.id)}
                >
                  <span
                    className="node-chip-dot"
                    style={{ backgroundColor: getNodeTypeMeta('subtopic').color }}
                    aria-hidden="true"
                  />
                  <h3>{sub.title}</h3>
                  <span className="branch-count">{visibleChildren.length}</span>
                </button>

                <button
                  type="button"
                  className="branch-open-btn"
                  onClick={() => onOpenTopic(sub.id)}
                  title={`Focus full view on ${sub.title}`}
                >
                  <Maximize2 size={12} aria-hidden="true" />
                  Focus Branch
                </button>
              </div>
              {sub.content && (
                <p className="topic-branch-desc">{sub.content}</p>
              )}

              {filter !== 'subtopic' && visibleChildren.length > 0 && (
                <div className="topic-card-grid">
                  {visibleChildren.map(renderNodeCard)}
                </div>
              )}
            </section>
          ))}

          {showNodeSections && visibleDirectLeaves.length > 0 && (
            <section className="topic-branch-section">
              <div className="topic-branch-header">
                <h3 className="topic-section-heading">
                  Directly Connected Nodes ({visibleDirectLeaves.length})
                </h3>
              </div>
              <div className="topic-card-grid">
                {visibleDirectLeaves.map(renderNodeCard)}
              </div>
            </section>
          )}

          {showCrossSection && filteredCross.length > 0 && (
            <section className="topic-branch-section">
              <div className="topic-branch-header">
                <h3 className="topic-section-heading">
                  Cross-Topic Relationships ({filteredCross.length})
                </h3>
              </div>
              <div className="cross-link-grid">
                {filteredCross.map(({ conn, direction, localNode, externalNode }) => {
                  const rel = getRelationshipMeta(conn.relationshipType);
                  const extMeta = getNodeTypeMeta(externalNode.type);
                  const extTopic = findOwningTopic(externalNode);

                  return (
                    <article key={conn.id} className="cross-link-card">
                      <div className="cross-link-flow">
                        <button
                          type="button"
                          className="cross-node-link"
                          onClick={() => setActiveNodeId(localNode.id)}
                        >
                          {localNode.title}
                        </button>
                        <span className="cross-rel-badge" title={rel.description}>
                          {direction === 'out' ? (
                            <ArrowRight size={11} aria-hidden="true" />
                          ) : (
                            <ArrowLeft size={11} aria-hidden="true" />
                          )}
                          {rel.label}
                        </span>
                        <button
                          type="button"
                          className="cross-node-link is-external"
                          onClick={() => setActiveNodeId(externalNode.id)}
                        >
                          <span
                            className="node-chip-dot"
                            style={{ backgroundColor: extMeta.color }}
                            aria-hidden="true"
                          />
                          {externalNode.title}
                        </button>
                      </div>
                      {conn.note && <p className="cross-link-note">{conn.note}</p>}
                      {extTopic && extTopic.id !== topic.id && (
                        <button
                          type="button"
                          className="cross-open-topic-link"
                          onClick={() => onOpenTopic(extTopic.id)}
                        >
                          Open {extTopic.title} topic →
                        </button>
                      )}
                    </article>
                  );
                })}
              </div>
            </section>
          )}

          {nothingMatched && (
            <div className="topic-empty-state">
              <p>No nodes matched your current filter inside {topic.title}.</p>
              <button
                type="button"
                className="panel-action-btn"
                onClick={() => {
                  setFilter('all');
                  setQuery('');
                }}
              >
                Reset filters
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Integrated node detail & editor panel reusing the exact same IndexedDB state */}
      {activeNode && (
        <NodeSidePanel
          node={activeNode}
          nodes={nodes}
          connections={connections}
          onClose={() => setActiveNodeId(null)}
          onSelectNode={(id) => setActiveNodeId(id)}
          onUpdateNode={onUpdateNode}
          onAddConnection={onAddConnection}
          onUpdateConnection={onUpdateConnection}
          onDeleteConnection={onDeleteConnection}
          onExtractUrl={onExtractUrl}
          onRequestDeleteNode={onRequestDeleteNode}
          onOpenTopic={onOpenTopic}
          onOpenAddKnowledge={onOpenAddKnowledge}
        />
      )}
    </div>
  );
}
