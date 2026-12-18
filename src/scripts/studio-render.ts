// Draws each product as SVG from the customer's brand settings.
// Units are 1/100 inch, so a business card is 350 × 200.
import QRCode from 'qrcode';
import { products, fonts, type ProductId } from '../data/studio';

export type Design = {
  product: ProductId;
  side: number;
  template: string;
  company: string;
  tagline: string;
  name: string;
  title: string;
  phone: string;
  email: string;
  web: string;
  address: string;
  headline: string;
  message: string;
  points: string;
  palette: string;
  p: string;
  a: string;
  font: string;
  logo: string;
  logoAR: number;
  qr: boolean;
  qrLink: string;
};

let S: Design;
const INK = '#17121F';
const MUTED = '#5E5870';
const W = '#FFFFFF';

/* colour helpers */
const rgb = (h: string) => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const hex = (c: number[]) => '#' + c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
export const mix = (a: string, b: string, t: number) => { const x = rgb(a), y = rgb(b); return hex(x.map((v, i) => v + (y[i] - v) * t)); };
const lum = (h: string) => { const [r, g, b] = rgb(h).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const contrast = (a: string, b: string) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
export const on = (bg: string) => (contrast(bg, W) >= contrast(bg, INK) ? W : INK);

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const F = () => fonts.find((f) => f.id === S.font) || fonts[0];

type T = { s: number; c: string; f?: 'h' | 'b'; w?: number; a?: 'start' | 'middle' | 'end'; max?: number; ls?: number; op?: number; up?: boolean };
const attrs = (o: T) => {
  const f = F();
  const fam = o.f === 'h' ? f.h : f.b;
  const w = o.w ?? (o.f === 'h' ? f.hw : 400);
  return `font-family="'${fam}', sans-serif" font-size="${o.s}" font-weight="${w}" fill="${o.c}"${o.a && o.a !== 'start' ? ` text-anchor="${o.a}"` : ''}${o.ls ? ` letter-spacing="${o.ls}"` : ''}${o.op != null ? ` opacity="${o.op}"` : ''}`;
};
const tx = (x: number, y: number, str: string, o: T) => {
  if (!str) return '';
  return `<text x="${x}" y="${y}" ${attrs(o)}${o.max ? ` data-max="${o.max}"` : ''}>${esc(o.up ? str.toUpperCase() : str)}</text>`;
};

const cv = typeof document !== 'undefined' ? document.createElement('canvas').getContext('2d') : null;
type P = T & { max: number; lh?: number; lines?: number };
const para = (x: number, y: number, str: string, o: P) => {
  if (!str || !cv) return { svg: '', h: 0, last: y };
  const f = F();
  const fam = o.f === 'h' ? f.h : f.b;
  cv.font = `${o.w ?? (o.f === 'h' ? f.hw : 400)} ${o.s}px '${fam}', sans-serif`;
  const out: string[] = [];
  for (const p of str.split('\n')) {
    let line = '';
    for (const word of p.split(/\s+/).filter(Boolean)) {
      const t = line ? `${line} ${word}` : word;
      if (line && cv.measureText(t).width > o.max) { out.push(line); line = word; } else line = t;
    }
    if (line) out.push(line);
  }
  if (o.lines && out.length > o.lines) { out.length = o.lines; out[o.lines - 1] = out[o.lines - 1].replace(/\s*\S*$/, '') + '…'; }
  const lh = o.s * (o.lh ?? 1.3);
  const spans = out.map((l, i) => `<tspan x="${x}"${i ? ` dy="${lh}"` : ''}>${esc(l)}</tspan>`).join('');
  return { svg: `<text x="${x}" y="${y}" ${attrs(o)}>${spans}</text>`, h: out.length * lh, last: y + (out.length - 1) * lh };
};

const rect = (x: number, y: number, w: number, h: number, fill: string, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"${extra}/>`;
const circle = (cx: number, cy: number, r: number, fill: string, op = 1) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}"${op < 1 ? ` opacity="${op}"` : ''}/>`;

const initials = () => (S.company || 'Your Brand').split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
const lw = (h: number, max = h * 3) => (S.logo ? Math.min(h * (S.logoAR || 1), max) : h);
// logo box: height h, aligned left/centre/right at x
const logo = (x: number, y: number, h: number, fill: string, al: 'l' | 'c' | 'r' = 'l', max = h * 3) => {
  const w = lw(h, max);
  const x0 = al === 'c' ? x - w / 2 : al === 'r' ? x - w : x;
  if (S.logo) return `<image href="${S.logo}" x="${x0}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid meet"/>`;
  return `<rect x="${x0}" y="${y}" width="${h}" height="${h}" rx="${h * 0.26}" fill="${fill}"/>` + tx(x0 + h / 2, y + h * 0.64, initials(), { s: h * 0.42, f: 'h', c: on(fill), a: 'middle' });
};
const contacts = () => [S.phone, S.email, S.web, S.address].filter(Boolean);
const labelled = () => ([['Call', S.phone], ['Email', S.email], ['Web', S.web], ['Visit', S.address]] as const).filter((r) => r[1]);
const points = () => S.points.split('\n').map((s) => s.trim()).filter(Boolean).slice(0, 4);
// QR code: white badge with the code inside, 2-module quiet zone
const qrCache = new Map<string, { d: string; n: number }>();
export const qrTarget = (d: Pick<Design, 'qrLink' | 'web'>) => {
  const v = (d.qrLink || d.web || '').trim();
  if (!v) return '';
  if (/^[a-z][a-z0-9+.-]*:/i.test(v)) return v;
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return `mailto:${v}`;
  if (/^[\d\s()+.-]{7,}$/.test(v)) return `tel:${v.replace(/[^\d+]/g, '')}`;
  return `https://${v.replace(/^\/+/, '')}`;
};
const qrData = (text: string) => {
  let hit = qrCache.get(text);
  if (!hit) {
    const m = QRCode.create(text, { errorCorrectionLevel: 'M' }).modules;
    let d = '';
    for (let r = 0; r < m.size; r++) for (let c = 0; c < m.size; c++) if (m.data[r * m.size + c]) d += `M${c} ${r}h1v1h-1z`;
    hit = { d, n: m.size };
    qrCache.set(text, hit);
  }
  return hit;
};
const qr = (x: number, y: number, size: number, label = '', labelColor = INK) => {
  if (!S.qr) return '';
  const text = qrTarget(S);
  if (!text) return '';
  const { d, n } = qrData(text);
  const k = size / (n + 4);
  return `<g class="qr"><rect x="${x}" y="${y}" width="${size}" height="${size}" rx="${size * 0.08}" fill="#FFFFFF"/><path transform="translate(${x + 2 * k} ${y + 2 * k}) scale(${k})" d="${d}" fill="${INK}" shape-rendering="crispEdges"/></g>`
    + (label ? tx(x + size / 2, y + size + size * 0.16 + 4, label, { s: Math.max(6, size * 0.11), c: labelColor, a: 'middle', w: 600 }) : '');
};
const wave = (d: string, fill: string, op = 1) => `<path d="${d}" fill="${fill}"${op < 1 ? ` opacity="${op}"` : ''}/>`;
const frame = (x: number, y: number, w: number, h: number, c: string, sw = 1) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="${c}" stroke-width="${sw}"/>`;
const guide = (s: string) => `<g class="guide">${s}</g>`;
const join = (xs: string[]) => xs.filter(Boolean).join('   ·   ');

/* ---------- business card 350 × 200 ---------- */
function card(side: number) {
  const { p: P, a: A, template: t } = S;
  const q = S.qr;
  if (t === 'split') {
    if (side === 0) return rect(0, 0, 350, 200, W) + rect(0, 0, 128, 200, P) + logo(64, 56, 44, A, 'c', 100) + tx(64, 132, S.company, { s: 8.5, f: 'h', c: on(P), a: 'middle', max: 104 })
      + tx(150, 72, S.name, { s: 17, f: 'h', c: INK, max: 178 }) + tx(150, 86, S.title, { s: 8, c: P, w: 600, max: 178 }) + rect(150, 96, 24, 2, A)
      + contacts().map((v, i) => tx(150, 120 + i * 12, v, { s: 7.3, c: MUTED, max: 178 })).join('');
    return rect(0, 0, 350, 200, W) + rect(222, 0, 128, 200, P) + rect(214, 0, 8, 200, A) + tx(22, 94, S.company, { s: 18, f: 'h', c: INK, max: 180 }) + tx(22, 110, S.tagline, { s: 8, c: MUTED, max: 180 })
      + logo(286, q ? 34 : 76, 44, A, 'c', 100) + qr(268, 112, 36);
  }
  if (t === 'wave') {
    if (side === 0) return rect(0, 0, 350, 200, W) + wave('M0 156C90 126 210 196 350 140V200H0Z', A) + wave('M0 168C100 142 220 204 350 156V200H0Z', P) + logo(328, 22, 32, P, 'r', 110)
      + tx(22, 58, S.name, { s: 18, f: 'h', c: INK, max: 220 }) + tx(22, 72, S.title, { s: 8, c: P, w: 600, max: 220 })
      + contacts().map((v, i) => tx(22, 96 + i * 12, v, { s: 7.3, c: MUTED, max: 220 })).join('');
    return rect(0, 0, 350, 200, P) + wave('M0 0H350V44C250 84 120 14 0 64Z', A) + wave('M0 0H350V30C250 70 120 0 0 50Z', mix(P, W, 0.12))
      + tx(175, 120, S.company, { s: 18, f: 'h', c: on(P), a: 'middle', max: q ? 230 : 280 }) + tx(175, 136, S.tagline, { s: 8, c: on(P), op: 0.8, a: 'middle', max: q ? 230 : 280 }) + qr(300, 150, 36);
  }
  if (t === 'framed') {
    if (side === 0) return rect(0, 0, 350, 200, W) + frame(10, 10, 330, 180, P, 1.2) + frame(14, 14, 322, 172, A, 0.6) + logo(175, 28, 28, P, 'c', 100)
      + tx(175, 74, S.company, { s: 7, c: P, a: 'middle', ls: 1.6, up: true, w: 600, max: 280 }) + tx(175, 106, S.name, { s: 17, f: 'h', c: INK, a: 'middle', max: 290 })
      + tx(175, 119, S.title, { s: 7.5, c: MUTED, a: 'middle', max: 290 }) + tx(175, 150, join([S.phone, S.email]), { s: 7, c: MUTED, a: 'middle', max: 300 }) + tx(175, 162, join([S.web, S.address]), { s: 7, c: MUTED, a: 'middle', max: 300 });
    return rect(0, 0, 350, 200, P) + frame(10, 10, 330, 180, A, 1.2) + tx(175, q ? 82 : 100, S.company, { s: 18, f: 'h', c: on(P), a: 'middle', max: 260 })
      + tx(175, q ? 98 : 116, S.tagline, { s: 7, c: A, a: 'middle', ls: 1, up: true, w: 600, max: 260 }) + qr(159, 114, 32);
  }
  if (t === 'bold') {
    if (side === 0) return rect(0, 0, 350, 200, P) + circle(345, -15, 105, A) + circle(345, -15, 68, P) + logo(22, 22, 34, A, 'l', 120)
      + tx(22, 136, S.name, { s: 20, f: 'h', c: on(P), max: 240 }) + tx(22, 151, S.title, { s: 8.5, c: A, w: 600, max: 240 })
      + tx(22, 181, join([S.phone, S.email, S.web]), { s: 7, c: on(P), op: 0.85, max: 306 });
    return rect(0, 0, 350, 200, A) + tx(22, 100, S.company, { s: 24, f: 'h', c: on(A), max: 300 }) + tx(22, 118, S.tagline, { s: 8.5, c: on(A), op: 0.75, max: 300 })
      + tx(22, 178, S.address, { s: 7, c: on(A), op: 0.7, max: 200 }) + logo(328, 148, 30, P, 'r', 90) + qr(292, 22, 36);
  }
  if (t === 'minimal') {
    if (side === 0) return rect(0, 0, 350, 200, W) + logo(175, 28, 32, P, 'c', 120)
      + tx(175, 98, S.name, { s: 16, f: 'h', c: INK, a: 'middle', max: 300 }) + tx(175, 112, S.title, { s: 6.8, c: P, a: 'middle', ls: 1.2, up: true, w: 600, max: 300 })
      + rect(160, 122, 30, 1.5, A) + tx(175, 150, join([S.phone, S.email]), { s: 7.5, c: MUTED, a: 'middle', max: 306 }) + tx(175, 163, join([S.web, S.address]), { s: 7.5, c: MUTED, a: 'middle', max: 306 });
    return rect(0, 0, 350, 200, INK) + logo(175, q ? 30 : 50, 30, A, 'c', 120) + tx(175, q ? 96 : 116, S.company, { s: 18, f: 'h', c: W, a: 'middle', max: 300 }) + tx(175, q ? 112 : 132, S.tagline, { s: 7.5, c: A, a: 'middle', max: 300 }) + qr(157, 128, 36);
  }
  if (side === 0) {
    const x = 22 + lw(40, 120) + 10;
    return rect(0, 0, 350, 200, W) + logo(22, 22, 40, P, 'l', 120) + tx(x, 40, S.company, { s: 12, f: 'h', c: INK, max: 328 - x }) + tx(x, 53, S.tagline, { s: 7, c: MUTED, max: 328 - x })
      + tx(22, 132, S.name, { s: 17, f: 'h', c: INK, max: 160 }) + tx(22, 146, S.title, { s: 8, c: P, w: 600, max: 160 })
      + contacts().map((v, i) => tx(328, 112 + i * 12, v, { s: 7.3, c: MUTED, a: 'end', max: 140 })).join('')
      + rect(0, 186, 350, 14, P) + rect(0, 186, 96, 14, A);
  }
  return rect(0, 0, 350, 200, P) + logo(175, 46, 48, A, 'c', 160) + tx(175, 128, S.company, { s: 16, f: 'h', c: on(P), a: 'middle', max: q ? 230 : 300 }) + tx(175, 144, S.tagline, { s: 8, c: A, a: 'middle', max: q ? 230 : 300 }) + qr(300, 150, 36);
}

/* ---------- letterhead 850 × 1100 ---------- */
function letter(x: number, y: number, w: number) {
  const date = new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
  const g = '#8A8496';
  let out = tx(x, y, date, { s: 11, c: g }) + tx(x, y + 40, 'Dear Jordan,', { s: 11, c: g });
  y += 72;
  const ps = [
    `Thank you for taking the time to meet with ${S.company || 'us'} last week. It was a pleasure to learn more about your goals for the coming year, and we are excited about what we can build together.`,
    'This sample text shows how your letters will look on your new letterhead. It is only here for the preview and will not be printed or included in your download.',
    'Please do not hesitate to reach out if you have any questions. We look forward to working with you.',
  ];
  for (const p of ps) { const r = para(x, y, p, { s: 11, c: g, max: w, lh: 1.65 }); out += r.svg; y += r.h + 14; }
  out += tx(x, y + 16, 'Sincerely,', { s: 11, c: g }) + tx(x, y + 64, S.name, { s: 13, f: 'h', c: g }) + tx(x, y + 80, S.title, { s: 10, c: g });
  return guide(out);
}
function letterhead() {
  return letterheadBody() + qr(700, 900, 80);
}
function letterheadBody() {
  const { p: P, a: A, template: t } = S;
  const con = contacts();
  if (t === 'split') {
    let side = '';
    labelled().forEach(([l, v], i) => { side += tx(30, 860 + i * 46, l, { s: 8, c: A, ls: 1.2, up: true, w: 600 }) + tx(30, 878 + i * 46, v, { s: 10, c: on(P), max: 170 }); });
    return rect(0, 0, 850, 1100, W) + rect(0, 0, 230, 1100, P) + rect(230, 0, 6, 1100, A) + logo(115, 70, 70, A, 'c', 180)
      + tx(115, 190, S.company, { s: 16, f: 'h', c: on(P), a: 'middle', max: 190 }) + tx(115, 210, S.tagline, { s: 9.5, c: A, a: 'middle', max: 190 }) + side + letter(290, 120, 490);
  }
  if (t === 'wave') {
    const x = 70 + lw(56, 200) + 16;
    return rect(0, 0, 850, 1100, W) + wave('M0 0H850V146C650 206 300 106 0 176Z', A) + wave('M0 0H850V130C650 190 300 90 0 160Z', P) + logo(70, 40, 56, A, 'l', 200)
      + tx(x, 74, S.company, { s: 24, f: 'h', c: on(P), max: 520 - x }) + tx(x, 96, S.tagline, { s: 10.5, c: A, max: 520 - x })
      + con.map((v, i) => tx(780, 50 + i * 17, v, { s: 10, c: on(P), op: 0.9, a: 'end', max: 240 })).join('')
      + letter(70, 260, 710) + tx(425, 1020, S.address, { s: 10, c: MUTED, a: 'middle', max: 710 }) + wave('M0 1064C300 1024 600 1100 850 1044V1100H0Z', P) + wave('M0 1080C300 1050 600 1110 850 1066V1100H0Z', A, 0.9);
  }
  if (t === 'framed') {
    return rect(0, 0, 850, 1100, W) + frame(30, 30, 790, 1040, P, 2) + frame(38, 38, 774, 1024, A, 1) + logo(425, 76, 50, P, 'c', 200)
      + tx(425, 160, S.company, { s: 22, f: 'h', c: INK, a: 'middle', max: 600 }) + tx(425, 180, S.tagline, { s: 9.5, c: P, a: 'middle', ls: 1.4, up: true, w: 600, max: 600 })
      + rect(395, 198, 60, 2, A) + letter(100, 270, 650) + tx(425, 1008, join([S.phone, S.email, S.web]), { s: 10, c: MUTED, a: 'middle', max: 650 }) + tx(425, 1026, S.address, { s: 10, c: MUTED, a: 'middle', max: 650 });
  }
  if (t === 'bold') {
    const x = 70 + lw(72, 220) + 20;
    return rect(0, 0, 850, 1100, W) + rect(0, 0, 850, 180, P) + rect(0, 0, 14, 180, A) + logo(70, 54, 72, A, 'l', 220)
      + tx(x, 92, S.company, { s: 28, f: 'h', c: on(P), max: 520 - x }) + tx(x, 116, S.tagline, { s: 11, c: A, max: 520 - x })
      + con.map((v, i) => tx(780, 66 + i * 18, v, { s: 10.5, c: on(P), op: 0.9, a: 'end', max: 240 })).join('')
      + letter(70, 260, 710) + tx(425, 1052, S.address, { s: 10, c: MUTED, a: 'middle', max: 710 }) + rect(0, 1080, 850, 20, P) + rect(0, 1080, 220, 20, A);
  }
  if (t === 'minimal') {
    return rect(0, 0, 850, 1100, W) + logo(425, 62, 52, P, 'c', 200) + tx(425, 150, S.company, { s: 20, f: 'h', c: INK, a: 'middle', max: 600 })
      + tx(425, 170, S.tagline, { s: 9.5, c: P, a: 'middle', ls: 1.4, up: true, w: 600, max: 600 }) + letter(90, 250, 670)
      + rect(90, 1012, 670, 1, '#E4E0EA') + tx(425, 1040, join([S.phone, S.email, S.web]), { s: 10, c: MUTED, a: 'middle', max: 670 }) + tx(425, 1058, S.address, { s: 10, c: MUTED, a: 'middle', max: 670 });
  }
  const x = 70 + lw(64, 200) + 18;
  return rect(0, 0, 850, 1100, W) + logo(70, 58, 64, P, 'l', 200) + tx(x, 90, S.company, { s: 26, f: 'h', c: INK, max: 520 - x }) + tx(x, 112, S.tagline, { s: 11, c: P, max: 520 - x })
    + con.map((v, i) => tx(780, 72 + i * 18, v, { s: 10.5, c: MUTED, a: 'end', max: 240 })).join('')
    + rect(70, 156, 710, 3, P) + rect(70, 156, 120, 3, A) + letter(70, 232, 710)
    + rect(0, 1050, 850, 50, P) + tx(425, 1080, join([S.company, S.web]), { s: 10, c: on(P), a: 'middle', max: 760 });
}

/* ---------- tri-fold brochure 1100 × 850, panels of 366.67 ---------- */
function brochure(side: number) {
  const { p: P, a: A, template: t } = S;
  const pw = 1100 / 3;
  const bold = t === 'bold', min = t === 'minimal';
  const light = { bg: W, fg: INK, mut: MUTED, head: P };
  const th = bold
    ? { bg: P, fg: on(P), mut: mix(on(P), P, 0.3), head: A, hi: A, hiFg: on(A), cover: P, coverFg: on(P), mark: A }
    : min ? { ...light, hi: mix(P, W, 0.93), hiFg: INK, cover: W, coverFg: INK, mark: P }
    : t === 'split' ? { ...light, hi: P, hiFg: on(P), cover: A, coverFg: on(A), mark: P }
    : t === 'framed' ? { ...light, hi: W, hiFg: INK, cover: W, coverFg: INK, mark: P }
    : { ...light, hi: mix(P, W, 0.92), hiFg: INK, cover: P, coverFg: on(P), mark: A };
  const folds = guide(`<line x1="${pw}" y1="0" x2="${pw}" y2="850" stroke="#9A93A8" stroke-dasharray="8 8" opacity=".6"/><line x1="${pw * 2}" y1="0" x2="${pw * 2}" y2="850" stroke="#9A93A8" stroke-dasharray="8 8" opacity=".6"/>`);
  const head = (x: number, s: string) => tx(x, 110, s, { s: 26, f: 'h', c: th.head }) + rect(x, 128, 40, 4, A);
  let out = rect(0, 0, 1100, 850, th.bg);
  if (side === 0) {
    // flap
    out += head(40, 'About us');
    out += para(40, 186, S.message, { s: 15, c: th.mut, max: 287, lh: 1.6, lines: 14 }).svg;
    if (S.phone || S.web) {
      out += `<rect x="40" y="640" width="287" height="150" rx="18" fill="${bold ? mix(P, W, 0.12) : mix(P, W, 0.92)}"/>`
        + tx(64, 690, 'Talk to us today', { s: 11, c: th.head, ls: 1.5, up: true, w: 600 })
        + tx(64, 732, S.phone || S.web, { s: 26, f: 'h', c: th.fg, max: 240 })
        + tx(64, 760, S.phone ? S.web : '', { s: 12, c: th.mut, max: 240 });
    }
    // back panel
    const cx = pw * 1.5;
    out += logo(cx, 300, 72, th.mark, 'c', 240) + tx(cx, 430, S.company, { s: 24, f: 'h', c: th.fg, a: 'middle', max: 300 });
    out += tx(cx, 456, S.tagline, { s: 12, c: th.head, a: 'middle', max: 300 });
    out += contacts().map((v, i) => tx(cx, 510 + i * 26, v, { s: 13, c: th.mut, a: 'middle', max: 300 })).join('');
    out += qr(cx - 50, 640, 100, 'Scan to visit us', th.fg);
    // cover
    const x0 = pw * 2, cc = pw * 2.5;
    out += rect(x0, 0, pw, 850, th.cover);
    if (bold) out += circle(1100, 850, 220, A) + circle(1100, 850, 140, P);
    else if (min) out += frame(x0 + 24, 24, pw - 48, 802, A, 2);
    else if (t === 'framed') out += frame(x0 + 20, 20, pw - 40, 810, P, 3) + frame(x0 + 30, 30, pw - 60, 790, A, 1.5);
    else if (t === 'split') out += `<path d="M${x0} 850L${x0 + pw} 640V850Z" fill="${P}"/>` + `<path d="M${x0} 850L${x0 + pw} 700V850Z" fill="${mix(P, INK, 0.25)}"/>`;
    else if (t === 'wave') out += wave(`M${x0} 700C${x0 + 120} 640 ${x0 + 240} 780 ${x0 + pw} 690V850H${x0}Z`, A) + wave(`M${x0} 740C${x0 + 120} 690 ${x0 + 240} 820 ${x0 + pw} 730V850H${x0}Z`, mix(P, INK, 0.25));
    else out += rect(x0, 790, pw, 60, A);
    out += tx(cc, 92, S.company, { s: 12, c: th.coverFg, a: 'middle', ls: 1.5, up: true, w: 600, max: 290, op: 0.85 });
    out += logo(cc, 140, 72, th.mark, 'c', 240);
    const hl = para(cc, 320, S.headline, { s: 38, f: 'h', c: th.coverFg, a: 'middle', max: 290, lh: 1.08, lines: 5 });
    out += hl.svg + tx(cc, hl.last + 44, S.tagline, { s: 14, c: min || t === 'framed' ? P : t === 'split' ? on(A) : A, a: 'middle', max: 290 });
  } else {
    out += head(40, 'What we offer');
    let y = 204;
    points().forEach((pt, i) => {
      out += circle(62, y - 6, 22, A) + tx(62, y - 1, String(i + 1).padStart(2, '0'), { s: 13, f: 'h', c: on(A), a: 'middle' });
      const r = para(100, y, pt, { s: 18, f: 'h', c: th.fg, max: 227, lh: 1.2, lines: 3 });
      out += r.svg; y += Math.max(r.h, 30) + 64;
    });
    out += rect(pw, 0, pw, 850, th.hi) + (t === 'framed' ? frame(pw + 20, 20, pw - 40, 810, A, 1.5) : '') + tx(pw + 40, 250, '“', { s: 140, f: 'h', c: bold ? P : A });
    const q = para(pw + 40, 310, S.tagline || S.headline, { s: 30, f: 'h', c: th.hiFg, max: 287, lh: 1.15, lines: 7 });
    out += q.svg + tx(pw + 40, q.last + 50, S.company ? `— ${S.company}` : '', { s: 13, c: th.hiFg, op: 0.7, max: 287 });
    const x = pw * 2 + 40;
    out += head(x, "Let's talk");
    let yy = 190;
    labelled().forEach(([l, v]) => {
      out += tx(x, yy, l, { s: 10, c: th.head, ls: 1.5, up: true, w: 600 });
      const r = para(x, yy + 24, v, { s: 15, c: th.fg, max: 287, lines: 2 });
      out += r.svg; yy += r.h + 48;
    });
    out += `<rect x="${x}" y="700" width="220" height="54" rx="27" fill="${A}"/>` + tx(x + 110, 733, 'Get in touch', { s: 15, f: 'h', c: on(A), a: 'middle' });
  }
  return out + folds;
}

/* ---------- flyer 850 × 1100 ---------- */
function flyer() {
  const { p: P, a: A, template: t } = S;
  const bold = t === 'bold', min = t === 'minimal';
  const topFg = min || t === 'framed' ? INK : on(P);
  const bodyBg = bold ? P : W;
  const bodyFg = bold ? on(P) : INK;
  const bodyMut = bold ? mix(on(P), P, 0.25) : MUTED;
  const plain = min || t === 'framed';
  let out = rect(0, 0, 850, 1100, bodyBg);
  if (t === 'split') out += `<path d="M0 0H850V470L0 620Z" fill="${P}"/>` + `<path d="M0 620L850 470V490L0 640Z" fill="${A}"/>`;
  else if (t === 'wave') out += wave('M0 0H850V560C640 640 300 500 0 600Z', A) + wave('M0 0H850V540C640 620 300 480 0 580Z', P);
  else if (t === 'framed') out += frame(28, 28, 794, 1044, P, 3) + frame(40, 40, 770, 1020, A, 1.5) + rect(70, 196, 80, 6, A);
  else if (!min) out += rect(0, 0, 850, 600, P) + circle(850, 0, 260, A, 0.95) + circle(850, 0, 170, P);
  else out += rect(70, 196, 80, 6, A);
  const x = 70 + lw(60, 220) + 16;
  out += logo(70, 66, 60, plain ? P : A, 'l', 220) + tx(x, 104, S.company, { s: 20, f: 'h', c: topFg, max: 560 - x });
  const hl = para(70, 300, S.headline, { s: bold ? 72 : 64, f: 'h', c: topFg, max: 640, lh: 1.02, lines: 3 });
  out += hl.svg + tx(70, hl.last + 56, S.tagline, { s: 20, c: plain ? P : A, max: 710 });
  const m = para(70, 690, S.message, { s: 17, c: bodyMut, max: S.qr ? 520 : 710, lh: 1.55, lines: S.qr ? 5 : 4 });
  out += m.svg;
  let y = m.last + 70;
  points().slice(0, 3).forEach((pt) => {
    out += circle(84, y - 6, 14, A) + `<path d="M77 ${y - 6}l5 5 9-10" fill="none" stroke="${on(A)}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`;
    out += tx(112, y, pt, { s: 19, f: 'h', c: bodyFg, max: S.qr ? 480 : 660 });
    y += 46;
  });
  out += qr(640, 660, 140, 'Scan me', bodyFg);
  if (plain) {
    out += rect(70, 980, 710, 2, INK) + tx(70, 1048, S.phone || S.web, { s: 30, f: 'h', c: INK, max: 400 })
      + tx(780, 1032, S.web, { s: 14, c: P, a: 'end', max: 300 }) + tx(780, 1056, S.email, { s: 14, c: MUTED, a: 'end', max: 300 });
  } else {
    const band = bold ? A : t === 'split' ? P : INK;
    out += rect(0, 980, 850, 120, band) + tx(70, 1050, S.phone || S.web, { s: 30, f: 'h', c: on(band), max: 400 })
      + tx(780, 1035, S.web, { s: 14, c: bold || t === 'split' ? on(band) : A, a: 'end', max: 300 }) + tx(780, 1058, S.email, { s: 14, c: on(band), op: 0.8, a: 'end', max: 300 });
  }
  return out;
}

/* ---------- #10 envelope 950 × 412 ---------- */
function envelope() {
  const { p: P, a: A, template: t } = S;
  const x0 = t === 'bold' ? 70 : t === 'framed' ? 50 : 40;
  const x = x0 + lw(48, 160) + 14;
  const dark = t === 'split';
  const mx = dark ? 400 - x : 360;
  let out = rect(0, 0, 950, 412, W);
  if (t === 'bold') out += rect(0, 0, 30, 412, P) + rect(30, 0, 8, 412, A);
  else if (t === 'classic') out += rect(0, 396, 950, 16, P) + rect(0, 396, 180, 16, A);
  else if (dark) out += rect(0, 0, 420, 130, P) + rect(0, 130, 420, 6, A);
  else if (t === 'wave') out += wave('M0 352C260 312 640 412 950 340V412H0Z', A) + wave('M0 372C260 336 640 424 950 362V412H0Z', P);
  else if (t === 'framed') out += frame(14, 14, 922, 384, P, 2) + frame(20, 20, 910, 372, A, 1);
  out += logo(x0, 36, 48, dark ? A : P, 'l', 160) + tx(x, 58, S.company, { s: 16, f: 'h', c: dark ? on(P) : INK, max: mx })
    + tx(x, 76, S.address, { s: 10, c: dark ? on(P) : MUTED, op: dark ? 0.85 : undefined, max: mx }) + tx(x, 92, S.web, { s: 10, c: dark ? A : t === 'minimal' ? MUTED : P, max: mx });
  if (t === 'minimal') out += rect(x, 104, 40, 3, A);
  out += guide(`<rect x="836" y="30" width="80" height="92" fill="none" stroke="#B9B3C4" stroke-dasharray="5 5"/>`
    + tx(470, 236, 'Recipient name', { s: 14, c: '#A8A2B4' }) + tx(470, 258, '123 Main Street', { s: 14, c: '#A8A2B4' }) + tx(470, 280, 'City, State ZIP', { s: 14, c: '#A8A2B4' }));
  return out + qr(x0, t === 'wave' ? 250 : 290, 72);
}

export function render(d: Design, side = d.side, template = d.template) {
  S = { ...d, template };
  const p = products.find((x) => x.id === d.product)!;
  const body = d.product === 'card' ? card(side) : d.product === 'letterhead' ? letterhead() : d.product === 'brochure' ? brochure(side) : d.product === 'flyer' ? flyer() : envelope();
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ${p.w} ${p.h}" width="${p.w}" height="${p.h}">${body}</svg>`;
}

// shrink any text that is wider than its data-max. Needs the svg to be in the document.
export function fit(root: ParentNode) {
  root.querySelectorAll<SVGTextElement>('text[data-max]').forEach((t) => {
    const max = Number(t.dataset.max);
    const l = t.getComputedTextLength();
    if (l > max) t.setAttribute('font-size', String((Number(t.getAttribute('font-size')) * max) / l));
  });
}
