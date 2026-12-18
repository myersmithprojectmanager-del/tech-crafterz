// Authorize.net Accept Hosted: we ask Authorize.net for a one-time token, then the browser posts
// that token to Authorize.net's own payment page. Card details never touch our servers.
import { createHmac, timingSafeEqual } from 'node:crypto';
import { env } from './env';

const sandbox = () => env('AUTHNET_ENV', 'sandbox') !== 'production';
const apiUrl = () => (sandbox() ? 'https://apitest.authorize.net/xml/v1/request.api' : 'https://api.authorize.net/xml/v1/request.api');
export const payPageUrl = () => (sandbox() ? 'https://test.authorize.net/payment/payment' : 'https://accept.authorize.net/payment/payment');
export const payReady = () => Boolean(env('AUTHNET_API_LOGIN_ID') && env('AUTHNET_TRANSACTION_KEY'));

const auth = () => ({ name: env('AUTHNET_API_LOGIN_ID'), transactionKey: env('AUTHNET_TRANSACTION_KEY') });

async function call(body: Record<string, unknown>) {
  const r = await fetch(apiUrl(), { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
  const text = (await r.text()).replace(/^\uFEFF/, ''); // Authorize.net prefixes JSON with a BOM
  const data = JSON.parse(text);
  if (data?.messages?.resultCode !== 'Ok') {
    const m = data?.messages?.message?.[0];
    throw new Error(`Authorize.net ${m?.code || r.status}: ${m?.text || 'request failed'}`);
  }
  return data;
}

export const newInvoice = () => `TC${Date.now().toString(36).toUpperCase()}${Math.floor(Math.random() * 1296).toString(36).toUpperCase()}`.slice(0, 20);

const cut = (s: string, n: number) => (s || '').replace(/[<>]/g, '').slice(0, n);

export async function hostedToken(o: {
  amount: number; invoice: string; description: string; email: string; firstName: string; lastName: string;
  phone?: string; returnUrl: string; cancelUrl: string;
  lineItems: { id: string; name: string; description?: string; quantity: number; unitPrice: number }[];
}) {
  // Field order matters: Authorize.net validates JSON against its XML schema sequence.
  const data = await call({
    getHostedPaymentPageRequest: {
      merchantAuthentication: auth(),
      transactionRequest: {
        transactionType: 'authCaptureTransaction',
        amount: o.amount.toFixed(2),
        order: { invoiceNumber: o.invoice, description: cut(o.description, 255) },
        lineItems: { lineItem: o.lineItems.map((l) => ({ itemId: cut(l.id, 31), name: cut(l.name, 31), description: cut(l.description || '', 255), quantity: String(l.quantity), unitPrice: l.unitPrice.toFixed(2) })) },
        customer: { email: o.email },
        billTo: { firstName: cut(o.firstName, 50), lastName: cut(o.lastName, 50), phoneNumber: cut(o.phone || '', 25) },
      },
      hostedPaymentSettings: {
        setting: [
          { settingName: 'hostedPaymentReturnOptions', settingValue: JSON.stringify({ showReceipt: false, url: o.returnUrl, urlText: 'Continue', cancelUrl: o.cancelUrl, cancelUrlText: 'Cancel' }) },
          { settingName: 'hostedPaymentButtonOptions', settingValue: JSON.stringify({ text: `Pay $${o.amount.toFixed(2)}` }) },
          { settingName: 'hostedPaymentStyleOptions', settingValue: JSON.stringify({ bgColor: '#4B1FC2' }) },
          { settingName: 'hostedPaymentPaymentOptions', settingValue: JSON.stringify({ cardCodeRequired: true, showCreditCard: true, showBankAccount: false }) },
          { settingName: 'hostedPaymentSecurityOptions', settingValue: JSON.stringify({ captcha: false }) },
          { settingName: 'hostedPaymentBillingAddressOptions', settingValue: JSON.stringify({ show: true, required: true }) },
          { settingName: 'hostedPaymentCustomerOptions', settingValue: JSON.stringify({ showEmail: true, requiredEmail: true, addPaymentProfile: false }) },
          { settingName: 'hostedPaymentOrderOptions', settingValue: JSON.stringify({ show: true, merchantName: 'Tech Crafterz' }) },
        ],
      },
    },
  });
  return data.token as string;
}

export async function transactionDetails(id: string) {
  const data = await call({ getTransactionDetailsRequest: { merchantAuthentication: auth(), transId: id } });
  return data.transaction as Record<string, any>;
}

/** Check the X-ANET-Signature header ("sha512=HEX") against the webhook Signature Key. */
export function validWebhook(raw: string, header: string | null) {
  const key = env('AUTHNET_SIGNATURE_KEY');
  if (!key || !header) return false;
  const got = header.replace(/^sha512=/i, '').trim().toUpperCase();
  const want = createHmac('sha512', key).update(raw).digest('hex').toUpperCase();
  return got.length === want.length && timingSafeEqual(Buffer.from(got), Buffer.from(want));
}
