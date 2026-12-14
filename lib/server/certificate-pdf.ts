// Builds the certificate PDF (A4 landscape) for one certificate: Internship, Course or Workshop
// completion, with a QR code that opens the public verify page for its ID.
// Uses the InfySkill design when its background is on the server, otherwise a plain fallback.
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from 'pdf-lib';
import QRCode from 'qrcode';
import fontkit from '@pdf-lib/fontkit';
import { formatDuration, nameCase, titleCase } from '../certificate-format';
import type { CertRow } from './certificates-store';
import { dataDir } from './schema.mjs';

const SITE = (process.env.NEXT_PUBLIC_APP_URL || 'https://www.infyskill.in').replace(/\/$/, '');
const COMPANY = 'InfySkill EduTech Pvt. Ltd.';

const NAVY = rgb(0.059, 0.118, 0.29);
const BLUE = rgb(0.31, 0.42, 1);
const GOLD = rgb(0.77, 0.6, 0.18);
const GREY = rgb(0.36, 0.39, 0.47);
const LIGHT = rgb(0.93, 0.94, 0.97);

const TITLES: Record<string, string> = {
  internship: 'INTERNSHIP COMPLETION',
  course: 'COURSE COMPLETION',
  workshop: 'WORKSHOP COMPLETION',
  '': 'COMPLETION',
};

export const certificateFileName = (c: Pick<CertRow, 'certId'>) => `InfySkill-Certificate-${c.certId}.pdf`;
export const verifyUrl = (certId: string) => `${SITE}/verify-certificate?id=${encodeURIComponent(certId)}`;

let logoBytes: Promise<Buffer> | null = null;
const logo = () => (logoBytes ??= readFile(path.join(process.cwd(), 'public', 'images', 'infyskill-logo.png')));

/** Standard PDF fonts only cover Western characters; anything else is simplified so the PDF never fails. */
function safe(font: PDFFont, text: string): string {
  try {
    font.encodeText(text);
    return text;
  } catch {
    return text
      .normalize('NFKD')
      .replace(/[̀-ͯ]/g, '')
      .replace(/[^\x20-\x7e]/g, '');
  }
}

function centred(page: PDFPage, text: string, font: PDFFont, size: number, y: number, color = NAVY, spacing = 0) {
  const t = safe(font, text);
  const width = font.widthOfTextAtSize(t, size) + spacing * Math.max(0, t.length - 1);
  let x = (page.getWidth() - width) / 2;
  if (!spacing) return page.drawText(t, { x, y, size, font, color });
  for (const ch of t) {
    page.drawText(ch, { x, y, size, font, color });
    x += font.widthOfTextAtSize(ch, size) + spacing;
  }
}

/** Dates as words: "from 1 Nov 2026 to 10 Dec 2026", "on 14 Nov 2026", or the text as written. */
function dates(duration: string): { phrase: string; issued: string } {
  const today = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' }).format(new Date());
  if (!duration.trim()) return { phrase: '', issued: today };
  const { text } = formatDuration(duration);
  const parts = text.split(' – ');
  if (parts.length === 2) return { phrase: `from ${parts[0]} to ${parts[1]}`, issued: parts[1] };
  if (/\d{4}$/.test(text)) return { phrase: `on ${text}`, issued: text };
  return { phrase: `(${text})`, issued: today };
}

type Word = { text: string; font: PDFFont };

/** Draws a paragraph centred on the page, wrapping words (each may use its own font). Returns the y below it. */
function paragraph(page: PDFPage, words: Word[], size: number, maxWidth: number, y: number, lineHeight: number) {
  const space = (f: PDFFont) => f.widthOfTextAtSize(' ', size);
  const lines: Word[][] = [[]];
  let width = 0;
  for (const w of words) {
    const ww = w.font.widthOfTextAtSize(w.text, size);
    const line = lines[lines.length - 1];
    const add = line.length ? space(w.font) + ww : ww;
    if (line.length && width + add > maxWidth) {
      lines.push([w]);
      width = ww;
    } else {
      line.push(w);
      width += add;
    }
  }
  for (const line of lines) {
    const lw = line.reduce((s, w, i) => s + w.font.widthOfTextAtSize(w.text, size) + (i ? space(w.font) : 0), 0);
    let x = (page.getWidth() - lw) / 2;
    for (const [i, w] of line.entries()) {
      if (i) x += space(w.font);
      page.drawText(w.text, { x, y, size, font: w.font, color: w.font === words[0]?.font ? GREY : NAVY });
      x += w.font.widthOfTextAtSize(w.text, size);
    }
    y -= lineHeight;
  }
  return y;
}

/** Plain fallback design, used only when the InfySkill background isn't on the server. */
async function renderDraft(c: CertRow): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  pdf.setTitle(`Certificate ${c.certId}`);
  pdf.setAuthor(COMPANY);
  pdf.setSubject(`${TITLES[c.type] ?? 'Completion'} certificate`);
  pdf.setCreator('www.infyskill.in');

  const page = pdf.addPage([841.89, 595.28]);
  const W = page.getWidth();
  const H = page.getHeight();
  const [sans, sansBold, sansItalic, serifBold, script] = await Promise.all([
    pdf.embedFont(StandardFonts.Helvetica),
    pdf.embedFont(StandardFonts.HelveticaBold),
    pdf.embedFont(StandardFonts.HelveticaOblique),
    pdf.embedFont(StandardFonts.TimesRomanBold),
    pdf.embedFont(StandardFonts.TimesRomanBoldItalic),
  ]);

  // Frame: navy border, thin gold inner line, gold corner marks.
  page.drawRectangle({ x: 0, y: 0, width: W, height: H, color: rgb(1, 1, 1) });
  page.drawRectangle({ x: 16, y: 16, width: W - 32, height: H - 32, borderColor: NAVY, borderWidth: 6 });
  page.drawRectangle({ x: 28, y: 28, width: W - 56, height: H - 56, borderColor: GOLD, borderWidth: 0.8 });
  const corner = (x: number, y: number, dx: number, dy: number) => {
    page.drawLine({ start: { x, y }, end: { x: x + 46 * dx, y }, thickness: 2.4, color: GOLD });
    page.drawLine({ start: { x, y }, end: { x, y: y + 46 * dy }, thickness: 2.4, color: GOLD });
  };
  corner(36, 36, 1, 1);
  corner(W - 36, 36, -1, 1);
  corner(36, H - 36, 1, -1);
  corner(W - 36, H - 36, -1, -1);

  // Logo.
  const img = await pdf.embedPng(await logo());
  const lh = 40;
  const lw = (img.width / img.height) * lh;
  page.drawImage(img, { x: (W - lw) / 2, y: H - 96, width: lw, height: lh });

  // Title.
  centred(page, 'CERTIFICATE', serifBold, 40, H - 160, NAVY, 6);
  centred(page, `OF ${TITLES[c.type] ?? 'COMPLETION'}`, sansBold, 12.5, H - 184, GOLD, 3.2);

  centred(page, 'This is to certify that', sansItalic, 13, H - 228, GREY);

  // Name, shrunk to fit.
  const name = safe(script, nameCase(c.name));
  let size = 38;
  while (size > 20 && script.widthOfTextAtSize(name, size) > 600) size -= 1;
  centred(page, name, script, size, H - 276, NAVY);
  page.drawLine({ start: { x: W / 2 - 200, y: H - 290 }, end: { x: W / 2 + 200, y: H - 290 }, thickness: 0.8, color: GOLD });

  // Body.
  const programme = safe(sansBold, titleCase(c.programme));
  const role = safe(sansBold, titleCase(c.designation || 'Intern'));
  const { phrase, issued } = dates(c.duration);
  const t = (s: string): Word[] => s.split(' ').filter(Boolean).map(text => ({ text: safe(sans, text), font: sans }));
  const b = (s: string): Word[] => s.split(' ').filter(Boolean).map(text => ({ text, font: sansBold }));
  const words: Word[] =
    c.type === 'internship'
      ? [...t('has successfully completed an internship as'), ...b(role), ...t('in'), ...b(programme), ...t(`at ${COMPANY} ${phrase}.`)]
      : c.type === 'course'
        ? [...t('has successfully completed the course'), ...b(programme), ...t(`conducted by ${COMPANY} ${phrase}.`)]
        : c.type === 'workshop'
          ? [...t('has successfully completed the workshop on'), ...b(programme), ...t(`conducted by ${COMPANY} ${phrase}.`)]
          : [...t('has successfully completed'), ...b(programme), ...t(`with ${COMPANY} ${phrase}.`)];
  paragraph(page, words, 13.5, 590, H - 326, 21);

  // Footer: issue date (left), signatory (centre), QR (right).
  const baseY = 92;
  page.drawLine({ start: { x: 96, y: baseY + 22 }, end: { x: 266, y: baseY + 22 }, thickness: 0.8, color: NAVY });
  page.drawText(safe(sansBold, issued), { x: 96 + (170 - sansBold.widthOfTextAtSize(safe(sansBold, issued), 12)) / 2, y: baseY + 30, size: 12, font: sansBold, color: NAVY });
  page.drawText('Date of issue', { x: 96 + (170 - sans.widthOfTextAtSize('Date of issue', 10.5)) / 2, y: baseY + 6, size: 10.5, font: sans, color: GREY });

  page.drawLine({ start: { x: W / 2 - 95, y: baseY + 22 }, end: { x: W / 2 + 95, y: baseY + 22 }, thickness: 0.8, color: NAVY });
  centred(page, 'Authorised Signatory', sansBold, 11, baseY + 6, NAVY);
  centred(page, COMPANY, sans, 9.5, baseY - 8, GREY);

  const qr = await pdf.embedPng(await QRCode.toBuffer(verifyUrl(c.certId), { type: 'png', margin: 1, width: 360, errorCorrectionLevel: 'M', color: { dark: '#0f1e4a', light: '#ffffff' } }));
  const qs = 76;
  const qx = W - 96 - qs;
  page.drawRectangle({ x: qx - 5, y: baseY - 14, width: qs + 10, height: qs + 10, color: LIGHT });
  page.drawImage(qr, { x: qx, y: baseY - 9, width: qs, height: qs });
  const scan = 'Scan to verify';
  page.drawText(scan, { x: qx + (qs - sans.widthOfTextAtSize(scan, 9)) / 2, y: baseY - 28, size: 9, font: sans, color: GREY });

  // Bottom strip: certificate ID and where to verify it.
  const foot = `Certificate ID: ${c.certId}   |   Verify at ${SITE.replace(/^https?:\/\//, '')}/verify-certificate`;
  centred(page, foot, sans, 9, 42, BLUE);

  return pdf.save();
}

// ---------------------------------------------------------------------------------------------
// InfySkill design (matches the certificates made in Canva). The background — gold frame,
// watermark, logo, signature, company seal and ISO badge — is a PDF kept on the server at
// data/certificate/background.pdf, never in Git (the repository is public).
// Positions below were measured on that design (A4 landscape, 841.89 × 595.28 pt).


const FONT_DIR = path.join(process.cwd(), 'assets', 'certificate-fonts');
const font = (file: string) => readFile(path.join(FONT_DIR, file));
const backgroundFile = () => path.join(dataDir(), 'certificate', 'background.pdf');

const INK = rgb(0.07, 0.07, 0.09);
const DEEP_BLUE = rgb(0.12, 0.24, 0.49);
const BRAND_BLUE = rgb(0.36, 0.47, 0.96);
const LINK_BLUE = rgb(0.23, 0.36, 0.86);

const SUBTITLE: Record<string, string> = {
  internship: 'OF INTERNSHIP COMPLETION',
  course: 'OF COURSE COMPLETION',
  workshop: 'OF WORKSHOP COMPLETION',
  '': 'OF COMPLETION',
};

const MONTH_NO: Record<string, string> = { Jan: '01', Feb: '02', Mar: '03', Apr: '04', May: '05', Jun: '06', Jul: '07', Aug: '08', Sep: '09', Oct: '10', Nov: '11', Dec: '12' };
/** "1 Dec 2026" → "01-12-2026" (the style printed on InfySkill certificates). */
function dmy(day: string): string {
  const m = day.match(/^(\d{1,2}) ([A-Z][a-z]{2}) (\d{4})$/);
  return m ? `${m[1].padStart(2, '0')}-${MONTH_NO[m[2]]}-${m[3]}` : day;
}

function period(duration: string) {
  const { text, length } = duration.trim() ? formatDuration(duration) : { text: '', length: '' };
  const parts = text ? text.split(' – ') : [];
  const range = parts.length === 2 ? `from ${parts[0]} to ${parts[1]}` : /\d{4}$/.test(text) ? `on ${text}` : '';
  const end = parts.length === 2 ? parts[1] : /\d{4}$/.test(text) ? text : '';
  const len = length.replace(/^(\d+) (\w)/, (_, n: string, c: string) => `${n} ${c.toUpperCase()}`); // "3 months" → "3 Months"
  return { range, end, len };
}

function spaced(page: PDFPage, text: string, f: PDFFont, size: number, y: number, color: ReturnType<typeof rgb>, spacing: number, cx = page.getWidth() / 2) {
  const t = safe(f, text);
  const w = f.widthOfTextAtSize(t, size) + spacing * Math.max(0, t.length - 1);
  let x = cx - w / 2;
  for (const ch of t) {
    page.drawText(ch, { x, y, size, font: f, color });
    x += f.widthOfTextAtSize(ch, size) + spacing;
  }
}

function centreAt(page: PDFPage, text: string, f: PDFFont, size: number, cx: number, y: number, color = INK) {
  const t = safe(f, text);
  page.drawText(t, { x: cx - f.widthOfTextAtSize(t, size) / 2, y, size, font: f, color });
}

/** Largest size (down to min) at which the text fits the width. */
function fit(f: PDFFont, text: string, size: number, min: number, width: number) {
  while (size > min && f.widthOfTextAtSize(text, size) > width) size -= 0.5;
  return size;
}

function wrap(f: PDFFont, text: string, size: number, width: number): string[] {
  const lines: string[] = [];
  let line = '';
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const next = line ? `${line} ${word}` : word;
    if (line && f.widthOfTextAtSize(next, size) > width) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

async function renderDesigned(c: CertRow, background: Buffer): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  pdf.registerFontkit(fontkit);
  pdf.setTitle(`Certificate ${c.certId}`);
  pdf.setAuthor(COMPANY);
  pdf.setSubject(c.type === 'exam' ? 'Certificate of achievement' : `Certificate ${SUBTITLE[c.type]?.toLowerCase() ?? 'of completion'}`);
  pdf.setCreator('www.infyskill.in');

  const [bg] = await pdf.embedPdf(background, [0]);
  const page = pdf.addPage([bg.width, bg.height]);
  page.drawPage(bg, { x: 0, y: 0, width: bg.width, height: bg.height });
  const W = page.getWidth();

  const [display, serif, serifBold, caps] = await Promise.all([
    font('playfair-display-latin-400-normal.woff'),
    font('literata-latin-400-normal.woff'),
    font('literata-latin-700-normal.woff'),
    font('alegreya-latin-500-normal.woff'),
  ]).then(files => Promise.all(files.map(b => pdf.embedFont(b, { subset: true }))));

  const type = c.type;
  if (type === 'exam') return renderExam(pdf, page, c, { display, serif, serifBold, caps });
  const { range, end, len } = period(c.duration);
  const programme = titleCase(c.programme.trim());
  const role = titleCase((c.designation || 'Intern').trim());

  // Heading.
  spaced(page, 'CERTIFICATE', display, 37, 434.4, INK, 3.6);
  spaced(page, SUBTITLE[type] ?? 'OF COMPLETION', display, type ? 18.5 : 20, 397, DEEP_BLUE, 1.8);
  spaced(page, type === 'internship' ? 'THIS IS TO CERTIFY THAT' : 'THIS CERTIFICATE IS AWARDED TO', caps, 12.5, 363.6, INK, 3.4);

  // Name (capitals, above the gold line that is part of the background).
  const name = safe(serifBold, c.name.trim().toUpperCase());
  centreAt(page, name, serifBold, fit(serifBold, name, 24, 15, 560), W / 2, 314);

  // What it was for, and the programme in brand blue.
  const forLine =
    type === 'internship' ? 'FOR SUCCESSFULLY COMPLETING THE INTERNSHIP IN'
      : type === 'workshop' ? 'FOR SUCCESSFULLY COMPLETING THE WORKSHOP ON'
        : type === 'course' ? 'FOR SUCCESSFULLY COMPLETING THE COURSE'
          : 'FOR SUCCESSFULLY COMPLETING';
  spaced(page, forLine, caps, 11.5, 268.9, INK, 3.1);
  const prog = safe(serifBold, programme);
  centreAt(page, prog, serifBold, fit(serifBold, prog, 29, 17, 640), W / 2, 221.9, BRAND_BLUE);

  // Closing sentence.
  const by = 'InfySkill EduTech Pvt. Ltd';
  const body =
    type === 'internship'
      ? `as ${role} at ${by}${range ? ` ${range}` : ''}${len ? ` (${len})` : ''}, carrying out all assigned work with dedication and professionalism.`
      : type === 'workshop'
        ? `conducted by ${by}${range ? ` ${range}` : ''}, having taken part in all the sessions and hands-on activities.`
        : `conducted by ${by}${len ? ` over a duration of ${len}` : range ? ` ${range}` : ''}, having fulfilled all course requirements with dedication and proficiency.`;
  let size = 15.5;
  let lines = wrap(serif, safe(serif, body), size, 690);
  while (lines.length > 2 && size > 12) lines = wrap(serif, safe(serif, body), (size -= 0.5), 690);
  lines.forEach((l, i) => centreAt(page, l, serif, size, W / 2, 188.5 - i * size * 1.5));

  // Signatory (the signature and seal are in the background).
  centreAt(page, 'Ganagalla Pravallika', serifBold, 11, 125.5, 70.1);
  centreAt(page, 'Co-Founder & CTO', serif, 11, 125.5, 52.7);
  centreAt(page, 'InfySkill EduTech Pvt.Ltd', serif, 11, 125.5, 36);

  // Date of issue, under the ISO badge.
  const issued = end ? dmy(end) : dmy(new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' }).format(new Date()).replace(/Sept/, 'Sep'));
  centreAt(page, `Date of Issue: ${issued}`, serif, 11.5, 428, 37.3);

  // QR code, certificate ID and the verify address (its underline is in the background).
  const cx = 672.5;
  const qr = await pdf.embedPng(await QRCode.toBuffer(verifyUrl(c.certId), { type: 'png', margin: 1, width: 400, errorCorrectionLevel: 'M' }));
  const qs = 66;
  page.drawRectangle({ x: cx - qs / 2 - 3, y: 77, width: qs + 6, height: qs + 6, color: rgb(1, 1, 1) });
  page.drawImage(qr, { x: cx - qs / 2, y: 80, width: qs, height: qs });
  centreAt(page, `Certificate id : ${c.certId}`, serif, 11.5, cx, 59.5);
  centreAt(page, 'https://www.infyskill.in/verify-certificate', serif, 11.5, cx, 39.2, LINK_BLUE);

  return pdf.save();
}

/** "52" or "52.5". */
const num = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(1));

/** Grade bands printed on exam certificates. */
export function examGrade(percent: number): string {
  if (percent >= 85) return 'Distinction';
  if (percent >= 70) return 'Merit';
  return 'Pass';
}

type Fonts = { display: PDFFont; serif: PDFFont; serifBold: PDFFont; caps: PDFFont };

/** Exam certificate: who qualified which exam, with score, percentage, grade, exam date and pass mark. */
async function renderExam(pdf: PDFDocument, page: PDFPage, c: CertRow, f: Fonts): Promise<Uint8Array> {
  const W = page.getWidth();
  spaced(page, 'CERTIFICATE', f.display, 37, 434.4, INK, 3.6);
  spaced(page, 'OF ACHIEVEMENT', f.display, 20, 397, DEEP_BLUE, 2.2);
  spaced(page, 'THIS IS TO CERTIFY THAT', f.caps, 12.5, 363.6, INK, 3.4);

  const name = safe(f.serifBold, c.name.trim().toUpperCase());
  centreAt(page, name, f.serifBold, fit(f.serifBold, name, 24, 15, 560), W / 2, 314);

  spaced(page, 'HAS SUCCESSFULLY QUALIFIED THE ONLINE CERTIFICATION EXAM', f.caps, 11, 272, INK, 2.6);
  const title = safe(f.serifBold, titleCase(c.programme.trim()));
  centreAt(page, title, f.serifBold, fit(f.serifBold, title, 27, 16, 640), W / 2, 233, BRAND_BLUE);

  // Score panel.
  const max = c.maxScore ?? 0;
  const score = c.score ?? 0;
  const percent = max > 0 ? Math.round((score / max) * 1000) / 10 : 0;
  const { end } = period(c.duration);
  const examDate = end ? dmy(end) : '';
  const cells: [string, string, boolean][] = [
    ['SCORE', max > 0 ? `${num(score)} / ${num(max)}` : '—', false],
    ['PERCENTAGE', max > 0 ? `${num(percent)}%` : '—', false],
    ['GRADE', max > 0 ? examGrade(percent) : '—', true],
    ['EXAM DATE', examDate || '—', false],
  ];
  const bw = 138, gap = 12, bh = 42, by = 168;
  let x = W / 2 - (cells.length * bw + (cells.length - 1) * gap) / 2;
  for (const [label, value, blue] of cells) {
    page.drawRectangle({ x, y: by, width: bw, height: bh, color: rgb(1, 1, 1), opacity: 0.88, borderColor: GOLD, borderWidth: 0.8, borderOpacity: 1 });
    spaced(page, label, f.caps, 7.5, by + bh - 13, GREY, 1.4, x + bw / 2);
    const v = safe(f.serifBold, value);
    centreAt(page, v, f.serifBold, fit(f.serifBold, v, 15, 10, bw - 14), x + bw / 2, by + 9, blue ? BRAND_BLUE : INK);
    x += bw + gap;
  }
  const pass = c.passPercent != null ? `Pass mark ${num(c.passPercent)}%  ·  ` : '';
  const note = safe(f.serif, `${pass}Assessed online on InfyTrak by InfySkill EduTech Pvt. Ltd`);
  centreAt(page, note, f.serif, fit(f.serif, note, 10.5, 8, 420), W / 2, 152, GREY);

  // Signatory, date of issue, QR, ID and verify address — same places as the other certificates.
  centreAt(page, 'Ganagalla Pravallika', f.serifBold, 11, 125.5, 70.1);
  centreAt(page, 'Co-Founder & CTO', f.serif, 11, 125.5, 52.7);
  centreAt(page, 'InfySkill EduTech Pvt.Ltd', f.serif, 11, 125.5, 36);
  centreAt(page, `Date of Issue: ${examDate || dmy(new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' }).format(new Date()).replace(/Sept/, 'Sep'))}`, f.serif, 11.5, 428, 37.3);
  const cx = 672.5;
  const qr = await pdf.embedPng(await QRCode.toBuffer(verifyUrl(c.certId), { type: 'png', margin: 1, width: 400, errorCorrectionLevel: 'M' }));
  const qs = 66;
  page.drawRectangle({ x: cx - qs / 2 - 3, y: 77, width: qs + 6, height: qs + 6, color: rgb(1, 1, 1) });
  page.drawImage(qr, { x: cx - qs / 2, y: 80, width: qs, height: qs });
  centreAt(page, `Certificate id : ${c.certId}`, f.serif, 11.5, cx, 59.5);
  centreAt(page, 'https://www.infyskill.in/verify-certificate', f.serif, 11.5, cx, 39.2, LINK_BLUE);
  return pdf.save();
}

let backgroundCache: { at: number; bytes: Buffer | null } | null = null;
async function loadBackground(): Promise<Buffer | null> {
  // Re-checked every minute so a new background can be dropped onto the server without a restart.
  if (backgroundCache && Date.now() - backgroundCache.at < 60_000) return backgroundCache.bytes;
  const file = backgroundFile();
  const bytes = existsSync(file) ? await readFile(file) : null;
  backgroundCache = { at: Date.now(), bytes };
  return bytes;
}

export async function renderCertificatePdf(c: CertRow): Promise<Uint8Array> {
  const background = await loadBackground();
  return background ? renderDesigned(c, background) : renderDraft(c);
}
