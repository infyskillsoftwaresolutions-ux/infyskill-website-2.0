import { withAdmin } from '@/lib/server/admin-api';
import { logActivity } from '@/lib/server/db';
import { all } from '@/lib/server/certificates-store';

export const runtime = 'nodejs';

// Excel-friendly CSV (with a BOM so Excel reads Telugu/Indian names correctly).
// Cells starting with = + - @ are prefixed with ' so a spreadsheet never runs them as formulas.
const cell = (v: unknown) => {
  let s = String(v ?? '');
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

export async function GET(req: Request) {
  return withAdmin(req, admin => {
    const head = ['Name', 'Email', 'Programme', 'Type', 'Designation', 'Duration', 'Certificate ID', 'Certificate Link', 'Status', 'Revoked reason', 'Added on', 'Added by'];
    const lines = all().map(r =>
      [r.name, r.email, r.programme, r.type ? r.type[0].toUpperCase() + r.type.slice(1) : '', r.designation, r.duration, r.certId, r.link, r.status, r.revokedReason, r.createdAt.slice(0, 10), r.createdBy]
        .map(cell)
        .join(','),
    );
    logActivity(admin.email, 'exported', `${lines.length} certificates to Excel`);
    const date = new Date().toISOString().slice(0, 10);
    return new Response('﻿' + [head.join(','), ...lines].join('\r\n'), {
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="infyskill-certificates-${date}.csv"`,
        'Cache-Control': 'no-store',
      },
    });
  });
}
