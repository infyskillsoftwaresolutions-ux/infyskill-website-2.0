// Small pieces shared by admin pages (safe for server and client components).

export const TYPE_LABEL: Record<string, string> = { internship: 'Internship', course: 'Course', workshop: 'Workshop', exam: 'Exam', '': 'Not set' };

export function TypeTag({ type }: { type: string }) {
  return <span className={`tag ${type || 'none'}`}>{TYPE_LABEL[type] ?? type}</span>;
}

/** "Today, 10:42", "Yesterday", "2 Dec" or "2 Dec 2025", in India time. */
export function when(isoDate: string): string {
  const d = new Date(isoDate);
  if (Number.isNaN(d.getTime())) return '';
  const tz = 'Asia/Kolkata';
  const day = (x: Date) => new Intl.DateTimeFormat('en-CA', { timeZone: tz }).format(x);
  const now = new Date();
  const time = new Intl.DateTimeFormat('en-IN', { hour: 'numeric', minute: '2-digit', timeZone: tz }).format(d);
  if (day(d) === day(now)) return `Today, ${time}`;
  if (day(d) === day(new Date(now.getTime() - 86_400_000))) return `Yesterday, ${time}`;
  const sameYear = d.toLocaleString('en-IN', { year: 'numeric', timeZone: tz }) === now.toLocaleString('en-IN', { year: 'numeric', timeZone: tz });
  return new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', ...(sameYear ? {} : { year: 'numeric' }), timeZone: tz }).format(d);
}
