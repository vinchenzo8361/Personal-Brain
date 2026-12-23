import { useEffect, useMemo, useState } from 'react';
import {
  Link2,
  Plus,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { createId } from '../../utils/id.js';
import { extractUrlsFromText } from './linkExtractor.js';
import { suggestPlacements } from './placementSuggester.js';
import { generateTitleFromContent } from './titleGenerator.js';

const ENTRY_TYPES = [
  { id: 'note', label: 'Knowledge Note' },
  { id: 'concept', label: 'Concept' },
  { id: 'idea', label: 'Idea / Thought' },
  { id: 'question', label: 'Question' },
  { id: 'source', label: 'Source / Reference' },
  { id: 'subtopic', label: 'Subtopic' },
  { id: 'topic', label: 'Major Topic' },
];

function createDraftEntry(defaultParentId = '') {
  return {
    draftId: createId('draft'),
    type: 'note',
    title: '',
    titleEditedManually: false,
    content: '',
    parentTopicId: defaultParentId,
    newTopicTitle: '',
    newSubtopicTitle: '',
    extraTopicIds: [],
    extractUrls: true,
    placementMode: 'auto', // 'auto' | 'existing' | 'new_topic' | 'new_subtopic'
    sourceMeta: {
      url: '',
      creator: '',
      publicationInfo: '',
      sourceKind: 'website',
      personalNotes: '',
    },
  };
}

/**
 * Add Knowledge workflow supporting:
 * - Unlimited add/remove textboxes (each becomes its own knowledge node)
 * - Editable auto-generated titles using local heuristics
 * - Suggested topic/subtopic placement + manual override + inline new topic/subtopic
 * - Multi-topic relationships without creating duplicate nodes
 * - Dedicated Source fields & pasted-URL detection into linked Source nodes
 */
export default function AddKnowledgeModal({
  open,
  nodes,
  defaultParentId = '',
  onClose,
  onSubmitBatch,
}) {
  const [drafts, setDrafts] = useState([createDraftEntry(defaultParentId)]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      setDrafts([createDraftEntry(defaultParentId)]);
      setSubmitting(false);
    }
  }, [open, defaultParentId]);

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const { topics, subtopicsByTopic, allBranches } = useMemo(() => {
    const topicList = nodes
      .filter((n) => n.type === 'topic')
      .sort((a, b) => a.title.localeCompare(b.title));
    const subMap = new Map();
    for (const n of nodes) {
      if (n.type !== 'subtopic') continue;
      const list = subMap.get(n.parentTopicId) || [];
      list.push(n);
      subMap.set(n.parentTopicId, list);
    }
    const branchList = [];
    for (const t of topicList) {
      branchList.push({ id: t.id, label: t.title, type: 'topic' });
      const subs = (subMap.get(t.id) || []).sort((a, b) =>
        a.title.localeCompare(b.title)
      );
      for (const s of subs) {
        branchList.push({
          id: s.id,
          label: `${t.title} → ${s.title}`,
          type: 'subtopic',
        });
      }
    }
    return { topics: topicList, subtopicsByTopic: subMap, allBranches: branchList };
  }, [nodes]);

  if (!open) return null;

  const updateDraft = (draftId, updater) => {
    setDrafts((prev) =>
      prev.map((d) => (d.draftId === draftId ? updater(d) : d))
    );
  };

  const addDraft = () => {
    setDrafts((prev) => [...prev, createDraftEntry(defaultParentId)]);
  };

  const removeDraft = (draftId) => {
    setDrafts((prev) => (prev.length <= 1 ? prev : prev.filter((d) => d.draftId !== draftId)));
  };

  const handleContentChange = (draftId, nextContent) => {
    updateDraft(draftId, (d) => {
      const next = { ...d, content: nextContent };
      if (!d.titleEditedManually && d.type !== 'source') {
        next.title = generateTitleFromContent(nextContent, d.type);
      }
      return next;
    });
  };

  const handleTypeChange = (draftId, nextType) => {
    updateDraft(draftId, (d) => {
      const next = { ...d, type: nextType };
      if (!d.titleEditedManually && nextType !== 'source') {
        next.title = generateTitleFromContent(d.content, nextType);
      }
      return next;
    });
  };

  const toggleExtraTopic = (draftId, topicId) => {
    updateDraft(draftId, (d) => {
      const exists = d.extraTopicIds.includes(topicId);
      return {
        ...d,
        extraTopicIds: exists
          ? d.extraTopicIds.filter((id) => id !== topicId)
          : [...d.extraTopicIds, topicId],
      };
    });
  };

  const canSubmit = drafts.some(
    (d) =>
      d.title.trim().length > 0 ||
      d.content.trim().length > 0 ||
      (d.type === 'source' && d.sourceMeta.url.trim().length > 0)
  );

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!canSubmit || submitting) return;
    setSubmitting(true);

    const payload = drafts
      .filter(
        (d) =>
          d.title.trim().length > 0 ||
          d.content.trim().length > 0 ||
          (d.type === 'source' && d.sourceMeta.url.trim().length > 0)
      )
      .map((d) => {
        const suggestion = suggestPlacements(d.content, d.title, nodes);
        const detectedUrls = d.type === 'source' ? [] : extractUrlsFromText(d.content);

        let parentTopicId = d.parentTopicId || defaultParentId || 'node-central';
        if (d.placementMode === 'auto' && !d.parentTopicId && suggestion.best) {
          parentTopicId = suggestion.best.nodeId;
        }
        if (d.type === 'topic') {
          parentTopicId = 'node-central';
        }

        return {
          type: d.type,
          title:
            d.title.trim() ||
            (d.type === 'source' ? d.sourceMeta.url.trim() : '') ||
            generateTitleFromContent(d.content, d.type) ||
            'Untitled entry',
          content: d.content.trim(),
          parentTopicId,
          newTopicTitle:
            d.type !== 'topic' && d.placementMode === 'new_topic'
              ? d.newTopicTitle
              : '',
          newSubtopicTitle:
            d.type !== 'topic' && d.type !== 'subtopic' && d.placementMode === 'new_subtopic'
              ? d.newSubtopicTitle
              : '',
          extraTopicIds: d.extraTopicIds,
          extractUrls: d.extractUrls && detectedUrls.length > 0,
          detectedUrls,
          sourceMeta: d.type === 'source' ? d.sourceMeta : null,
        };
      });

    await onSubmitBatch(payload);
    setSubmitting(false);
    onClose();
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-knowledge-title"
      onClick={onClose}
    >
      <form
        className="modal-card modal-xl"
        onClick={(e) => e.stopPropagation()}
        onSubmit={handleSubmit}
      >
        <header className="modal-header add-modal-header">
          <div>
            <h2 id="add-knowledge-title" className="modal-title">
              Add Knowledge
            </h2>
            <p className="modal-subtitle">
              Each textbox becomes its own connected node in your brain.
            </p>
          </div>
          <button
            type="button"
            className="icon-close-btn"
            onClick={onClose}
            aria-label="Close Add Knowledge"
          >
            <X size={17} />
          </button>
        </header>

        <div className="add-drafts-scroll">
          {drafts.map((draft, index) => {
            const suggestion =
              draft.type === 'topic'
                ? null
                : suggestPlacements(draft.content, draft.title, nodes);
            const detectedUrls =
              draft.type === 'source' ? [] : extractUrlsFromText(draft.content);

            return (
              <section key={draft.draftId} className="draft-card">
                <div className="draft-card-top">
                  <span className="draft-index">Entry {index + 1}</span>
                  <div className="draft-type-wrap">
                    <select
                      className="editor-select compact-select"
                      value={draft.type}
                      onChange={(e) => handleTypeChange(draft.draftId, e.target.value)}
                      aria-label={`Entry ${index + 1} type`}
                    >
                      {ENTRY_TYPES.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.label}
                        </option>
                      ))}
                    </select>

                    {drafts.length > 1 && (
                      <button
                        type="button"
                        className="icon-close-btn"
                        onClick={() => removeDraft(draft.draftId)}
                        title="Remove textbox"
                        aria-label={`Remove entry ${index + 1}`}
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                </div>

                {/* Main content textbox */}
                <label className="editor-label" htmlFor={`content-${draft.draftId}`}>
                  {draft.type === 'source' ? 'Summary / Notes' : 'Information / Content'}
                </label>
                <textarea
                  id={`content-${draft.draftId}`}
                  className="editor-textarea draft-textarea"
                  rows={3}
                  value={draft.content}
                  onChange={(e) => handleContentChange(draft.draftId, e.target.value)}
                  placeholder={
                    draft.type === 'question'
                      ? 'Write a question you want to investigate...'
                      : draft.type === 'idea'
                        ? 'Capture a personal thought, idea, or observation...'
                        : draft.type === 'source'
                          ? 'Brief description or personal notes about this source...'
                          : 'Enter knowledge here (a title will be suggested automatically)...'
                  }
                />

                {/* Editable auto-generated title */}
                <div className="draft-title-row">
                  <label className="editor-label" htmlFor={`title-${draft.draftId}`}>
                    Title (editable)
                  </label>
                  {draft.type !== 'source' && draft.content.trim() && (
                    <button
                      type="button"
                      className="tiny-text-btn"
                      onClick={() =>
                        updateDraft(draft.draftId, (d) => ({
                          ...d,
                          title: generateTitleFromContent(d.content, d.type),
                          titleEditedManually: false,
                        }))
                      }
                    >
                      <Sparkles size={11} aria-hidden="true" />
                      Re-suggest
                    </button>
                  )}
                </div>
                <input
                  id={`title-${draft.draftId}`}
                  type="text"
                  className="editor-input"
                  value={draft.title}
                  onChange={(e) =>
                    updateDraft(draft.draftId, (d) => ({
                      ...d,
                      title: e.target.value,
                      titleEditedManually: true,
                    }))
                  }
                  placeholder={
                    draft.type === 'source'
                      ? 'Source title (e.g., Book or Article name)'
                      : 'Suggested automatically from your content...'
                  }
                />

                {/* Dedicated Source metadata fields */}
                {draft.type === 'source' && (
                  <div className="source-fields-grid">
                    <div>
                      <label className="editor-label">URL</label>
                      <input
                        type="url"
                        className="editor-input"
                        value={draft.sourceMeta.url}
                        onChange={(e) =>
                          updateDraft(draft.draftId, (d) => ({
                            ...d,
                            sourceMeta: { ...d.sourceMeta, url: e.target.value },
                          }))
                        }
                        placeholder="https://..."
                      />
                    </div>
                    <div>
                      <label className="editor-label">Source Kind</label>
                      <select
                        className="editor-select"
                        value={draft.sourceMeta.sourceKind}
                        onChange={(e) =>
                          updateDraft(draft.draftId, (d) => ({
                            ...d,
                            sourceMeta: { ...d.sourceMeta, sourceKind: e.target.value },
                          }))
                        }
                      >
                        <option value="website">Website</option>
                        <option value="paper">Research Paper</option>
                        <option value="book">Book</option>
                        <option value="video">Video</option>
                        <option value="article">Article</option>
                        <option value="report">Report</option>
                      </select>
                    </div>
                    <div>
                      <label className="editor-label">Publisher / Creator</label>
                      <input
                        type="text"
                        className="editor-input"
                        value={draft.sourceMeta.creator}
                        onChange={(e) =>
                          updateDraft(draft.draftId, (d) => ({
                            ...d,
                            sourceMeta: { ...d.sourceMeta, creator: e.target.value },
                          }))
                        }
                        placeholder="Author, channel, or organization"
                      />
                    </div>
                    <div>
                      <label className="editor-label">Publication Info</label>
                      <input
                        type="text"
                        className="editor-input"
                        value={draft.sourceMeta.publicationInfo}
                        onChange={(e) =>
                          updateDraft(draft.draftId, (d) => ({
                            ...d,
                            sourceMeta: { ...d.sourceMeta, publicationInfo: e.target.value },
                          }))
                        }
                        placeholder="Year, edition, journal..."
                      />
                    </div>
                  </div>
                )}

                {/* Detected pasted hyperlinks -> optional separate Source nodes */}
                {detectedUrls.length > 0 && (
                  <label className="url-detect-bar">
                    <input
                      type="checkbox"
                      checked={draft.extractUrls}
                      onChange={(e) =>
                        updateDraft(draft.draftId, (d) => ({
                          ...d,
                          extractUrls: e.target.checked,
                        }))
                      }
                    />
                    <Link2 size={13} aria-hidden="true" />
                    <span>
                      {detectedUrls.length === 1
                        ? '1 hyperlink detected — link as a separate Source node (your original text stays unchanged).'
                        : `${detectedUrls.length} hyperlinks detected — link as separate Source nodes (your original text stays unchanged).`}
                    </span>
                  </label>
                )}

                {/* Placement selector (skipped when creating a brand-new major topic) */}
                {draft.type !== 'topic' && (
                  <div className="placement-box">
                    <div className="placement-header">
                      <span className="editor-label">Placement</span>
                      {suggestion?.best && (
                        <button
                          type="button"
                          className="suggestion-chip"
                          onClick={() =>
                            updateDraft(draft.draftId, (d) => ({
                              ...d,
                              placementMode: 'existing',
                              parentTopicId: suggestion.best.nodeId,
                            }))
                          }
                          title={suggestion.note}
                        >
                          <Sparkles size={11} aria-hidden="true" />
                          Suggested: {suggestion.best.pathLabel}
                        </button>
                      )}
                    </div>

                    <div className="placement-mode-row">
                      <select
                        className="editor-select"
                        value={
                          draft.placementMode === 'new_topic'
                            ? '__new_topic__'
                            : draft.placementMode === 'new_subtopic'
                              ? '__new_subtopic__'
                              : draft.parentTopicId || (suggestion?.best?.nodeId ?? 'node-central')
                        }
                        onChange={(e) => {
                          const val = e.target.value;
                          if (val === '__new_topic__') {
                            updateDraft(draft.draftId, (d) => ({
                              ...d,
                              placementMode: 'new_topic',
                            }));
                          } else if (val === '__new_subtopic__') {
                            updateDraft(draft.draftId, (d) => ({
                              ...d,
                              placementMode: 'new_subtopic',
                            }));
                          } else {
                            updateDraft(draft.draftId, (d) => ({
                              ...d,
                              placementMode: 'existing',
                              parentTopicId: val,
                            }));
                          }
                        }}
                      >
                        <option value="node-central">Personal Brain (top level)</option>
                        {allBranches.map((b) => (
                          <option key={b.id} value={b.id}>
                            {b.label}
                          </option>
                        ))}
                        <option value="__new_topic__">+ Create new topic...</option>
                        {draft.type !== 'subtopic' && (
                          <option value="__new_subtopic__">+ Create new subtopic...</option>
                        )}
                      </select>
                    </div>

                    {draft.placementMode === 'new_topic' && (
                      <input
                        type="text"
                        className="editor-input placement-new-input"
                        value={draft.newTopicTitle}
                        onChange={(e) =>
                          updateDraft(draft.draftId, (d) => ({
                            ...d,
                            newTopicTitle: e.target.value,
                          }))
                        }
                        placeholder="New major topic name..."
                      />
                    )}

                    {draft.placementMode === 'new_subtopic' && (
                      <div className="placement-sub-row">
                        <select
                          className="editor-select"
                          value={draft.parentTopicId || topics[0]?.id || 'node-central'}
                          onChange={(e) =>
                            updateDraft(draft.draftId, (d) => ({
                              ...d,
                              parentTopicId: e.target.value,
                            }))
                          }
                          aria-label="Parent topic for new subtopic"
                        >
                          {topics.map((t) => (
                            <option key={t.id} value={t.id}>
                              Under: {t.title} ({(subtopicsByTopic.get(t.id) || []).length} subtopics)
                            </option>
                          ))}
                        </select>
                        <input
                          type="text"
                          className="editor-input"
                          value={draft.newSubtopicTitle}
                          onChange={(e) =>
                            updateDraft(draft.draftId, (d) => ({
                              ...d,
                              newSubtopicTitle: e.target.value,
                            }))
                          }
                          placeholder="New subtopic name..."
                        />
                      </div>
                    )}

                    {suggestion?.uncertain && draft.content.trim().length > 10 && (
                      <p className="placement-uncertain">{suggestion.note}</p>
                    )}

                    {/* Multi-topic linking (no duplicate nodes) */}
                    {topics.length > 0 && (
                      <div className="extra-topics-wrap">
                        <span className="extra-topics-label">
                          Also relate to other topics (optional):
                        </span>
                        <div className="extra-topics-list">
                          {topics.map((t) => {
                            const selected = draft.extraTopicIds.includes(t.id);
                            return (
                              <button
                                key={t.id}
                                type="button"
                                className={`mini-topic-chip ${selected ? 'is-selected' : ''}`}
                                onClick={() => toggleExtraTopic(draft.draftId, t.id)}
                                aria-pressed={selected}
                              >
                                {t.title}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </section>
            );
          })}
        </div>

        <footer className="add-modal-footer">
          <button
            type="button"
            className="panel-action-btn"
            onClick={addDraft}
          >
            <Plus size={14} aria-hidden="true" />
            Add Another Textbox
          </button>

          <div className="modal-actions">
            <button type="button" className="panel-action-btn" onClick={onClose}>
              Cancel
            </button>
            <button
              type="submit"
              className="primary-btn"
              disabled={!canSubmit || submitting}
            >
              <Plus size={14} aria-hidden="true" />
              {submitting
                ? 'Saving...'
                : drafts.length === 1
                  ? 'Save to Brain'
                  : `Save ${drafts.length} Entries`}
            </button>
          </div>
        </footer>
      </form>
    </div>
  );
}
