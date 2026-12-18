import type { APIRoute } from 'astro';
import { validWebhook, transactionDetails, payReady } from '../../lib/authnet';
import { send, mailReady, table, note, esc } from '../../lib/mail';
import { money } from '../../data/site';
import { save } from '../../lib/store';

export const prerender = false;

// Authorize.net calls this after a payment. Set it up in the Merchant Interface under Account > Webhooks
// with the URL https://www.techcrafterz.com/api/authnet-webhook and the event "authcapture.created".
export const POST: APIRoute = async ({ request }) => {
  const raw = await request.text();
  if (!validWebhook(raw, request.headers.get('x-anet-signature'))) return new Response('Invalid signature', { status: 401 });
  let evt: any;
  try { evt = JSON.parse(raw); } catch { return new Response('Bad JSON', { status: 400 }); }
  const p = evt?.payload || {};
  if (!String(evt?.eventType || '').startsWith('net.authorize.payment.') || p.responseCode !== 1) return new Response('ignored');
  let tx: Record<string, any> = {};
  if (payReady() && p.id) tx = await transactionDetails(String(p.id)).catch(() => ({}));
  const email: string = tx?.customer?.email || '';
  const bill = tx?.billTo || {};
  const amount = Number(p.authAmount || tx?.settleAmount || 0);
  const invoice = p.invoiceNumber || tx?.order?.invoiceNumber || '';
  const desc = tx?.order?.description || '';

  await save('payments', invoice || String(p.id), { invoice, status: 'paid', amount, description: desc, transactionId: p.id, email, name: [bill.firstName, bill.lastName].filter(Boolean).join(' '), event: evt.eventType });
  if (!mailReady()) return new Response('ok');
  const t = table(`Payment received: ${money(amount)}`, [['invoice', invoice], ['amount', money(amount)], ['for', desc], ['transaction ID', p.id], ['name', [bill.firstName, bill.lastName].filter(Boolean).join(' ')], ['email', email], ['phone', bill.phoneNumber], ['billing address', [bill.address, bill.city, bill.state, bill.zip, bill.country].filter(Boolean).join(', ')], ['event', evt.eventType]]);
  const jobs = [send({ subject: `Paid: ${money(amount)} for ${desc || invoice}`, ...t, replyTo: email || undefined })];
  if (email) {
    const n = note('Thanks, your payment went through', `<p>We received your payment of <b>${esc(money(amount))}</b> for ${esc(desc || 'your order')}.</p><p>Order number: <b>${esc(invoice)}</b></p><p>A project manager will contact you shortly to get started.</p>`, `We received your payment of ${money(amount)} for ${desc || 'your order'}.\nOrder number: ${invoice}\n\nA project manager will contact you shortly.`);
    jobs.push(send({ to: email, subject: `Payment received for order ${invoice}`, ...n }));
  }
  await Promise.allSettled(jobs);
  return new Response('ok');
};
