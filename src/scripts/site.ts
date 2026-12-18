import { inject } from '@vercel/analytics';
// Shared client-side behaviour for every page. Each block checks that its elements exist.
const root = document.documentElement;
const rm = matchMedia('(prefers-reduced-motion: reduce)');
const $ = <T extends Element = HTMLElement>(s: string, c: ParentNode = document) => c.querySelector<T>(s) as T | null;
const $$ = <T extends Element = HTMLElement>(s: string, c: ParentNode = document) => [...c.querySelectorAll<T>(s)];
const ease = 'cubic-bezier(.2,.7,.1,1)';

/* theme */
$('#theme')?.addEventListener('click', () => {
  const t = root.dataset.theme === 'dark' ? 'light' : 'dark';
  root.dataset.theme = t;
  try { localStorage.setItem('tc-theme', t); } catch {}
});

/* offer bar */
$$('[data-dismiss]').forEach((b) => b.addEventListener('click', () => {
  const el = document.getElementById(b.dataset.dismiss!);
  el?.remove();
  try { sessionStorage.setItem('tc-offer', '0'); } catch {}
}));
try { if (sessionStorage.getItem('tc-offer') === '0') $('#offer')?.remove(); } catch {}

/* header, progress bar, process line */
const hdr = $('header');
const bar = $('#progress');
const steps = $('#steps');
const stepEls = steps ? ([...steps.children] as HTMLElement[]) : [];
const onScroll = () => {
  hdr?.classList.toggle('scrolled', scrollY > 20);
  const h = root.scrollHeight - innerHeight;
  if (bar) bar.style.transform = `scaleX(${h > 0 ? scrollY / h : 0})`;
  if (steps) {
    const r = steps.getBoundingClientRect();
    const p = Math.min(Math.max((innerHeight * 0.75 - r.top) / (r.height + innerHeight * 0.25), 0), 1);
    steps.style.setProperty('--p', String(p));
    stepEls.forEach((s, i) => s.classList.toggle('lit', p >= i / Math.max(stepEls.length - 1, 1) - 0.02));
  }
};
addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* services dropdown */
const sb = $<HTMLButtonElement>('#svcBtn');
const sd = $('#svcDrop');
if (sb && sd) {
  const li = sb.parentElement!;
  let ht: number | undefined;
  const setDrop = (o: boolean) => { sd.classList.toggle('open', o); sb.setAttribute('aria-expanded', String(o)); };
  sb.addEventListener('click', () => setDrop(!sd.classList.contains('open')));
  li.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { clearTimeout(ht); setDrop(true); } });
  li.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') ht = window.setTimeout(() => setDrop(false), 180); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && sd.classList.contains('open')) { setDrop(false); sb.focus(); } });
  document.addEventListener('click', (e) => { if (!li.contains(e.target as Node)) setDrop(false); });
}

/* mobile menu */
const mb = $('#menuBtn');
const mm = $('#mobileMenu');
if (mb && mm) {
  mb.addEventListener('click', () => { const o = mm.classList.toggle('open'); mb.setAttribute('aria-expanded', String(o)); });
  $$('a', mm).forEach((a) => a.addEventListener('click', () => { mm.classList.remove('open'); mb.setAttribute('aria-expanded', 'false'); }));
}

/* split headings into words for the reveal */
$$('.words').forEach((h) => {
  const words = (h.textContent || '').trim().split(/\s+/);
  h.setAttribute('aria-label', words.join(' '));
  h.innerHTML = words.map((w, k) => `<span class="w" aria-hidden="true"><span style="--k:${k}">${w.replace(/</g, '&lt;')}</span></span>`).join(' ');
});

/* reveal on scroll */
const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
$$('.rv,.words,.reveal-once').forEach((el) => io.observe(el));

/* count-up numbers */
const co = new IntersectionObserver((es) => es.forEach((e) => {
  if (!e.isIntersecting) return;
  co.unobserve(e.target);
  if (rm.matches) return;
  const el = e.target as HTMLElement;
  const end = Number(el.dataset.count);
  const s = el.dataset.suffix || '';
  const t0 = performance.now();
  const tick = (t: number) => {
    const p = Math.min((t - t0) / 1500, 1);
    const v = end * (1 - Math.pow(1 - p, 3));
    el.textContent = (end >= 1000 ? (p < 1 ? (v / 1000).toFixed(1) : Math.round(v / 1000)) + 'k' : Math.round(v)) + s;
    if (p < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}), { threshold: 0.6 });
$$('[data-count]').forEach((el) => co.observe(el));

/* filter groups: buttons with data-f filter items with data-cat inside data-filter-target */
$$('[data-filter]').forEach((group) => {
  const target = document.getElementById(group.dataset.filter!);
  if (!target) return;
  const btns = $$<HTMLButtonElement>('button', group);
  btns.forEach((b) => b.addEventListener('click', () => {
    btns.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    const f = b.dataset.f!;
    $$('[data-cat]', target).forEach((w) => {
      const on = f === 'all' || w.dataset.cat!.split(' ').includes(f);
      w.classList.toggle('hide', !on);
      w.classList.remove('show');
      if (on) { void w.offsetWidth; w.classList.add('show'); }
    });
  }));
});

/* tabs (packages) with a sliding indicator */
$$('[role="tablist"]').forEach((list) => {
  const tabs = $$<HTMLButtonElement>('[role="tab"]', list);
  const ind = $('.tab-ind', list);
  const select = (tab: HTMLButtonElement, focus = false) => {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      const panel = document.getElementById(t.getAttribute('aria-controls')!);
      if (panel) { panel.hidden = !on; if (on && !rm.matches) panel.animate([{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { duration: 500, easing: ease }); }
    });
    if (ind) { ind.style.width = tab.offsetWidth + 'px'; ind.style.transform = `translateX(${tab.offsetLeft}px)`; }
    if (focus) tab.focus();
    if (list.dataset.hash !== undefined) history.replaceState(null, '', '#' + tab.dataset.key);
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(t));
    t.addEventListener('keydown', (e) => {
      const n = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (n) { e.preventDefault(); select(tabs[(i + n + tabs.length) % tabs.length], true); }
    });
  });
  const fromHash = tabs.find((t) => '#' + t.dataset.key === location.hash);
  select(fromHash || tabs.find((t) => t.getAttribute('aria-selected') === 'true') || tabs[0]);
  addEventListener('resize', () => { const cur = tabs.find((t) => t.getAttribute('aria-selected') === 'true'); if (cur && ind) { ind.style.width = cur.offsetWidth + 'px'; ind.style.transform = `translateX(${cur.offsetLeft}px)`; } });
});

/* animated <details>: FAQ (one open at a time inside .accordion) and "show all features" */
$$<HTMLDetailsElement>('details.anim').forEach((d) => {
  const s = $('summary', d)!;
  const a = $('.ans', d)!;
  s.addEventListener('click', (e) => {
    e.preventDefault();
    const open = !d.open;
    const acc = d.closest('.accordion');
    if (open && acc) $$<HTMLDetailsElement>('details.anim[open]', acc).forEach((o) => { if (o !== d) $('summary', o)!.click(); });
    if (rm.matches) { d.open = open; return; }
    if (open) {
      d.open = true;
      const h = a.scrollHeight;
      a.animate([{ height: '0px', opacity: 0 }, { height: h + 'px', opacity: 1 }], { duration: 450, easing: ease });
    } else {
      const h = a.scrollHeight;
      const an = a.animate([{ height: h + 'px', opacity: 1 }, { height: '0px', opacity: 0 }], { duration: 350, easing: ease });
      an.onfinish = () => { d.open = false; };
    }
  });
});

/* spotlight glow that follows the cursor on cards */
$$('.spot').forEach((c) => c.addEventListener('pointermove', (e) => {
  const r = c.getBoundingClientRect();
  c.style.setProperty('--mx', e.clientX - r.left + 'px');
  c.style.setProperty('--my', e.clientY - r.top + 'px');
}));

/* magnetic buttons */
$$('.mag').forEach((b) => {
  b.addEventListener('pointermove', (e) => {
    if (rm.matches || e.pointerType !== 'mouse') return;
    const r = b.getBoundingClientRect();
    b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.18}px,${(e.clientY - r.top - r.height / 2) * 0.3}px)`;
  });
  b.addEventListener('pointerleave', () => { b.style.transform = ''; });
});

/* cursor ring */
const cur = $('#cursor');
if (cur) {
  let cx = 0, cy = 0, tx = 0, ty = 0, run = false;
  const loop = () => {
    cx += (tx - cx) * 0.18; cy += (ty - cy) * 0.18;
    cur.style.transform = `translate(${cx}px,${cy}px)`;
    if (Math.abs(tx - cx) + Math.abs(ty - cy) > 0.5) requestAnimationFrame(loop); else run = false;
  };
  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || rm.matches) return;
    tx = e.clientX; ty = e.clientY;
    cur.classList.add('on');
    cur.classList.toggle('big', !!(e.target as Element).closest('a,button,label,summary,[role="tab"]'));
    if (!run) { run = true; requestAnimationFrame(loop); }
  });
  document.addEventListener('pointerleave', () => cur.classList.remove('on'));
}

/* hero dot grid that lifts toward the cursor */
const cv = $<HTMLCanvasElement>('#grid');
if (cv) {
  const x = cv.getContext('2d')!;
  let W = 0, H = 0, pts: [number, number][] = [], mx = -999, my = -999, raf = 0;
  const draw = () => {
    const cs = getComputedStyle(root);
    const col = cs.getPropertyValue('--dot').trim();
    const acc = cs.getPropertyValue('--accent').trim();
    x.clearRect(0, 0, W, H);
    for (const [px, py] of pts) {
      const k = Math.max(0, 1 - Math.hypot(px - mx, py - my) / 170);
      x.fillStyle = k > 0.05 ? acc : col;
      x.globalAlpha = k > 0.05 ? 0.25 + k * 0.75 : 1;
      x.beginPath();
      x.arc(px + (px - mx) * k * 0.12, py + (py - my) * k * 0.12, 1.3 + k * 3, 0, 7);
      x.fill();
    }
    x.globalAlpha = 1;
  };
  const size = () => {
    const d = Math.min(devicePixelRatio || 1, 2);
    W = cv.offsetWidth; H = cv.offsetHeight;
    cv.width = W * d; cv.height = H * d;
    x.setTransform(d, 0, 0, d, 0, 0);
    pts = [];
    for (let yy = 17; yy < H; yy += 34) for (let xx = 17; xx < W; xx += 34) pts.push([xx, yy]);
    draw();
  };
  const hero = cv.parentElement!;
  hero.addEventListener('pointermove', (e) => {
    if (rm.matches) return;
    const r = cv.getBoundingClientRect();
    mx = e.clientX - r.left; my = e.clientY - r.top;
    cancelAnimationFrame(raf); raf = requestAnimationFrame(draw);
  });
  hero.addEventListener('pointerleave', () => { mx = my = -999; draw(); });
  new MutationObserver(draw).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  new ResizeObserver(size).observe(cv);
}

/* portfolio videos: play on hover, tap to toggle */
$$<HTMLVideoElement>('video[data-hover]').forEach((v) => {
  const card = v.closest('.work, .tile') || v;
  card.addEventListener('pointerenter', () => { if (!rm.matches) v.play().catch(() => {}); });
  card.addEventListener('pointerleave', () => { v.pause(); });
});

/* lightbox for portfolio images and videos */
const lb = $<HTMLDialogElement>('#lightbox');
if (lb) {
  const body = $('.lb-body', lb)!;
  const cap = $('.lb-cap', lb)!;
  let items: HTMLElement[] = [];
  let idx = 0;
  const show = (i: number) => {
    idx = (i + items.length) % items.length;
    const it = items[idx];
    const src = it.dataset.full!;
    body.innerHTML = '';
    if (it.dataset.type === 'video') {
      const v = document.createElement('video');
      v.src = src; v.controls = true; v.autoplay = true; v.playsInline = true;
      body.append(v);
    } else {
      const img = new Image();
      img.src = src; img.alt = it.dataset.alt || '';
      if (it.dataset.tall) body.classList.add('tall'); else body.classList.remove('tall');
      body.append(img);
    }
    cap.textContent = `${it.dataset.alt || ''} (${idx + 1} of ${items.length})`;
  };
  $$('[data-full]').forEach((el) => el.addEventListener('click', (e) => {
    e.preventDefault();
    items = $$('[data-full]').filter((x) => !x.closest('.hide'));
    show(items.indexOf(el));
    lb.showModal();
  }));
  $('.lb-close', lb)?.addEventListener('click', () => lb.close());
  $('.lb-prev', lb)?.addEventListener('click', () => show(idx - 1));
  $('.lb-next', lb)?.addEventListener('click', () => show(idx + 1));
  lb.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') show(idx + 1); if (e.key === 'ArrowLeft') show(idx - 1); });
  lb.addEventListener('click', (e) => { if (e.target === lb) lb.close(); });
  lb.addEventListener('close', () => { body.innerHTML = ''; });
}

/* table of contents scroll spy (legal pages) */
const toc = $('.toc');
if (toc) {
  const links = $$<HTMLAnchorElement>('a', toc);
  const secs = links.map((a) => document.getElementById(a.hash.slice(1))).filter(Boolean) as HTMLElement[];
  const spy = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) links.forEach((a) => a.classList.toggle('on', a.hash === '#' + e.target.id));
  }), { rootMargin: '-30% 0px -60% 0px' });
  secs.forEach((s) => spy.observe(s));
}

/* quote forms */
$$<HTMLFormElement>('form[data-quote]').forEach((f) => {
  // multi-step forms
  const stepsEls = $$('.fstep', f);
  const dots = $$('.form-steps i', f);
  let step = 0;
  const go = (n: number) => {
    if (!stepsEls.length) return;
    step = Math.max(0, Math.min(n, stepsEls.length - 1));
    stepsEls.forEach((s, i) => { s.hidden = i !== step; });
    dots.forEach((d, i) => d.classList.toggle('on', i <= step));
    if (!rm.matches) stepsEls[step].animate([{ opacity: 0, transform: 'translateX(24px)' }, { opacity: 1, transform: 'none' }], { duration: 400, easing: ease });
    ($('input,select,textarea', stepsEls[step]) as HTMLElement | null)?.focus({ preventScroll: true });
  };
  $$('[data-next]', f).forEach((b) => b.addEventListener('click', () => {
    const fields = $$<HTMLInputElement>('input,select,textarea', stepsEls[step]);
    const bad = fields.find((x) => !x.checkValidity());
    if (bad) { bad.reportValidity(); return; }
    go(step + 1);
  }));
  $$('[data-back]', f).forEach((b) => b.addEventListener('click', () => go(step - 1)));
  if (stepsEls.length) go(0);

  f.addEventListener('submit', async (e) => {
    e.preventDefault();
    const endpoint = f.dataset.endpoint;
    const done = (msg: string) => {
      f.innerHTML = `<div class="sent"><svg width="56" height="56" viewBox="0 0 56 56" aria-hidden="true"><circle cx="28" cy="28" r="26" fill="none" stroke="currentColor" stroke-width="3"/><path d="M17 29l7 7 15-15" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg><h3>${msg}</h3><p>Prefer to talk now? Call <a href="tel:+17344156924">(734) 415-6924</a>.</p></div>`;
    };
    if (!endpoint) { done('Thanks! We’ll get back to you in under 6 hours.'); return; }
    const btn = $<HTMLButtonElement>('button[type="submit"]', f);
    if (btn) { btn.disabled = true; btn.textContent = 'Sending…'; }
    try {
      const r = await fetch(endpoint, { method: 'POST', body: new FormData(f), headers: { Accept: 'application/json' } });
      if (!r.ok) throw new Error(String(r.status));
      done('Thanks! We’ll get back to you in under 6 hours.');
    } catch {
      if (btn) { btn.disabled = false; btn.textContent = 'Try again'; }
      let err = $('.form-err', f);
      if (!err) { err = document.createElement('p'); err.className = 'form-err'; f.append(err); }
      err.textContent = 'Your request didn’t send. Please try again, or call (734) 415-6924.';
    }
  });
});

/* prefill the package from ?package= links */
const pkgName = new URLSearchParams(location.search).get('package');
if (pkgName) {
  $$<HTMLInputElement>('input[name="package"]').forEach((i) => { i.value = pkgName; });
  $$('.pkg-note').forEach((n) => { n.hidden = false; n.textContent = `Package: ${pkgName}`; });
}

/* live chat placeholder: swap in the real chatbot by setting site.chatUrl or listening for "tc:open-chat" */
{
  const chat = $('#chat');
  const btn = $<HTMLButtonElement>('#chatBtn');
  const pop = $('#chatPop');
  if (chat && btn && pop) {
    const set = (open: boolean) => { pop.hidden = !open; btn.setAttribute('aria-expanded', String(open)); };
    btn.addEventListener('click', () => {
      const url = chat.dataset.chatUrl;
      const evt = new CustomEvent('tc:open-chat', { cancelable: true });
      if (!window.dispatchEvent(evt)) return; // a chat widget handled it
      if (url) { window.open(url, '_blank', 'noopener'); return; }
      set(pop.hidden);
    });
    $('#chatX')?.addEventListener('click', () => { set(false); btn.focus(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !pop.hidden) set(false); });
  }
}

/* analytics + cookie consent. Vercel Analytics is cookie-free; Google Analytics waits for consent. */
// Vercel Web Analytics only exists on Vercel hosting.
if (document.body.dataset.va) inject();
{
  const box = $('#consent');
  const ga = document.body.dataset.ga;
  const KEY = 'tc-consent';
  const loadGA = () => {
    const w = window as any;
    if (!ga || w.gtag) return;
    const s = document.createElement('script');
    s.async = true; s.src = `https://www.googletagmanager.com/gtag/js?id=${ga}`;
    document.head.append(s);
    w.dataLayer = w.dataLayer || [];
    w.gtag = function () { w.dataLayer.push(arguments); };
    w.gtag('js', new Date()); w.gtag('config', ga);
  };
  let choice: string | null = null;
  try { choice = localStorage.getItem(KEY); } catch {}
  if (choice === 'yes') loadGA();
  if (box && !choice && !root.classList.contains('static')) {
    box.hidden = false;
    $$('[data-consent]', box).forEach((b) => b.addEventListener('click', () => {
      const v = b.dataset.consent!;
      try { localStorage.setItem(KEY, v); } catch {}
      box.hidden = true;
      if (v === 'yes') loadGA();
    }));
  }
}
