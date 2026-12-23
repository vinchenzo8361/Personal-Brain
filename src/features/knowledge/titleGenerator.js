/**
 * Local heuristic title generator (no paid APIs or external calls).
 *
 * Turns captured text into a concise, natural, editable title suggestion.
 */

const STOP_START = new Set([
  'a', 'an', 'the', 'that', 'this', 'these', 'those', 'it', 'its', 'there',
]);

function stripUrls(text) {
  return text.replace(/https?:\/\/\S+/gi, '').trim();
}

function toTitleCase(phrase) {
  const minor = new Set([
    'a', 'an', 'and', 'as', 'at', 'but', 'by', 'for', 'from', 'in', 'into',
    'of', 'on', 'or', 'the', 'to', 'via', 'with',
  ]);
  return phrase
    .split(/\s+/)
    .filter(Boolean)
    .map((word, index) => {
      const lower = word.toLowerCase();
      if (index > 0 && minor.has(lower)) return lower;
      if (word.toUpperCase() === word && word.length <= 4) return word; // preserve acronyms like CO2, EV, HVDC
      return lower.charAt(0).toUpperCase() + lower.slice(1);
    })
    .join(' ');
}

function clampWords(words, maxWords = 7) {
  if (words.length <= maxWords) return words.join(' ');
  return words.slice(0, maxWords).join(' ');
}

export function generateTitleFromContent(content, type = 'note') {
  const cleaned = stripUrls(String(content || ''))
    .replace(/\s+/g, ' ')
    .replace(/^[-*•\d.)\s]+/, '')
    .trim();

  if (!cleaned) return '';

  // Question entries keep their natural question framing
  if (type === 'question' || cleaned.endsWith('?')) {
    const firstQ = cleaned.split(/(?<=[?.!])\s+/)[0].replace(/[.!]+$/, '').trim();
    const words = firstQ.replace(/\?$/, '').split(/\s+/);
    const trimmed = clampWords(words, 8).replace(/[,:;]+$/, '');
    return `${trimmed.charAt(0).toUpperCase()}${trimmed.slice(1)}?`;
  }

  // Pull first sentence
  const firstSentence = cleaned.split(/[.!?\n]+/)[0].trim();

  // Pattern: "X need/require/use Y because..." -> "Why X need Y"
  const becauseMatch = firstSentence.match(/^(.{3,42}?)\s+because\s+/i);
  if (becauseMatch) {
    const core = becauseMatch[1].replace(/^(the|a|an)\s+/i, '').trim();
    const words = core.split(/\s+/);
    if (words.length >= 2 && words.length <= 7) {
      return toTitleCase(`Why ${core}`);
    }
  }

  // Pattern: "Trees absorb carbon dioxide through photosynthesis" -> "How Trees Absorb Carbon Dioxide"
  const throughMatch = firstSentence.match(
    /^([A-Za-z][A-Za-z0-9\s-]{2,36}?)\s+(absorb|absorbs|convert|converts|produce|produces|store|stores|generate|generates|reduce|reduces|cause|causes|move|moves|capture|captures)\s+([A-Za-z0-9\s-]{2,28}?)\s+(through|by|via|using)\b/i
  );
  if (throughMatch) {
    const subj = throughMatch[1].replace(/^(the|a|an)\s+/i, '').trim();
    const verb = throughMatch[2].trim();
    const obj = throughMatch[3].trim();
    return toTitleCase(clampWords(`How ${subj} ${verb} ${obj}`.split(/\s+/), 7));
  }

  // Pattern: "X is/are ..." -> focus cleanly on subject
  const isMatch = firstSentence.match(/^([A-Za-z0-9][A-Za-z0-9\s,&-]{2,38}?)\s+(is|are|refers to|means)\s+/i);
  if (isMatch) {
    const subj = isMatch[1].replace(/^(the|a|an)\s+/i, '').trim();
    const words = subj.split(/\s+/);
    if (words.length >= 1 && words.length <= 6) {
      return toTitleCase(subj);
    }
  }

  // Default: concise leading clause trimmed cleanly to <= 7 words
  const clause = firstSentence.split(/[,;:]/)[0].trim();
  const rawWords = clause.split(/\s+/).filter(Boolean);
  while (rawWords.length > 2 && STOP_START.has(rawWords[0].toLowerCase())) {
    rawWords.shift();
  }
  const finalWords = clampWords(rawWords, 7).replace(/[,:;.\-]+$/, '');
  return toTitleCase(finalWords);
}
