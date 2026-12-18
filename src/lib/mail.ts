import nodemailer from 'nodemailer';
import { ImapFlow } from 'imapflow';
import { env } from './env';

export type Attachment = { filename: string; content: Buffer | string; contentType?: string };
export type Mail = { to?: string; subject: string; html: string; text: string; replyTo?: string; attachments?: Attachment[] };

// Defaults are the Tech Crafterz Titan mailbox. Only SMTP_PASS has to be set (never commit it).
const host = () => env('SMTP_HOST', 'smtp.titan.email');
const user = () => env('SMTP_USER', 'info@techcrafterz.com');
export const mailReady = () => Boolean(host() && user() && env('SMTP_PASS'));

const from = () => env('MAIL_FROM') || `Tech Crafterz <${user()}>`;
/** Where new leads, orders and payment notices go. Comma separated. */
export const inbox = () => env('MAIL_TO') || user();

let transport: nodemailer.Transporter | null = null;
const smtp = () => {
  if (!transport) {
    const port = Number(env('SMTP_PORT', '465'));
    transport = nodemailer.createTransport({
      host: host(),
      port,
      secure: env('SMTP_SECURE') ? env('SMTP_SECURE') === 'true' : port === 465,
      auth: { user: user(), pass: env('SMTP_PASS') },
    });
  }
  return transport;
};

/** Optional: keep a copy of each email we send in the mailbox's Sent folder over IMAP. */
const imapHost = () => env('IMAP_HOST', 'imap.titan.email');
async function saveToSent(raw: Buffer) {
  const host = imapHost();
  if (!host || env('IMAP_HOST') === 'off') return;
  const client = new ImapFlow({
    host,
    port: Number(env('IMAP_PORT', '993')),
    secure: env('IMAP_SECURE', 'true') === 'true',
    auth: { user: env('IMAP_USER') || user(), pass: env('IMAP_PASS') || env('SMTP_PASS') },
    logger: false,
  });
  try {
    await client.connect();
    await client.append(env('IMAP_SENT_FOLDER', 'Sent'), raw, ['\\Seen']);
  } catch (e) {
    console.error('IMAP copy failed', e);
  } finally {
    await client.logout().catch(() => {});
  }
}

export async function send(m: Mail) {
  if (!mailReady()) throw new Error('SMTP is not configured');
  const msg = { from: from(), to: m.to || inbox(), subject: m.subject, html: m.html, text: m.text, replyTo: m.replyTo, attachments: m.attachments };
  const info = await smtp().sendMail(msg);
  if (imapHost() && env('IMAP_HOST') !== 'off') {
    const raw = await new Promise<Buffer>((res, rej) => {
      // Build the same message again as raw MIME for the Sent folder copy.
      const t = nodemailer.createTransport({ streamTransport: true, buffer: true });
      t.sendMail({ ...msg, messageId: info.messageId }, (err, out) => (err ? rej(err) : res(out!.message as Buffer)));
    });
    await saveToSent(raw);
  }
  return info;
}

/* ---------- templates ---------- */

export const esc = (s: unknown) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
const label = (k: string) => k.replace(/[_-]+/g, ' ').replace(/^\w/, (c) => c.toUpperCase());

/** A simple, readable table of fields for internal notifications. */
export function table(title: string, rows: [string, unknown][]) {
  const shown = rows.filter(([, v]) => v !== undefined && v !== null && String(v).trim() !== '');
  const html = `<div style="font-family:Arial,sans-serif;max-width:640px;color:#1B0F30">
<h2 style="color:#4B1FC2;margin:0 0 16px">${esc(title)}</h2>
<table cellpadding="8" style="border-collapse:collapse;width:100%;font-size:14px">${shown
    .map(([k, v]) => `<tr><td style="border-bottom:1px solid #eee;color:#6b5b85;white-space:nowrap;vertical-align:top">${esc(label(k))}</td><td style="border-bottom:1px solid #eee;white-space:pre-wrap">${esc(v)}</td></tr>`)
    .join('')}</table></div>`;
  const text = `${title}\n\n${shown.map(([k, v]) => `${label(k)}: ${v}`).join('\n')}`;
  return { html, text };
}

/** A branded note to the customer. `body` is trusted HTML built by us. */
export function note(heading: string, body: string, textBody: string) {
  const html = `<div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;color:#1B0F30;line-height:1.6">
<div style="background:#12091F;color:#fff;padding:20px 24px;border-radius:12px 12px 0 0;font-weight:700;font-size:18px">Tech Crafterz</div>
<div style="border:1px solid #eee;border-top:0;padding:24px;border-radius:0 0 12px 12px">
<h2 style="margin:0 0 12px;color:#4B1FC2">${esc(heading)}</h2>${body}
<p style="margin-top:24px;color:#6b5b85;font-size:13px">Questions? Call (734) 415-6924 or reply to this email.<br>Tech Crafterz, 1098 Ann Arbor Rd, West Plymouth, MI 48170</p></div></div>`;
  return { html, text: `${heading}\n\n${textBody}\n\nQuestions? Call (734) 415-6924 or reply to this email.` };
}
