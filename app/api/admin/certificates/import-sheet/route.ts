import { NextResponse } from 'next/server';
import { readJson, withAdmin } from '@/lib/server/admin-api';
import { logActivity } from '@/lib/server/db';
import { idsTaken, insertMany, validate, type CertInput } from '@/lib/server/certificates-store';
import { sheetCertificates } from '@/lib/certificates';

export const runtime = 'nodejs';

/**
 * Copies certificates from the Google Sheet into the admin database. Certificates already here are
 * left as they are (admin edits win), so it is safe to run again to pick up rows added to the sheet.
 * { save: false } only counts what would happen.
 */
export async function POST(req: Request) {
  return withAdmin(req, async admin => {
    const body = await readJson(req);
    let sheet;
    try {
      sheet = await sheetCertificates();
    } catch (error) {
      console.error('Sheet import failed', error);
      return NextResponse.json({ message: 'Could not read the Google Sheet. Is it still shared as “Anyone with the link”?' }, { status: 502 });
    }
    const taken = idsTaken(sheet.map(c => c.id.toUpperCase()));
    const fresh: CertInput[] = [];
    // Sheet rows are imported even if some details are missing (they were already public);
    // only a missing name or a broken ID stops a row.
    const problems: { id: string; problem: string }[] = [];
    for (const c of sheet) {
      if (taken.has(c.id.toUpperCase())) continue;
      const { value, errors } = validate({ ...c, certId: c.id });
      const hard = errors.certId || errors.name;
      if (hard) { problems.push({ id: c.id, problem: hard }); continue; }
      fresh.push(
        value ?? {
          certId: c.id.toUpperCase(),
          name: c.name.trim(),
          programme: c.programme.trim(),
          type: c.type,
          designation: c.designation.trim(),
          duration: c.duration.trim(),
          link: /^https:\/\//i.test(c.link) ? c.link : '',
          email: '',
        },
      );
    }
    const summary = { inSheet: sheet.length, alreadyHere: taken.size, toAdd: fresh.length, problems };
    if (!body?.save) return NextResponse.json(summary);
    const { added } = insertMany(fresh, admin.email, 'sheet');
    logActivity(admin.email, 'imported', `${added} certificates from the Google Sheet`);
    return NextResponse.json({ ...summary, added });
  });
}
