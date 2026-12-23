/**
 * Pure URL detection and source-title helpers.
 *
 * Never alters or removes text from the user's knowledge entry — only
 * detects URLs so they can optionally become linked Source nodes.
 */

const URL_REGEX = /https?:\/\/[^\s<>()"']+/gi;

export function normalizeUrl(rawUrl) {
  return String(rawUrl || '')
    .trim()
    .replace(/[.,;:!?)]+$/, '');
}

export function extractUrlsFromText(text) {
  const matches = String(text || '').match(URL_REGEX) || [];
  const unique = [];
  const seen = new Set();

  for (const raw of matches) {
    const clean = normalizeUrl(raw);
    const key = clean.toLowerCase();
    if (!seen.has(key) && clean.length > 10) {
      seen.add(key);
      unique.push(clean);
    }
  }
  return unique;
}

export function deriveSourceTitleFromUrl(url) {
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^www\./, '');
    const segment = parsed.pathname
      .split('/')
      .filter(Boolean)
      .slice(-1)[0];

    if (!segment || segment.length < 2) {
      return host;
    }

    const readable = decodeURIComponent(segment)
      .replace(/[-_]+/g, ' ')
      .replace(/\.(html?|pdf|php|aspx?)$/i, '')
      .trim();

    if (!readable || readable.length < 2) return host;
    const capped = readable.length > 42 ? `${readable.slice(0, 42).trim()}…` : readable;
    return `${host} — ${capped.charAt(0).toUpperCase()}${capped.slice(1)}`;
  } catch {
    return url.slice(0, 48);
  }
}
