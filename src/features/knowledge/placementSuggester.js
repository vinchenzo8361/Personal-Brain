/**
 * Local keyword/context placement suggester (no paid APIs or external calls).
 *
 * Scores existing topics and subtopics against a new entry's title + content
 * so users receive a transparent placement suggestion (plus related topics)
 * while always staying in control.
 */

const STOPWORDS = new Set([
  'about', 'after', 'again', 'also', 'always', 'among', 'and', 'another',
  'are', 'because', 'been', 'before', 'being', 'between', 'both', 'but',
  'can', 'could', 'did', 'does', 'doing', 'done', 'each', 'even', 'every',
  'for', 'from', 'have', 'here', 'how', 'into', 'just', 'like', 'make',
  'many', 'more', 'most', 'much', 'need', 'needs', 'not', 'note', 'only',
  'other', 'our', 'out', 'over', 'part', 'really', 'same', 'some', 'such',
  'than', 'that', 'the', 'their', 'them', 'then', 'there', 'these', 'they',
  'thing', 'things', 'this', 'those', 'through', 'time', 'using', 'very',
  'want', 'was', 'way', 'well', 'were', 'what', 'when', 'where', 'which',
  'while', 'why', 'will', 'with', 'without', 'work', 'would', 'you', 'your',
]);

function stemToken(token) {
  return token
    .replace(/ing$/, '')
    .replace(/tion$/, 't')
    .replace(/ies$/, 'y')
    .replace(/es$/, '')
    .replace(/s$/, '');
}

function tokenize(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/https?:\/\/\S+/gi, ' ')
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !STOPWORDS.has(w))
    .map(stemToken);
}

function buildPathLabel(node, nodeById) {
  const parts = [];
  let cursor = node;
  const seen = new Set();
  while (cursor && !seen.has(cursor.id)) {
    seen.add(cursor.id);
    if (cursor.type !== 'central') parts.unshift(cursor.title);
    cursor = cursor.parentTopicId ? nodeById.get(cursor.parentTopicId) : null;
  }
  return parts.join(' → ') || 'Personal Brain';
}

export function suggestPlacements(text, title, nodes, limit = 3) {
  const queryTokens = [...new Set(tokenize(`${title || ''} ${text || ''}`))];
  if (queryTokens.length === 0) {
    return {
      best: null,
      alternatives: [],
      uncertain: true,
      note: 'Add a bit more text to suggest the best topic or subtopic.',
    };
  }

  const nodeById = new Map(nodes.map((n) => [n.id, n]));
  const candidates = nodes.filter((n) => n.type === 'topic' || n.type === 'subtopic');

  // Index child vocab so matching "photosynthesis" finds "Leaves & Photosynthesis" and "Trees"
  const childVocabByParent = new Map();
  for (const node of nodes) {
    if (!node.parentTopicId) continue;
    const tokens = tokenize(`${node.title} ${node.content}`);
    const existing = childVocabByParent.get(node.parentTopicId) || new Set();
    for (const t of tokens) existing.add(t);
    childVocabByParent.set(node.parentTopicId, existing);
  }

  const scored = [];
  for (const cand of candidates) {
    const titleTokens = new Set(tokenize(cand.title));
    const contentTokens = new Set(tokenize(cand.content));
    const childTokens = childVocabByParent.get(cand.id) || new Set();

    let score = 0;
    const matched = [];

    for (const tok of queryTokens) {
      if (titleTokens.has(tok)) {
        score += 4.5;
        matched.push(tok);
      } else if (contentTokens.has(tok)) {
        score += 2.2;
        matched.push(tok);
      } else if (childTokens.has(tok)) {
        score += 1.4;
        matched.push(tok);
      }
    }

    // Prefer a specific subtopic gently over its broad parent when tied
    if (cand.type === 'subtopic' && score > 0) {
      score += 0.5;
    }

    if (score >= 2.2) {
      scored.push({
        nodeId: cand.id,
        title: cand.title,
        type: cand.type,
        pathLabel: buildPathLabel(cand, nodeById),
        score,
        matchedTerms: [...new Set(matched)].slice(0, 3),
        confidence: score >= 6 ? 'strong' : score >= 3.5 ? 'moderate' : 'low',
      });
    }
  }

  scored.sort((a, b) => b.score - a.score);
  const top = scored.slice(0, limit);

  if (top.length === 0) {
    return {
      best: null,
      alternatives: [],
      uncertain: true,
      note: 'No strong match found — choose a topic manually or create a new one.',
    };
  }

  return {
    best: top[0],
    alternatives: top.slice(1),
    uncertain: top[0].confidence === 'low',
    note:
      top[0].confidence === 'low'
        ? `Weak match based on: ${top[0].matchedTerms.join(', ')}. Please double-check.`
        : `Matched: ${top[0].matchedTerms.join(', ')}`,
  };
}
