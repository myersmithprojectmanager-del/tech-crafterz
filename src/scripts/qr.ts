// Free QR code generator. Everything is drawn in the browser; the server only receives the email
// (and a PNG copy to email back to the visitor).
import QRCode from 'qrcode';

const $ = <T extends Element = HTMLElement>(s: string, c: ParentNode = document) => c.querySelector<T>(s) as T;
const $$ = <T extends Element = HTMLElement>(s: string, c: ParentNode = document) => [...c.querySelectorAll<T>(s)];
const panel = $('.qr-panel');
const canvas = $<HTMLCanvasElement>('#qrCanvas');
const preview = $('#qrPreview');
const gate = $<HTMLFormElement>('#qrGate');
const KEY = 'tc-qr-unlocked';

let type = 'url';
let logo: HTMLImageElement | null = null;
let fg = '#12091F';
let bg = '#FFFFFF';

const val = (n: string) => ($<HTMLInputElement>(`[name="${n}"]`, panel)?.value || '').trim();
const esc = (s: string) => s.replace(/([\\;,:"])/g, '\\$1');

function content() {
  switch (type) {
    case 'url': { const u = val('url'); return u && !/^[a-z]+:/i.test(u) ? `https://${u}` : u; }
    case 'text': return val('text');
    case 'email': {
      const q = new URLSearchParams();
      if (val('mailSubject')) q.set('subject', val('mailSubject'));
      if (val('mailBody')) q.set('body', val('mailBody'));
      const qs = q.toString().replace(/\+/g, '%20');
      return val('mail') ? `mailto:${val('mail')}${qs ? `?${qs}` : ''}` : '';
    }
    case 'phone': return val('phone') ? `tel:${val('phone').replace(/[^\d+]/g, '')}` : '';
    case 'sms': return val('smsPhone') ? `SMSTO:${val('smsPhone').replace(/[^\d+]/g, '')}:${val('smsBody')}` : '';
    case 'wifi': {
      const enc = ($<HTMLSelectElement>('[name="wifiEnc"]', panel)).value;
      return val('ssid') ? `WIFI:T:${enc};S:${esc(val('ssid'))};${enc !== 'nopass' ? `P:${esc(val('wifiPass'))};` : ''};` : '';
    }
    case 'vcard': {
      if (!val('vFirst') && !val('vLast') && !val('vOrg')) return '';
      return ['BEGIN:VCARD', 'VERSION:3.0', `N:${val('vLast')};${val('vFirst')}`, `FN:${`${val('vFirst')} ${val('vLast')}`.trim()}`,
        val('vOrg') && `ORG:${val('vOrg')}`, val('vTitle') && `TITLE:${val('vTitle')}`, val('vPhone') && `TEL;TYPE=CELL:${val('vPhone')}`,
        val('vEmail') && `EMAIL:${val('vEmail')}`, val('vUrl') && `URL:${val('vUrl')}`, 'END:VCARD'].filter(Boolean).join('\n');
    }
  }
  return '';
}

const opts = () => ({ errorCorrectionLevel: (logo ? 'H' : 'M') as 'H' | 'M', margin: 2, color: { dark: fg, light: bg === 'transparent' ? '#0000' : bg } });

/** Draw the code (and logo) onto a canvas of the given size. */
async function draw(target: HTMLCanvasElement, size: number, text: string) {
  await QRCode.toCanvas(target, text, { ...opts(), width: size });
  if (logo) {
    const ctx = target.getContext('2d')!;
    const box = Math.round(size * 0.22);
    const x = (size - box) / 2;
    const pad = Math.round(box * 0.12);
    ctx.fillStyle = bg === 'transparent' ? '#FFFFFF' : bg;
    const r = box * 0.18;
    ctx.beginPath(); ctx.roundRect(x - pad, x - pad, box + pad * 2, box + pad * 2, r); ctx.fill();
    const k = Math.min(box / logo.naturalWidth, box / logo.naturalHeight);
    const w = logo.naturalWidth * k, h = logo.naturalHeight * k;
    ctx.drawImage(logo, (size - w) / 2, (size - h) / 2, w, h);
  }
}

let timer = 0;
const hint = $('#qrHint');
async function render() {
  const text = content();
  const placeholder = text || 'https://www.techcrafterz.com';
  hint.textContent = text ? 'Point your phone camera here to test it' : 'Fill in the details to build your code';
  try {
    await draw(canvas, 720, placeholder);
    preview.classList.add('bump'); setTimeout(() => preview.classList.remove('bump'), 160);
  } catch {
    hint.textContent = 'That’s too much information for one QR code. Try shortening it.';
  }
}
const queue = () => { clearTimeout(timer); timer = window.setTimeout(render, 120); };

/* tabs */
$$<HTMLButtonElement>('.qr-tab').forEach((t, i, all) => {
  t.addEventListener('click', () => {
    type = t.dataset.type!;
    all.forEach((x) => x.setAttribute('aria-selected', String(x === t)));
    $$('#qrFields > div').forEach((d) => { d.hidden = d.dataset.for !== type; });
    queue();
  });
  t.addEventListener('keydown', (e) => {
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!d) return;
    const n = all[(i + d + all.length) % all.length]; n.focus(); n.click();
  });
});
panel.addEventListener('input', (e) => {
  const el = e.target as HTMLInputElement;
  if (el.name === 'fg') fg = el.value;
  if (el.name === 'bg') bg = el.value;
  if (el.name === 'fgCustom') { fg = el.value; $$<HTMLInputElement>('[name="fg"]').forEach((r) => { r.checked = false; }); el.closest('.qr-sw')!.classList.add('on'); }
  else if (el.name === 'fg') $('.qr-custom').classList.remove('on');
  if (el.name === 'size') $('#qrSizeOut').textContent = `${el.value} px`;
  if (el.type !== 'file') queue();
});

/* logo */
const logoIn = $<HTMLInputElement>('[name="logo"]');
const logoRm = $<HTMLButtonElement>('#qrLogoRm');
logoIn.addEventListener('change', () => {
  const f = logoIn.files?.[0];
  if (!f) return;
  const img = new Image();
  img.onload = () => { logo = img; $('#qrLogoName').textContent = f.name; logoRm.hidden = false; queue(); };
  img.src = URL.createObjectURL(f);
});
logoRm.addEventListener('click', () => { logo = null; logoIn.value = ''; $('#qrLogoName').textContent = 'Add your logo'; logoRm.hidden = true; queue(); });

/* downloads */
const fileName = () => `qr-code-${type}`;
async function pngDataUrl(size: number) {
  const c = document.createElement('canvas');
  await draw(c, size, content() || 'https://www.techcrafterz.com');
  return c.toDataURL('image/png');
}
async function svgText() {
  const text = content() || 'https://www.techcrafterz.com';
  let svg = await QRCode.toString(text, { ...opts(), type: 'svg' });
  if (logo) {
    // Embed the logo as an image in the middle of the SVG.
    const c = document.createElement('canvas');
    c.width = logo.naturalWidth; c.height = logo.naturalHeight;
    c.getContext('2d')!.drawImage(logo, 0, 0);
    const vb = Number(svg.match(/viewBox="0 0 (\d+)/)?.[1] || 33);
    const box = vb * 0.22, pad = box * 0.12, x = (vb - box) / 2;
    const fill = bg === 'transparent' ? '#FFFFFF' : bg;
    svg = svg.replace('</svg>', `<rect x="${x - pad}" y="${x - pad}" width="${box + pad * 2}" height="${box + pad * 2}" rx="${box * 0.18}" fill="${fill}"/><image href="${c.toDataURL('image/png')}" x="${x}" y="${x}" width="${box}" height="${box}" preserveAspectRatio="xMidYMid meet"/></svg>`);
  }
  return svg;
}
const save = (href: string, name: string) => { const a = document.createElement('a'); a.href = href; a.download = name; document.body.append(a); a.click(); a.remove(); };
$$<HTMLButtonElement>('[data-dl]').forEach((b) => b.addEventListener('click', async () => {
  const size = Number($<HTMLInputElement>('[name="size"]').value) || 1024;
  if (b.dataset.dl === 'png') save(await pngDataUrl(size), `${fileName()}.png`);
  else { const url = URL.createObjectURL(new Blob([await svgText()], { type: 'image/svg+xml' })); save(url, `${fileName()}.svg`); setTimeout(() => URL.revokeObjectURL(url), 4000); }
}));

/* email gate */
const unlock = (animate = true) => {
  $('#qrLocked').hidden = true;
  $('#qrUnlocked').hidden = false;
  preview.classList.add('open');
  if (animate) $<HTMLButtonElement>('[data-dl="png"]').focus({ preventScroll: true });
};
try { if (localStorage.getItem(KEY)) unlock(false); } catch {}

gate.addEventListener('submit', async (e) => {
  e.preventDefault();
  const email = $<HTMLInputElement>('[name="email"]', gate);
  const err = $('.form-err', gate);
  if (!email.checkValidity()) { email.reportValidity(); return; }
  const btn = $<HTMLButtonElement>('button[type="submit"]', gate);
  btn.disabled = true; btn.textContent = 'Unlocking…'; err.textContent = '';
  const fd = new FormData(gate);
  fd.set('qrType', type);
  fd.set('content', content());
  try { fd.set('png', await pngDataUrl(1024)); } catch {}
  try {
    const r = await fetch(gate.dataset.endpoint || '/api/form', { method: 'POST', body: fd, headers: { Accept: 'application/json' } });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || !j.ok) throw new Error(j.error || 'failed');
    try { localStorage.setItem(KEY, '1'); } catch {}
    unlock();
  } catch (x) {
    btn.disabled = false; btn.innerHTML = 'Unlock my QR code <span class="arr">&rarr;</span>';
    err.textContent = (x as Error).message !== 'failed' ? (x as Error).message : 'That didn’t go through. Please try again.';
    (window as any).turnstile?.reset?.();
  }
});

render();
