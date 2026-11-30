// Display helpers for certificate records. The sheet stores most text in CAPITALS and dates in
// many formats, so we tidy them for display and fall back to the original text when unsure.

const KEEP_UPPER = new Set(['AI', 'ML', 'AIML', 'AI&ML', 'SQL', 'IOT', 'UI', 'UX', 'HTML', 'CSS', 'JS', 'IT', 'CSE', 'ECE', 'EEE', 'AWS', 'API', 'DSA', 'MERN', 'IEI', 'CRT', 'FDP', 'PHP', 'NLP', 'GPT', 'IBM', 'NPTEL']);
const KEEP_LOWER = new Set(['and', 'of', 'in', 'for', 'the', 'to', 'with', 'on', 'a', 'an']);

const isShouting = (s: string) => /[A-Z]/.test(s) && s === s.toUpperCase();

/** "GARIKAPATI DIVYAMSI" → "Garikapati Divyamsi", "B.RAJESH BABU" → "B.Rajesh Babu". Mixed-case text is left as typed. */
export function nameCase(s: string) {
  if (!isShouting(s)) return s;
  return s.toLowerCase().replace(/(^|[\s.'-])([a-z])/g, (_, p: string, c: string) => p + c.toUpperCase());
}

/** "DATA SCIENCE WITH ML PROGRAM" → "Data Science with ML Program". */
export function titleCase(s: string) {
  if (!isShouting(s)) return s;
  return s
    .split(' ')
    .map((w, i) => {
      if (KEEP_UPPER.has(w)) return w;
      const lower = w.toLowerCase();
      if (i > 0 && KEEP_LOWER.has(lower)) return lower;
      return lower.replace(/(^|[-/(&])([a-z])/g, (_, p: string, c: string) => p + c.toUpperCase());
    })
    .join(' ');
}

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
const SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
type Day = { y: number; m: number; d?: number };

function parseDay(raw: string): Day | null {
  const s = raw.toLowerCase().replace(/\s+/g, ' ').replace(/(\d)(st|nd|rd|th)\b/g, '$1').trim();
  let m = s.match(/^(\d{1,2})[-/. ](\d{1,2})[-/. ]\s?(\d{4})$/); // 02-06-2023, 05/05/2025
  if (m) return valid({ d: +m[1], m: +m[2] - 1, y: +m[3] });
  m = s.match(/^(\d{1,2})[- ]([a-z]{3})[a-z]*[- ]?\s?(\d{4})$/); // 7-nov-2023, 14-nov 2023, 20 nov 2023
  if (m) return valid({ d: +m[1], m: MONTHS.indexOf(m[2]), y: +m[3] });
  m = s.match(/^([a-z]{3})[a-z]* (\d{1,2}),? (\d{4})$/); // nov 20 2023
  if (m) return valid({ d: +m[2], m: MONTHS.indexOf(m[1]), y: +m[3] });
  m = s.match(/^([a-z]{3})[a-z]*[- ]{1,3}(\d{4})$/); // dec-2023, jan 2025, may - 2024
  if (m) return valid({ m: MONTHS.indexOf(m[1]), y: +m[2] });
  return null;
}

function valid(x: Day): Day | null {
  if (x.m < 0 || x.m > 11 || x.y < 2000 || x.y > 2100) return null;
  if (x.d !== undefined && (x.d < 1 || x.d > 31)) return null;
  return x;
}

const show = (x: Day) => `${x.d ? `${x.d} ` : ''}${SHORT[x.m]} ${x.y}`;

/**
 * "7-NOV-2023 TO 10-NOV-2023" → { text: "7 Nov 2023 – 10 Nov 2023", length: "4 days" }.
 * Anything we can't read confidently is returned as written.
 */
export function formatDuration(raw: string): { text: string; length: string } {
  const value = raw.trim();
  if (!value) return { text: '', length: '' };
  const parts = value.split(/\s+to\s+/i);
  const from = parseDay(parts[0]);
  const to = parts[1] ? parseDay(parts[1]) : null;
  if (parts.length === 1 && from) return { text: show(from), length: '' };
  if (!from || !to) return { text: titleCase(value), length: '' };

  let length = '';
  if (from.d && to.d) {
    const days = Math.round((Date.UTC(to.y, to.m, to.d) - Date.UTC(from.y, from.m, from.d)) / 86400000) + 1;
    if (days > 0 && days <= 45) length = `${days} day${days > 1 ? 's' : ''}`;
    else if (days > 45) {
      const months = Math.round(days / 30.44);
      length = `${months} months`;
    }
  } else {
    const months = (to.y - from.y) * 12 + (to.m - from.m) + 1;
    if (months > 0) length = `${months} month${months > 1 ? 's' : ''}`;
  }
  return { text: `${show(from)} – ${show(to)}`, length };
}
