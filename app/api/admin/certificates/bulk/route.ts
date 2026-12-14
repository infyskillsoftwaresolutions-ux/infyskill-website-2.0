import { NextResponse } from 'next/server';
import { readJson, withAdmin } from '@/lib/server/admin-api';
import { logActivity } from '@/lib/server/db';
import { idsTaken, insertMany, validate, type CertInput } from '@/lib/server/certificates-store';

export const runtime = 'nodejs';

const MAX_ROWS = 1000;

/**
 * Bulk upload. { rows: [...], save: boolean }
 * Always checks every row first; with save=true and no problems, adds them all in one go.
 */
export async function POST(req: Request) {
  return withAdmin(req, async admin => {
    const body = await readJson(req);
    const rows = Array.isArray(body?.rows) ? (body.rows as Record<string, unknown>[]).slice(0, MAX_ROWS + 1) : null;
    if (!rows || !rows.length) return NextResponse.json({ message: 'Add at least one row.' }, { status: 400 });
    if (rows.length > MAX_ROWS) return NextResponse.json({ message: `Up to ${MAX_ROWS} rows at a time.` }, { status: 413 });

    const checked = rows.map(r => validate(r && typeof r === 'object' ? r : {}));
    const ids = checked.map((c, i) => c.value?.certId ?? String(rows[i]?.certId ?? '').toUpperCase());
    const taken = idsTaken(ids.filter(Boolean));
    const seen = new Map<string, number>();
    const results = checked.map((c, i) => {
      const problems = Object.values(c.errors);
      const id = ids[i];
      if (id && taken.has(id)) problems.push('This ID is already on the website.');
      if (id && seen.has(id)) problems.push(`Same ID as row ${seen.get(id)! + 1}.`);
      if (id) seen.set(id, i);
      return { row: i + 1, ok: problems.length === 0, problems };
    });
    const bad = results.filter(r => !r.ok).length;

    if (!body?.save || bad) return NextResponse.json({ results, ready: results.length - bad, bad });

    const values = checked.map(c => c.value as CertInput);
    const { added } = insertMany(values, admin.email, 'bulk');
    logActivity(admin.email, 'added', `${added} certificates by bulk upload`);
    return NextResponse.json({ saved: added });
  });
}
