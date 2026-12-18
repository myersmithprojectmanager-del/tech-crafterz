import type { APIRoute } from 'astro';
import { send, mailReady, table, note, esc, inbox } from '../../lib/mail';
import { readBody, json, isEmail, clip, sameOrigin } from '../../lib/request';
import { human } from '../../lib/turnstile';
import { save } from '../../lib/store';

export const prerender = false;

// Every non-payment form on the site posts here: quotes, contact, print orders and the QR code generator.
export const POST: APIRoute = async ({ request, clientAddress }) => {
  if (!sameOrigin(request)) return json({ ok: false, error: 'Bad origin' }, 403);
  let b: Record<string, string>;
  try { b = await readBody(request); } catch { return json({ ok: false, error: 'Bad request' }, 400); }
  if (b._gotcha) return json({ ok: true }); // honeypot: pretend it worked
  const email = clip(b.email, 200).trim();
  if (!isEmail(email)) return json({ ok: false, error: 'Please enter a valid email.' }, 422);
  if (!(await human(b['cf-turnstile-response'], clientAddress))) return json({ ok: false, error: 'Please complete the spam check and try again.' }, 403);

  const kind = b._form || 'quote';
  const { png, design, _gotcha, 'cf-turnstile-response': _t, ...fields } = b;
  const saved = await save(kind === 'print' ? 'orders' : 'leads', `${kind}-${email}`, { kind, ...fields, design: design ? clip(design, 200_000) : undefined, ip: clientAddress, page: request.headers.get('referer') });
  if (!mailReady()) {
    console.error('Form received but SMTP is not configured', { form: kind, email, saved });
    return saved ? json({ ok: true, emailed: false }) : json({ ok: false, error: 'Email is not set up yet.' }, 503);
  }
  const name = clip(b.name, 120).trim();
  const first = name.split(' ')[0] || 'there';
  try {
    if (kind === 'qr') {
      const pngB64 = (png || '').match(/^data:image\/png;base64,([A-Za-z0-9+/=]+)$/)?.[1];
      const content = clip(b.content, 1500);
      const t = table('New QR code generator lead', [['email', email], ['name', name], ['QR type', b.qrType], ['content', content], ['marketing OK', b.consent ? 'Yes' : 'No'], ['IP', clientAddress]]);
      const n = note('Here is your free QR code', `<p>Hi ${esc(first)},</p><p>Thanks for using the Tech Crafterz QR code generator. Your code is attached as a PNG. Test it with your phone camera before you print it.</p><p>Need a logo, website or print design to go with it? <a href="https://www.techcrafterz.com/contact" style="color:#4B1FC2">Get a free quote</a>.</p>`, `Hi ${first},\n\nThanks for using the Tech Crafterz QR code generator. Your code is attached as a PNG.`);
      await Promise.all([
        send({ subject: `QR code lead: ${email}`, ...t, replyTo: email }),
        send({ to: email, subject: 'Your free QR code from Tech Crafterz', ...n, attachments: pngB64 && pngB64.length < 2_000_000 ? [{ filename: 'qr-code.png', content: Buffer.from(pngB64, 'base64'), contentType: 'image/png' }] : [] }),
      ]);
      return json({ ok: true });
    }

    if (kind === 'print') {
      const t = table(clip(b._subject, 120) || 'New print order', [['name', name], ['email', email], ['phone', b.phone], ['product', b.product], ['quantity', b.quantity], ['paper', b.paper], ['rush', b.rush], ['price', b.price], ['template', b.template], ['shipping address', clip(b.shipping, 600)], ['notes', clip(b.notes)], ['IP', clientAddress]]);
      const attachments = b.design ? [{ filename: 'design.json', content: clip(b.design, 500_000), contentType: 'application/json' }] : [];
      await send({ subject: `Print order: ${b.quantity} × ${b.product} (${email})`, ...t, replyTo: email, attachments });
      return json({ ok: true });
    }

    // quote / contact
    const t = table('New quote request', [['name', name], ['email', email], ['phone', b.phone], ['company', b.company], ['package', b.package], ['services', b.services], ['budget', b.budget], ['timeline', b.timeline], ['contact method', b.contact_method], ['SMS consent', b.sms_consent ? 'Yes' : ''], ['newsletter', b.newsletter ? 'Yes' : ''], ['message', clip(b.message || b.details, 5000)], ['page', request.headers.get('referer')], ['IP', clientAddress]]);
    const n = note('We got your request', `<p>Hi ${esc(first)},</p><p>Thanks for reaching out to Tech Crafterz. A project manager will get back to you in under 6 hours with next steps${b.package ? ` for the <b>${esc(b.package)}</b> package` : ''}.</p>`, `Hi ${first},\n\nThanks for reaching out to Tech Crafterz. A project manager will get back to you in under 6 hours.`);
    await Promise.all([
      send({ to: inbox(), subject: `Quote request from ${name || email}${b.package ? ` (${b.package})` : ''}`, ...t, replyTo: email }),
      send({ to: email, subject: 'Thanks, we got your request', ...n }),
    ]);
    return json({ ok: true });
  } catch (e) {
    console.error('Form email failed', e);
    // The lead is still saved in storage, so tell the visitor it went through.
    return saved ? json({ ok: true, emailed: false }) : json({ ok: false, error: 'We could not send that. Please call (734) 415-6924.' }, 502);
  }
};
