// Reads the InfySkill certificate register (a Google Sheet shared as "Anyone with the link: Viewer").
// Tab: "Certificate Details" (found by its permanent ID, so renaming it is safe).
//
// The sheet may have a title, notes or summary boxes above the table, so we don't assume the
// headers are in row 1: we find the row that contains a "Certificateid" header and read below it.
// Columns are matched by header name (any order, any case, spaces ignored). The current headers are
// Name, Programme, Type, Designation, Duration, Certificate ID and Certificate Link; the older names
// (Workshopname, Internshipname, CourseDomain, Certificateid, CertificateDowlandLink, Role) also work.

import { getByCertId } from './server/certificates-store';

const SHEET_ID = process.env.CERTIFICATE_SHEET_ID || '1qBC88TxFjuINhXS14C3_e_3-yvushF0F6dr1lZfuD3s';
// The tab is found by its permanent ID ("gid" in the sheet's address), which stays the same when the
// tab is renamed. If that tab is ever deleted or replaced, we also try these tab names in order.
const SHEET_GID = process.env.CERTIFICATE_SHEET_GID || '2134609154'; // "Certificate Details"
const SHEET_TABS = (process.env.CERTIFICATE_SHEET_TAB || 'Certificate Details,Sheet1').split(',').map(t => t.trim()).filter(Boolean);
// headers=0 returns every row as-is (Google otherwise tries to merge rows into one header).
const csvUrl = (target: string) => `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:csv&headers=0&${target}`;
const SOURCES = [csvUrl(`gid=${SHEET_GID}`), ...SHEET_TABS.map(t => csvUrl(`sheet=${encodeURIComponent(t)}`))];

export type CertificateType = 'internship' | 'course' | 'workshop' | 'exam';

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

// Accepted header names for each field, after removing spaces and lower-casing.
const HEADERS = {
  id: ['certificateid', 'certificateno', 'certificatenumber', 'certid'],
  name: ['name', 'studentname', 'fullname'],
  programme: ['programme', 'program', 'workshopname', 'internshipname', 'coursedomain', 'coursename', 'course'],
  designation: ['designation', 'role'],
  duration: ['duration', 'dates'],
  link: ['certificatelink', 'certificatedowlandlink', 'certificatedownloadlink', 'downloadlink', 'link'],
  type: ['type', 'certificatetype'],
};
// Used only if the header row is missing: the sheet's column order,
// A Name, B Programme, C Type, D Designation, E Duration, F Certificate ID, G Certificate Link.
const FALLBACK_HEADER = ['name', 'programme', 'type', 'designation', 'duration', 'certificateid', 'certificatelink'];
const FALLBACK_ID_COLUMN = 5;
// Certificate IDs are a single word of letters, digits and dashes, e.g. INFY-FT-202604 or ISETAI202604.
const ID_LIKE = /^[A-Z0-9][A-Z0-9-]{3,}$/i;

/** Turns the sheet's rows into a lookup by certificate ID (upper case). First row wins for duplicate IDs. */
export function buildIndex(rows: string[][]): Map<string, Certificate> {
  const headerAt = rows.findIndex(r => r.some(c => HEADERS.id.includes(key(c))));
  // If the header row was deleted or overwritten, fall back to the tab's usual column order.
  const header = headerAt === -1 ? FALLBACK_HEADER : rows[headerAt].map(key);
  if (headerAt === -1 && !rows.some(r => ID_LIKE.test(clean(r[FALLBACK_ID_COLUMN])))) {
    throw new Error('Certificate sheet has no "Certificate ID" header');
  }
  const col = (names: string[]) => header.findIndex(h => names.includes(h));
  const c = {
    id: col(HEADERS.id),
    name: col(HEADERS.name),
    programme: col(HEADERS.programme),
    designation: col(HEADERS.designation),
    duration: col(HEADERS.duration),
    link: col(HEADERS.link),
    type: col(HEADERS.type),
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

async function loadIndex(url: string, fresh = false): Promise<Map<string, Certificate>> {
  // Cache the sheet for 5 minutes so every check doesn't download it again (imports read it fresh).
  const res = await fetch(url, fresh ? { cache: 'no-store' } : { next: { revalidate: 300 } });
  if (!res.ok) throw new Error(`Sheet request failed: ${res.status}`);
  const type = res.headers.get('content-type') ?? '';
  // A private sheet returns a Google sign-in page instead of CSV.
  if (!type.includes('csv')) throw new Error(`Sheet did not return CSV (${type}). Is it shared as "Anyone with the link"?`);
  return buildIndex(parseCsv(await res.text()));
}

/** Certificates as recorded in the admin database; revoked ones say so. */
export type CheckedCertificate = Certificate & { status: 'valid' | 'revoked'; revokedReason?: string };

// The Google Sheet is still checked for IDs that aren't in the admin database yet, while staff move
// over. Set CERTIFICATE_SHEET_FALLBACK=off once everything is managed in /admin.
const SHEET_FALLBACK = process.env.CERTIFICATE_SHEET_FALLBACK !== 'off';

export async function findCertificate(id: string): Promise<CheckedCertificate | null> {
  try {
    const row = getByCertId(id);
    if (row) {
      return {
        id: row.certId,
        name: row.name,
        programme: row.programme,
        designation: row.designation,
        duration: row.duration,
        type: row.type,
        link: /^https:\/\//i.test(row.link) ? row.link : '',
        status: row.status,
        ...(row.status === 'revoked' ? { revokedReason: row.revokedReason } : {}),
      };
    }
  } catch (error) {
    // The database should always be there; if it isn't, the sheet still answers.
    console.error('Certificate database lookup failed', error);
  }
  if (!SHEET_FALLBACK) return null;
  const found = await findInSheet(id);
  return found ? { ...found, status: 'valid' } : null;
}

async function findInSheet(id: string): Promise<Certificate | null> {
  const errors: string[] = [];
  for (const url of SOURCES) {
    try {
      const index = await loadIndex(url);
      return index.get(id.trim().toUpperCase()) ?? null;
    } catch (error) {
      errors.push(error instanceof Error ? error.message : String(error));
    }
  }
  throw new Error(`Certificate table not found in the sheet: ${errors.join(' | ')}`);
}

/** Every certificate in the sheet right now (read fresh), for the one-click import in /admin. */
export async function sheetCertificates(): Promise<Certificate[]> {
  const errors: string[] = [];
  for (const url of SOURCES) {
    try {
      return [...(await loadIndex(url, true)).values()];
    } catch (error) {
      errors.push(error instanceof Error ? error.message : String(error));
    }
  }
  throw new Error(`Certificate table not found in the sheet: ${errors.join(' | ')}`);
}
