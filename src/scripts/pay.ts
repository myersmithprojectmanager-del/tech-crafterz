// Starts an Authorize.net payment: our server returns a one-time token, then we post it
// to Authorize.net's hosted payment page. Card details are entered there, never on our site.
export async function startPayment(fd: FormData) {
  const r = await fetch('/api/checkout', { method: 'POST', body: fd, headers: { Accept: 'application/json' } });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !j.ok) throw new Error(j.error || 'We could not start the payment. Please try again.');
  try { sessionStorage.setItem('tc-invoice', j.invoice); } catch {}
  const f = document.createElement('form');
  f.method = 'POST';
  f.action = j.url;
  f.style.display = 'none';
  const t = document.createElement('input');
  t.type = 'hidden'; t.name = 'token'; t.value = j.token;
  f.append(t);
  document.body.append(f);
  f.submit();
}
