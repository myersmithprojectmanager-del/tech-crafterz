// Design studio: live preview, controls, downloads and print pricing.
import { products, papers, palettes, fonts, rush, type ProductId } from '../data/studio';
import { render, fit, qrTarget, type Design } from './studio-render';

const $ = <T extends Element = HTMLElement>(s: string, c: ParentNode = document) => c.querySelector<T>(s) as T;
const $$ = <T extends Element = HTMLElement>(s: string, c: ParentNode = document) => [...c.querySelectorAll<T>(s)];
const rm = matchMedia('(prefers-reduced-motion: reduce)');
const ease = 'cubic-bezier(.2,.7,.1,1)';
const root = $('#studio');

if (root) {
  const KEY = 'tc-studio-v1';
  const defaults: Design = {
    product: 'card', side: 0, template: 'classic',
    company: 'Northwind Studio', tagline: 'Design that moves people',
    name: 'Alex Morgan', title: 'Founder & Creative Director',
    phone: '(555) 123-4567', email: 'hello@northwind.co', web: 'northwind.co', address: '120 Market St, Detroit, MI',
    headline: 'Make your brand impossible to forget',
    message: 'We help growing businesses look as good as the work they do. From your first logo to your hundredth order, our team keeps your brand sharp, consistent and ready to win new customers.',
    points: 'Strategy built around your goals\nDesign that stands out\nFriendly support whenever you need it',
    palette: 'plum', p: palettes[0].p, a: palettes[0].a, font: 'modern', logo: '', logoAR: 1, qr: false, qrLink: '',
  };
  type Order = { qty: Partial<Record<ProductId, number>>; paper: string; rush: boolean };
  let S: Design = { ...defaults };
  let O: Order = { qty: {}, paper: 'standard', rush: false };
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (saved?.d) S = { ...defaults, ...saved.d, side: 0 };
    if (saved?.o) O = { ...O, ...saved.o };
  } catch {}

  const art = $('#stArt');
  const stage = $('#stStage');
  const prod = () => products.find((p) => p.id === S.product)!;
  const savedNote = $('#stSaved');

  let saveT: number | undefined;
  const save = () => {
    clearTimeout(saveT);
    saveT = window.setTimeout(() => {
      try { localStorage.setItem(KEY, JSON.stringify({ d: S, o: O })); savedNote?.classList.add('on'); setTimeout(() => savedNote?.classList.remove('on'), 1400); }
      catch { try { localStorage.setItem(KEY, JSON.stringify({ d: { ...S, logo: '' }, o: O })); } catch {} }
    }, 400);
  };

  /* drawing */
  const mount = (el: HTMLElement, side: number, template = S.template) => {
    el.innerHTML = render(S, side, template);
    fit(el);
  };
  let raf = 0;
  const draw = () => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      const p = prod();
      art.style.setProperty('--ar', `${p.w} / ${p.h}`);
      art.dataset.shape = p.w > p.h * 1.4 ? 'wide' : p.w > p.h ? 'land' : 'tall';
      mount(art, S.side);
      art.querySelector('svg')?.setAttribute('aria-label', `${p.name} preview, ${p.sides[S.side] || ''}`);
      art.querySelector('svg')?.setAttribute('role', 'img');
      $$('[data-tpl]').forEach((b) => {
        b.setAttribute('aria-pressed', String(b.dataset.tpl === S.template));
        const th = $('.st-thumb', b);
        th.style.setProperty('--ar', `${p.w} / ${p.h}`);
        mount(th, 0, b.dataset.tpl);
      });
    });
  };

  /* product picker */
  const sideBar = $('#stSides');
  const setProduct = (id: ProductId, animate = true) => {
    S.product = id; S.side = 0;
    $$('[data-product]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.product === id)));
    const p = prod();
    sideBar.innerHTML = p.sides.length > 1 ? p.sides.map((s, i) => `<button type="button" data-side="${i}" aria-pressed="${i === 0}">${s}</button>`).join('') : '';
    $('#stSize').textContent = p.size;
    $$('[data-for-words]').forEach((el) => { el.hidden = !(id === 'brochure' || id === 'flyer'); });
    if ((id !== 'brochure' && id !== 'flyer') && $('#tab-words')?.getAttribute('aria-selected') === 'true') selectTab('brand');
    buildPrint();
    syncQr();
    draw();
    if (animate && !rm.matches) stage.animate([{ opacity: 0, transform: 'translateY(16px) scale(.97)' }, { opacity: 1, transform: 'none' }], { duration: 500, easing: ease });
    save();
  };
  $$('[data-product]').forEach((b) => b.addEventListener('click', () => setProduct(b.dataset.product as ProductId)));
  sideBar.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-side]');
    if (!b) return;
    const n = Number(b.dataset.side);
    if (n === S.side) return;
    S.side = n;
    $$('[data-side]', sideBar).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    if (!rm.matches) art.animate([{ transform: 'perspective(1400px) rotateY(-90deg)', opacity: 0.4 }, { transform: 'perspective(1400px) rotateY(0)', opacity: 1 }], { duration: 550, easing: 'cubic-bezier(.34,1.4,.64,1)' });
    draw();
  });

  /* control tabs */
  const selectTab = (id: string) => {
    $$('[role="tab"][data-tab]').forEach((t) => t.setAttribute('aria-selected', String(t.dataset.tab === id)));
    $$('[data-panel]').forEach((p) => { p.hidden = p.dataset.panel !== id; });
  };
  $$('[data-tab]').forEach((t) => t.addEventListener('click', () => selectTab(t.dataset.tab!)));

  /* text fields */
  const textKeys = ['company', 'tagline', 'name', 'title', 'phone', 'email', 'web', 'address', 'headline', 'message', 'points', 'qrLink'] as const;
  textKeys.forEach((k) => {
    const el = $<HTMLInputElement>(`[name="d-${k}"]`);
    if (!el) return;
    el.value = S[k];
    el.addEventListener('input', () => { S[k] = el.value; draw(); save(); });
  });

  /* QR code */
  const qrIn = $<HTMLInputElement>('#stQr');
  const qrBox = $('#stQrBox');
  const qrWhere: Record<string, string> = { card: 'On the back of the card', letterhead: 'Bottom right of the page', brochure: 'On the back panel', flyer: 'Beside your message', envelope: 'Bottom left corner' };
  const syncQr = () => {
    qrIn.checked = S.qr; qrBox.hidden = !S.qr;
    $('#stQrWhere').textContent = qrWhere[S.product] || '';
    const tgt = qrTarget(S);
    $('#stQrTo').textContent = tgt ? `Scans to ${tgt.replace(/^https?:\/\//, '')}` : 'Add a website or link so the code has somewhere to go.';
  };
  qrIn.addEventListener('change', () => {
    S.qr = qrIn.checked; syncQr();
    if (S.qr && S.product === 'card' && S.side === 0) $<HTMLButtonElement>('[data-side="1"]', sideBar)?.click();
    draw(); save();
  });
  $$<HTMLInputElement>('[name="d-qrLink"],[name="d-web"]').forEach((i) => i.addEventListener('input', syncQr));

  /* palettes */
  const pIn = $<HTMLInputElement>('#stP');
  const aIn = $<HTMLInputElement>('#stA');
  const syncColors = () => {
    pIn.value = S.p; aIn.value = S.a;
    $$('[data-palette]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.palette === S.palette)));
  };
  $$('[data-palette]').forEach((b) => b.addEventListener('click', () => {
    const pal = palettes.find((x) => x.id === b.dataset.palette)!;
    S.palette = pal.id; S.p = pal.p; S.a = pal.a; syncColors(); draw(); save();
  }));
  [pIn, aIn].forEach((inp) => inp.addEventListener('input', () => { S.p = pIn.value.toUpperCase(); S.a = aIn.value.toUpperCase(); S.palette = 'custom'; syncColors(); draw(); save(); }));
  syncColors();

  /* fonts */
  const setFont = (id: string) => {
    S.font = id;
    $$('[data-font]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.font === id)));
    const f = fonts.find((x) => x.id === id)!;
    Promise.all([document.fonts.load(`${f.hw} 20px '${f.h}'`), document.fonts.load(`400 20px '${f.b}'`), document.fonts.load(`600 20px '${f.b}'`)]).then(draw, draw);
    draw(); save();
  };
  $$('[data-font]').forEach((b) => b.addEventListener('click', () => setFont(b.dataset.font!)));

  /* templates */
  $$('[data-tpl]').forEach((b) => b.addEventListener('click', () => {
    S.template = b.dataset.tpl!;
    if (!rm.matches) art.animate([{ opacity: 0.2, filter: 'blur(6px)' }, { opacity: 1, filter: 'none' }], { duration: 450, easing: ease });
    draw(); save();
  }));

  /* logo upload */
  const logoIn = $<HTMLInputElement>('#stLogoIn');
  const drop = $('#stLogo');
  const logoErr = $('#stLogoErr');
  const showLogo = () => {
    const prev = $('.st-logo-prev', drop);
    prev.innerHTML = S.logo ? `<img src="${S.logo}" alt="Your logo">` : '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 16V4M7 9l5-5 5 5M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"/></svg>';
    $('#stLogoT').textContent = S.logo ? 'Change your logo' : 'Upload your logo';
    $('#stLogoRm').hidden = !S.logo;
  };
  const readLogo = (file: File) => {
    logoErr.hidden = true;
    if (!/^image\/(png|jpe?g|svg\+xml|webp|gif)$/.test(file.type)) { logoErr.textContent = 'Please choose a PNG, JPG, SVG or WebP image.'; logoErr.hidden = false; return; }
    if (file.size > 10 * 1024 * 1024) { logoErr.textContent = 'That file is over 10 MB. Please choose a smaller one.'; logoErr.hidden = false; return; }
    const fr = new FileReader();
    fr.onload = () => {
      const src = String(fr.result);
      const img = new Image();
      img.onload = () => {
        const w = img.naturalWidth || 300, h = img.naturalHeight || 300;
        S.logoAR = w / h;
        if (file.type === 'image/svg+xml') S.logo = src;
        else {
          const k = Math.min(1, 900 / Math.max(w, h));
          const c = document.createElement('canvas');
          c.width = Math.round(w * k); c.height = Math.round(h * k);
          c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height);
          S.logo = c.toDataURL('image/png');
        }
        showLogo(); draw(); save();
      };
      img.onerror = () => { logoErr.textContent = 'We couldn’t read that image. Please try another file.'; logoErr.hidden = false; };
      img.src = src;
    };
    fr.readAsDataURL(file);
  };
  logoIn.addEventListener('change', () => { if (logoIn.files?.[0]) readLogo(logoIn.files[0]); logoIn.value = ''; });
  ['dragenter', 'dragover'].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.add('over'); }));
  ['dragleave', 'drop'].forEach((ev) => drop.addEventListener(ev, () => drop.classList.remove('over')));
  drop.addEventListener('drop', (e) => { e.preventDefault(); const f = (e as DragEvent).dataTransfer?.files?.[0]; if (f) readLogo(f); });
  $('#stLogoRm').addEventListener('click', () => { S.logo = ''; S.logoAR = 1; showLogo(); draw(); save(); });
  showLogo();

  /* reset */
  $('#stReset').addEventListener('click', () => {
    const keep = S.product;
    S = { ...defaults, product: keep };
    textKeys.forEach((k) => { const el = $<HTMLInputElement>(`[name="d-${k}"]`); if (el) el.value = S[k]; });
    syncColors(); showLogo(); syncQr();
    $$('[data-font]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.font === S.font)));
    setProduct(keep, false);
  });

  /* 3D tilt */
  if (!rm.matches) {
    stage.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      const r = stage.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      art.style.setProperty('--rx', `${(-y * 6).toFixed(2)}deg`);
      art.style.setProperty('--ry', `${(x * 8).toFixed(2)}deg`);
    });
    stage.addEventListener('pointerleave', () => { art.style.setProperty('--rx', '0deg'); art.style.setProperty('--ry', '0deg'); });
  }

  /* ---------- print pricing ---------- */
  const qtyBox = $('#stQty');
  const money = (n: number) => `$${n.toFixed(2)}`;
  const quote = () => {
    const p = prod();
    const qty = O.qty[p.id] ?? p.quantities[1] ?? p.quantities[0];
    const i = Math.max(0, p.quantities.indexOf(qty));
    const paper = papers.find((x) => x.id === O.paper) || papers[0];
    const total = Math.round(p.prices[i] * paper.mult) + (O.rush ? rush.price : 0);
    return { p, qty: p.quantities[i], paper, total, each: total / p.quantities[i] };
  };
  let shown = 0;
  const priceEl = $('#stPrice');
  const showPrice = () => {
    const q = quote();
    $('#stEach').textContent = `${money(q.each)} each · ${q.qty.toLocaleString()} ${q.p.name.toLowerCase()}${q.qty > 1 && !q.p.name.endsWith('s') ? 's' : ''}`;
    const from = shown, to = q.total;
    shown = to;
    if (rm.matches || from === 0) { priceEl.textContent = money(to); return; }
    const t0 = performance.now();
    const step = (t: number) => {
      const k = Math.min(1, (t - t0) / 450);
      priceEl.textContent = money(from + (to - from) * (1 - (1 - k) ** 3));
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
    if (!rm.matches) priceEl.animate([{ transform: 'scale(1.08)' }, { transform: 'none' }], { duration: 400, easing: ease });
  };
  const buildPrint = () => {
    const q = quote();
    qtyBox.innerHTML = q.p.quantities.map((n) => `<label class="st-chip"><input type="radio" name="st-qty" value="${n}"${n === q.qty ? ' checked' : ''}><span>${n.toLocaleString()}</span></label>`).join('');
    showPrice();
  };
  qtyBox.addEventListener('change', (e) => { O.qty[S.product] = Number((e.target as HTMLInputElement).value); showPrice(); save(); });
  $$<HTMLInputElement>('input[name="st-paper"]').forEach((r) => {
    r.checked = r.value === O.paper;
    r.addEventListener('change', () => { O.paper = r.value; showPrice(); save(); });
  });
  const rushIn = $<HTMLInputElement>('#stRush');
  rushIn.checked = O.rush;
  rushIn.addEventListener('change', () => { O.rush = rushIn.checked; showPrice(); save(); });

  /* ---------- downloads ---------- */
  const fontCache = new Map<string, string>();
  const toDataUrl = (b: Blob) => new Promise<string>((res) => { const r = new FileReader(); r.onload = () => res(String(r.result)); r.readAsDataURL(b); });
  const fontCss = async () => {
    const f = fonts.find((x) => x.id === S.font)!;
    const fams = f.h === f.b ? [`${f.h}:wght@400;600;${f.hw}`] : [`${f.h}:wght@${f.hw}`, `${f.b}:wght@400;600`];
    const key = fams.join('|');
    if (fontCache.has(key)) return fontCache.get(key)!;
    try {
      const url = `https://fonts.googleapis.com/css2?${fams.map((x) => 'family=' + x.replace(/ /g, '+')).join('&')}&display=swap`;
      let css = await (await fetch(url)).text();
      const blocks = [...css.matchAll(/(?:\/\*\s*([\w-]+)\s*\*\/\s*)?(@font-face\s*{[^}]*})/g)].filter((m) => !m[1] || m[1] === 'latin').map((m) => m[2]);
      css = (await Promise.all(blocks.map(async (b) => {
        const u = b.match(/url\(([^)]+)\)/)?.[1];
        if (!u) return '';
        const data = await toDataUrl(await (await fetch(u)).blob());
        return b.replace(u, data);
      }))).join('\n');
      fontCache.set(key, css);
      return css;
    } catch { return ''; }
  };
  const host = $('#stHost');
  const sideSvg = async (side: number) => {
    const el = document.createElement('div');
    host.append(el);
    mount(el, side);
    $$('.guide', el).forEach((g) => g.remove());
    const svg = el.querySelector('svg')!;
    const css = await fontCss();
    if (css) svg.insertAdjacentHTML('afterbegin', `<defs><style>${css}</style></defs>`);
    const out = new XMLSerializer().serializeToString(svg);
    el.remove();
    return out;
  };
  const raster = async (svg: string, scale: number) => {
    const p = prod();
    const img = new Image();
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    await img.decode();
    await new Promise((r) => setTimeout(r, 60)); // let embedded fonts settle
    const c = document.createElement('canvas');
    c.width = Math.round(p.w * scale); c.height = Math.round(p.h * scale);
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height);
    ctx.drawImage(img, 0, 0, c.width, c.height);
    return c;
  };
  const slug = () => `${(S.company || 'my-brand').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}-${prod().name.toLowerCase().replace(/\s+/g, '-')}`;
  const saveBlob = (blob: Blob, name: string) => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name;
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  };
  const busy = async (btn: HTMLButtonElement, fn: () => Promise<void>) => {
    if (btn.disabled) return;
    const label = btn.innerHTML;
    btn.disabled = true; btn.innerHTML = '<span class="st-spin" aria-hidden="true"></span> Preparing…';
    const msg = $('#stDlMsg');
    msg.textContent = '';
    try { await fn(); msg.textContent = 'Downloaded. Enjoy your new design!'; }
    catch (err) { console.error(err); msg.textContent = 'Sorry, the download didn’t work. Please try again.'; }
    finally { btn.disabled = false; btn.innerHTML = label; }
  };
  $('#stPng').addEventListener('click', (e) => busy(e.currentTarget as HTMLButtonElement, async () => {
    const c = await raster(await sideSvg(S.side), 3);
    const blob = await new Promise<Blob>((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error('png'))), 'image/png'));
    const p = prod();
    saveBlob(blob, `${slug()}${p.sides.length > 1 ? '-' + p.sides[S.side].toLowerCase() : ''}.png`);
  }));
  $('#stPdf').addEventListener('click', (e) => busy(e.currentTarget as HTMLButtonElement, async () => {
    const { jsPDF } = await import('jspdf');
    const p = prod();
    const [w, h] = p.inches;
    const o = w > h ? 'landscape' : 'portrait';
    const doc = new jsPDF({ orientation: o, unit: 'in', format: [w, h] });
    for (let i = 0; i < p.sides.length; i++) {
      if (i) doc.addPage([w, h], o);
      const c = await raster(await sideSvg(i), 3);
      doc.addImage(c.toDataURL('image/jpeg', 0.95), 'JPEG', 0, 0, w, h);
    }
    doc.save(`${slug()}.pdf`);
  }));

  /* ---------- print order ---------- */
  const dlg = $<HTMLDialogElement>('#stOrder');
  const form = $<HTMLFormElement>('#stOrderForm');
  const formBody = form.innerHTML;
  $('#stOrderBtn').addEventListener('click', () => {
    if (!form.querySelector('[name="name"]')) form.innerHTML = formBody;
    const q = quote();
    $('#stSum', form).innerHTML = `<span class="st-sum-art"></span><span><b>${q.qty.toLocaleString()} × ${q.p.name}</b><small>${q.paper.name} paper${O.rush ? ' · rush' : ''} · ${q.p.size}</small></span><strong>${money(q.total)}</strong>`;
    const mini = $('.st-sum-art', form);
    mini.style.setProperty('--ar', `${q.p.w} / ${q.p.h}`);
    mount(mini, 0);
    const set = (n: string, v: string) => { const i = $<HTMLInputElement>(`[name="${n}"]`, form); if (i) i.value = v; };
    set('product', q.p.name); set('quantity', String(q.qty)); set('paper', q.paper.name); set('rush', O.rush ? 'Yes' : 'No'); set('price', money(q.total)); set('template', S.template);
    const { logo, ...rest } = S;
    set('design', JSON.stringify({ ...rest, logo: logo ? 'uploaded (ask customer for file)' : 'none' }));
    set('name', S.name === defaults.name ? '' : S.name);
    set('email', S.email === defaults.email ? '' : S.email);
    set('phone', S.phone === defaults.phone ? '' : S.phone);
    dlg.showModal();
  });
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  $$('[data-close]', dlg).forEach((b) => b.addEventListener('click', () => dlg.close()));
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const endpoint = form.dataset.endpoint;
    const done = () => {
      form.innerHTML = `<div class="sent"><svg width="56" height="56" viewBox="0 0 56 56" aria-hidden="true"><circle cx="28" cy="28" r="26" fill="none" stroke="currentColor" stroke-width="3"/><path d="M17 29l7 7 15-15" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg><h3>Your print order is in!</h3><p>We’ll email a final proof within a few hours. Nothing is printed until you approve it.</p><button type="button" class="btn btn-primary" data-close>Back to my design</button></div>`;
      $$('[data-close]', form).forEach((b) => b.addEventListener('click', () => dlg.close()));
    };
    if (!endpoint) { done(); return; }
    const btn = $<HTMLButtonElement>('button[type="submit"]', form);
    btn.disabled = true; btn.textContent = 'Sending…';
    try {
      const r = await fetch(endpoint, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
      if (!r.ok) throw new Error(String(r.status));
      done();
    } catch {
      btn.disabled = false; btn.textContent = 'Try again';
      $('.form-err', form).textContent = 'Your order didn’t send. Please try again, or call (734) 415-6924.';
    }
  });

  /* start */
  $$('[data-font]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.font === S.font)));
  setProduct(S.product, false);
  document.fonts.ready.then(draw);
}
