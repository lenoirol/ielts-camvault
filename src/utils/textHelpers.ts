const ABBREVIATIONS = new Set([
  'mr',
  'mrs',
  'ms',
  'dr',
  'prof',
  'sr',
  'jr',
  'vs',
  'etc',
  'e.g',
  'i.e',
  'fig',
  'no',
  'st',
  'u.s',
  'u.k',
]);

function isSentenceBoundary(text: string, index: number): boolean {
  const ch = text[index];
  if (ch === '\n') return true;
  if (ch !== '.' && ch !== '!' && ch !== '?') return false;

  // Check if followed by closing quote/bracket + whitespace or end of string
  let nextIdx = index + 1;
  while (nextIdx < text.length && ['"', "'", '”', '’', ')', ']'].includes(text[nextIdx])) {
    nextIdx++;
  }
  if (nextIdx < text.length && !/\s/.test(text[nextIdx])) {
    // e.g. 40.5 or e.g. without space
    return false;
  }

  if (ch === '.') {
    // Check preceding word for common abbreviations
    const before = text.slice(Math.max(0, index - 10), index).trim();
    const lastToken = before.split(/\s+/).pop()?.toLowerCase().replace(/^['"([“‘]+/, '') ?? '';
    if (ABBREVIATIONS.has(lastToken)) return false;
  }

  return true;
}

/**
 * Extracts the exact sentence containing the highlighted character range [startOffset, endOffset].
 */
export function extractSentenceAtOffsets(
  fullText: string,
  startOffset: number,
  endOffset: number
): string {
  if (!fullText.trim()) return '';

  const safeStart = Math.max(0, Math.min(startOffset, fullText.length - 1));
  const safeEnd = Math.max(safeStart, Math.min(endOffset, fullText.length));

  let left = safeStart;
  while (left > 0) {
    if (isSentenceBoundary(fullText, left - 1)) {
      break;
    }
    left--;
  }

  // Advance past any closing quote right after previous period
  while (left < safeStart && ['"', "'", '”', '’', ')', ']', ' ', '\t', '\n'].includes(fullText[left])) {
    left++;
  }

  let right = safeEnd;
  while (right < fullText.length) {
    if (isSentenceBoundary(fullText, right)) {
      if (fullText[right] !== '\n') {
        right++;
        while (right < fullText.length && ['"', "'", '”', '’', ')', ']'].includes(fullText[right])) {
          right++;
        }
      }
      break;
    }
    right++;
  }

  let sentence = fullText.slice(left, right).replace(/\s+/g, ' ').trim();

  // Strip standalone IELTS Reading paragraph letter prefix like "A Humans..." -> "Humans..."
  sentence = sentence.replace(/^[A-I]\s+(?=[A-Z'“"])/, '');

  return sentence;
}

/**
 * Cleans up broken line-wraps when copying text from Cambridge IELTS PDFs.
 */
export function cleanPdfText(raw: string): string {
  return raw
    .replace(/\r\n/g, '\n')
    // Rejoin hyphenated line breaks: "sugar-\ngrowing" -> "sugar-growing" or "inter-\nnational"
    .replace(/([a-zA-Z])\uFFFD?\s*\n\s*([a-z])/g, '$1$2')
    .replace(/([a-zA-Z])-\n([a-zA-Z])/g, '$1-$2')
    // Preserve paragraph breaks (double newline or newline before section letter A-H)
    .replace(/\n{2,}/g, '@@PARA_BREAK@@')
    .replace(/\n(?=[A-H]\s+[A-Z'“"])/g, '@@PARA_BREAK@@')
    // Collapse single line-wrap newlines into spaces
    .replace(/\n+/g, ' ')
    .replace(/[ \t]{2,}/g, ' ')
    .replaceAll('@@PARA_BREAK@@', '\n\n')
    .trim();
}

export interface ClozeSegment {
  text: string;
  isBlank: boolean;
  originalMatch?: string;
}

/**
 * Splits contextSentence into normal text and blanked phrase segments for Cloze Test & highlighting.
 */
export function splitSentenceByPhrase(sentence: string, phrase: string): ClozeSegment[] {
  const cleanPhrase = phrase.trim();
  if (!cleanPhrase || !sentence) {
    return [{ text: sentence, isBlank: false }];
  }

  const escaped = cleanPhrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const contiguousRegex = new RegExp(`(${escaped})`, 'gi');

  if (contiguousRegex.test(sentence)) {
    const parts = sentence.split(contiguousRegex);
    return parts
      .filter((part) => part.length > 0)
      .map((part) =>
        part.toLowerCase() === cleanPhrase.toLowerCase()
          ? { text: '_______', isBlank: true, originalMatch: part }
          : { text: part, isBlank: false }
      );
  }

  // Fallback for non-contiguous collocations (e.g., "burgeoning sector" inside "burgeoning machine-learning sector")
  const words = cleanPhrase.split(/\s+/).filter(Boolean);
  if (words.length > 1) {
    const segments: ClozeSegment[] = [];
    let cursor = 0;
    let matchedAny = false;

    for (const word of words) {
      const wordEscaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const wordRegex = new RegExp(`\\b${wordEscaped}\\b`, 'i');
      const slice = sentence.slice(cursor);
      const match = wordRegex.exec(slice);
      if (match && match.index !== undefined) {
        matchedAny = true;
        if (match.index > 0) {
          segments.push({ text: slice.slice(0, match.index), isBlank: false });
        }
        segments.push({
          text: '_______',
          isBlank: true,
          originalMatch: match[0],
        });
        cursor += match.index + match[0].length;
      }
    }

    if (matchedAny) {
      if (cursor < sentence.length) {
        segments.push({ text: sentence.slice(cursor), isBlank: false });
      }
      return segments;
    }
  }

  return [{ text: sentence, isBlank: false }];
}

export function normalizeAnswer(value: string): string {
  return value
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/[^a-z0-9'\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function isClozeAnswerCorrect(userInput: string, targetPhrase: string): boolean {
  const normalizedUser = normalizeAnswer(userInput);
  const normalizedTarget = normalizeAnswer(targetPhrase);
  if (!normalizedUser || !normalizedTarget) return false;
  if (normalizedUser === normalizedTarget) return true;

  // Also accept UK/US -ise / -ize spelling variants (e.g. jeopardises vs jeopardizes)
  const unifySpelling = (s: string) => s.replace(/iz(e|es|ed|ing)\b/g, 'is$1');
  return unifySpelling(normalizedUser) === unifySpelling(normalizedTarget);
}
