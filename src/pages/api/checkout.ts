import type { APIRoute } from 'astro';
import { hostedToken, newInvoice, payPageUrl, payReady } from '../../lib/authnet';
import { send, mailReady, table } from '../../lib/mail';
import { env } from '../../lib/env';
import { human } from '../../lib/turnstile';
import { save } from '../../lib/store';
import { readBody, json, isEmail, clip, sameOrigin } from '../../lib/request';
import { findPackage, rushPrice, printQuote } from '../../data/shop';
import { money } from '../../data/site';

export const prerender = false;

// Starts a payment. Prices are always worked out here from our own data, never taken from the browser.
export const POST: APIRoute = async ({ request, clientAddress }) => {
  if (!sameOrigin(request)) return json({ ok: false, error: 'Bad origin' }, 403);
  let b: Record<string, string>;
  try { b = await readBody(request); } catch { return json({ ok: false, error: 'Bad request' }, 400); }
  if (b._gotcha) return json({ ok: false, error: 'Bad request' }, 400);
  const email = clip(b.email, 200).trim();
  const name = clip(b.name, 120).trim();
  if (!isEmail(email) || !name) return json({ ok: false, error: 'Please add your name and a valid email.' }, 422);
  if (!(await human(b['cf-turnstile-response'], clientAddress))) return json({ ok: false, error: 'Please complete the spam check and try again.' }, 403);
  if (!payReady()) return json({ ok: false, error: 'Online payments are not switched on yet. Please call (734) 415-6924 to order.' }, 503);

  const [firstName, ...rest] = name.split(/\s+/);
  const lastName = rest.join(' ') || '-';
  const invoice = newInvoice();
  let amount = 0, description = '', lineItems: Parameters<typeof hostedToken>[0]['lineItems'] = [], rows: [string, unknown][] = [];

  if (b.kind === 'package') {
    const p = findPackage(b.package || '');
    if (!p) return json({ ok: false, error: 'That package was not found.' }, 404);
    const addRush = b.rush === 'yes' && rushPrice(p) > 0;
    amount = p.price + (addRush ? rushPrice(p) : 0);
    description = `${p.name} package${addRush ? ' + rush delivery' : ''}`;
    lineItems = [{ id: p.id, name: p.name, description: p.categoryLabel, quantity: 1, unitPrice: p.price }];
    if (addRush) lineItems.push({ id: 'rush', name: 'Rush delivery', quantity: 1, unitPrice: rushPrice(p) });
    rows = [['package', `${p.name} (${p.categoryLabel})`], ['rush delivery', addRush ? `Yes, +${money(rushPrice(p))}` : 'No'], ['project notes', clip(b.notes, 3000)]];
  } else if (b.kind === 'print') {
    const q = printQuote(b.productId, Number(b.quantity), b.paperId, b.rush === 'Yes' || b.rush === 'yes');
    if (!q) return json({ ok: false, error: 'That print option is not available.' }, 422);
    amount = q.total;
    description = `${q.qty} x ${q.product.name}, ${q.paper.name} paper${q.rush ? ', rush' : ''}`;
    lineItems = [{ id: q.product.id, name: q.product.name, description, quantity: 1, unitPrice: q.total }];
    rows = [['product', q.product.name], ['quantity', q.qty], ['paper', q.paper.name], ['rush', q.rush ? 'Yes' : 'No'], ['template', b.template], ['shipping address', clip(b.shipping, 600)], ['notes', clip(b.notes)]];
  } else {
    return json({ ok: false, error: 'Unknown order type.' }, 400);
  }

  try {
    // Send people back to whichever address they paid from (the Vercel URL while testing).
    const base = env('SITE_URL') || new URL(request.url).origin;
    const token = await hostedToken({
      amount, invoice, description, email, firstName, lastName, phone: b.phone, lineItems,
      returnUrl: `${base}/payment/success?invoice=${invoice}`,
      cancelUrl: `${base}/payment/cancelled?invoice=${invoice}`,
    });
    await save('orders', invoice, { invoice, status: 'awaiting payment', amount, description, name, email, phone: b.phone, details: Object.fromEntries(rows), design: b.design ? clip(b.design, 200_000) : undefined, ip: clientAddress });
    // Tell the team an order was started. The payment confirmation comes from the webhook.
    if (mailReady()) {
      const t = table(`New order started, awaiting payment (${invoice})`, [['invoice', invoice], ['amount', money(amount)], ['name', name], ['email', email], ['phone', b.phone], ...rows, ['IP', clientAddress]]);
      const attachments = b.design ? [{ filename: `${invoice}-design.json`, content: clip(b.design, 500_000), contentType: 'application/json' }] : [];
      await send({ subject: `Order ${invoice} started: ${description} (${money(amount)})`, ...t, replyTo: email, attachments }).catch((e) => console.error('Order email failed', e));
    }
    return json({ ok: true, invoice, token, url: payPageUrl() });
  } catch (e) {
    console.error('Checkout failed', e);
    return json({ ok: false, error: 'We could not start the payment. Please try again or call (734) 415-6924.' }, 502);
  }
};
