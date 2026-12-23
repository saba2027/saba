export interface HighlightSegment {
  text: string;
  highlighted: boolean;
}

const DIACRITICS_REGEX = /[\u064B-\u065F\u0670\u0640]/;

function normalizeChar(ch: string): string {
  if (ch === 'أ' || ch === 'إ' || ch === 'آ' || ch === 'ٱ') return 'ا';
  if (ch === 'ى') return 'ي';
  if (ch === 'ة') return 'ه';
  return ch.toLowerCase();
}

/**
 * تطبيع النص العربي والإنجليزي مع إزالة التشكيل وتوحيد الألف والهاء/التاء المربوطة.
 */
export function normalizeSearchText(text: string): string {
  let out = '';
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (DIACRITICS_REGEX.test(ch)) continue;
    out += normalizeChar(ch);
  }
  return out;
}

/**
 * بناء نسخة مُطبّعة مع خريطة فهارس تعيد كل حرف لموقعه الأصلي في النص.
 */
function buildNormalizedWithMap(text: string): {
  normalized: string;
  origStart: number[];
  origEnd: number[];
} {
  let normalized = '';
  const origStart: number[] = [];
  const origEnd: number[] = [];

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (DIACRITICS_REGEX.test(ch)) {
      if (origEnd.length > 0) {
        origEnd[origEnd.length - 1] = i + 1;
      }
      continue;
    }
    normalized += normalizeChar(ch);
    origStart.push(i);
    origEnd.push(i + 1);
  }

  return { normalized, origStart, origEnd };
}

/**
 * استخراج كلمات البحث المميزة بعد التطبيع (حتى 8 كلمات لتجنب التكرار الزائد).
 */
export function extractSearchTerms(query: string): string[] {
  const normalized = normalizeSearchText(query).trim();
  if (!normalized) return [];
  const unique = new Set<string>();
  for (const part of normalized.split(/\s+/)) {
    if (part.length > 0) {
      unique.add(part);
      if (unique.size >= 8) break;
    }
  }
  return [...unique].sort((a, b) => b.length - a.length);
}

/**
 * تقسيم النص الأصلي إلى أجزاء عادية ومُبرَزة دون تغيير التشكيل أو الإملاء الأصلي.
 */
export function splitHighlightSegments(
  text: string,
  query: string,
): HighlightSegment[] {
  if (!text) return [];
  const terms = extractSearchTerms(query);
  if (terms.length === 0) return [{ text, highlighted: false }];

  const { normalized, origStart, origEnd } = buildNormalizedWithMap(text);
  const ranges: [number, number][] = [];

  for (const term of terms) {
    let from = 0;
    while (from < normalized.length) {
      const idx = normalized.indexOf(term, from);
      if (idx === -1) break;
      const start = origStart[idx];
      const end = origEnd[idx + term.length - 1];
      if (start !== undefined && end !== undefined && end > start) {
        ranges.push([start, end]);
      }
      from = idx + Math.max(1, term.length);
    }
  }

  if (ranges.length === 0) return [{ text, highlighted: false }];

  ranges.sort((a, b) => a[0] - b[0] || b[1] - a[1]);

  const merged: [number, number][] = [ranges[0]];
  for (let i = 1; i < ranges.length; i++) {
    const [s, e] = ranges[i];
    const last = merged[merged.length - 1];
    if (s <= last[1]) {
      last[1] = Math.max(last[1], e);
    } else {
      merged.push([s, e]);
    }
  }

  const segments: HighlightSegment[] = [];
  let cursor = 0;
  for (const [s, e] of merged) {
    if (s > cursor) {
      segments.push({ text: text.slice(cursor, s), highlighted: false });
    }
    segments.push({ text: text.slice(s, e), highlighted: true });
    cursor = e;
  }
  if (cursor < text.length) {
    segments.push({ text: text.slice(cursor), highlighted: false });
  }

  return segments;
}

/**
 * حساب عدد الكلمات المطابقة داخل نص واحد.
 */
export function countMatchesInText(text: string, query: string): number {
  const segments = splitHighlightSegments(text, query);
  let count = 0;
  for (const seg of segments) {
    if (seg.highlighted) count += 1;
  }
  return count;
}

/**
 * التحقق مما إذا كان النص يطابق عبارة البحث.
 */
export function matchesSearchQuery(text: string, query: string): boolean {
  return countMatchesInText(text, query) > 0;
}
