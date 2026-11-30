// Reads the InfySkill certificate register (a Google Sheet shared as "Anyone with the link: Viewer").
//
// The sheet may have a title, notes or summary boxes above the table, so we don't assume the
// headers are in row 1: we find the row that contains a "Certificateid" header and read below it.
// Columns are matched by header name (any order, any case): Certificateid, Name, Workshopname,
// Designation, Duration, CertificateDowlandLink and the optional Type.

const SHEET_ID = process.env.CERTIFICATE_SHEET_ID || '1qBC88TxFjuINhXS14C3_e_3-yvushF0F6dr1lZfuD3s';
const SHEET_TAB = process.env.CERTIFICATE_SHEET_TAB || 'Sheet1';
// headers=0 returns every row as-is (Google otherwise tries to merge rows into one header).
const SHEET_CSV_URL = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:csv&headers=0&sheet=${encodeURIComponent(SHEET_TAB)}`;

export type CertificateType = 'internship' | 'course' | 'workshop';

export type Certificate = {
  id: string;
  name: string;
  programme: string;
  designation: string;
  duration: string;
  /** From the sheet's Type column; empty when not filled in. */
  type: CertificateType | '';
  /** Link to the original certificate file, if the sheet has one. */
  link: string;
};

/** Minimal CSV parser (handles quoted fields, escaped quotes and line breaks inside quotes). */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') {
        field += '"';
        i++;
      } else if (ch === '"') quoted = false;
      else field += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ',') {
      row.push(field);
      field = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++;
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else field += ch;
  }
  if (field || row.length) {
    row.push(field);
    rows.push(row);
  }
  return rows;
}

const key = (s: string) => s.replace(/\s+/g, '').toLowerCase();
const clean = (s: string | undefined) => (s ?? '').replace(/ /g, ' ').replace(/\s+/g, ' ').trim();

function toType(value: string): CertificateType | '' {
  const v = value.toLowerCase();
  if (v.startsWith('intern')) return 'internship';
  if (v.startsWith('course')) return 'course';
  if (v.startsWith('workshop')) return 'workshop';
  return '';
}

/** Turns the sheet's rows into a lookup by certificate ID (upper case). First row wins for duplicate IDs. */
export function buildIndex(rows: string[][]): Map<string, Certificate> {
  const headerAt = rows.findIndex(r => r.some(c => key(c) === 'certificateid'));
  if (headerAt === -1) throw new Error('Certificate sheet has no "Certificateid" header');
  const header = rows[headerAt].map(key);
  const col = (name: string) => header.indexOf(name);
  const c = {
    id: col('certificateid'),
    name: col('name'),
    programme: col('workshopname'),
    designation: col('designation'),
    duration: col('duration'),
    link: col('certificatedowlandlink'),
    type: col('type'),
  };
  const get = (r: string[], i: number) => (i >= 0 ? clean(r[i]) : '');

  const index = new Map<string, Certificate>();
  for (const r of rows.slice(headerAt + 1)) {
    const id = get(r, c.id);
    if (!id || index.has(id.toUpperCase())) continue;
    const link = get(r, c.link);
    index.set(id.toUpperCase(), {
      id,
      name: get(r, c.name),
      programme: get(r, c.programme),
      designation: get(r, c.designation),
      duration: get(r, c.duration),
      type: toType(get(r, c.type)),
      link: /^https:\/\//i.test(link) ? link : '',
    });
  }
  return index;
}

export async function findCertificate(id: string): Promise<Certificate | null> {
  // Cache the sheet for 5 minutes so every check doesn't download it again.
  const res = await fetch(SHEET_CSV_URL, { next: { revalidate: 300 } });
  if (!res.ok) throw new Error(`Sheet request failed: ${res.status}`);
  const type = res.headers.get('content-type') ?? '';
  // A private sheet returns a Google sign-in page instead of CSV.
  if (!type.includes('csv')) throw new Error(`Sheet did not return CSV (${type}). Is it shared as "Anyone with the link"?`);
  const index = buildIndex(parseCsv(await res.text()));
  return index.get(id.trim().toUpperCase()) ?? null;
}
