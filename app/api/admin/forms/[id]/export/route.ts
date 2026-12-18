import { withAdmin } from '@/lib/server/admin-api';
import { logActivity } from '@/lib/server/db';
import { getForm, listResponses } from '@/lib/server/forms-store';
import { csvCell } from '@/lib/csv';

export const runtime = 'nodejs';

const STATUS = { new: 'New', rejected: 'Rejected', issued: 'Certificate created' };
const when = (iso: string) => new Date(iso).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' });

export async function GET(req: Request, ctx: { params: Promise<{ id: string }> }) {
  return withAdmin(req, async admin => {
    const form = getForm(Number((await ctx.params).id));
    if (!form) return new Response('Not found', { status: 404 });
    const rows = listResponses(form).reverse();
    // Current questions first, then any that were removed from the form after students answered them.
    const cols = new Map(form.questions.map(q => [q.id, q.label]));
    for (const r of rows) for (const a of r.answers) if (!cols.has(a.id)) cols.set(a.id, a.label);
    const certificate = form.kind !== 'blank';
    const lines = [
      ['Submitted', ...cols.values(), ...(certificate ? ['Programme', 'Start date', 'End date'] : []), 'Status', 'Certificate ID'],
      ...rows.map(r => [when(r.createdAt), ...[...cols.keys()].map(id => r.answers.find(a => a.id === id)?.value ?? ''), ...(certificate ? [r.programme, r.startText, r.endText] : []), STATUS[r.status], r.certId ?? '']),
    ];
    logActivity(admin.email, 'exported', `${rows.length} responses of ${form.title}`);
    return new Response('\uFEFF' + lines.map(l => l.map(csvCell).join(',')).join('\r\n'), {
      headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="${form.slug}-responses.csv"`, 'Cache-Control': 'no-store' },
    });
  });
}
