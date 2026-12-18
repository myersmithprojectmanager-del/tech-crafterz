/** Read a form post (multipart, urlencoded or JSON) into a plain object of strings. */
export async function readBody(request: Request): Promise<Record<string, string>> {
  const type = request.headers.get('content-type') || '';
  const out: Record<string, string> = {};
  if (type.includes('application/json')) {
    const j = await request.json().catch(() => ({}));
    for (const [k, v] of Object.entries(j || {})) out[k] = Array.isArray(v) ? v.join(', ') : String(v ?? '');
    return out;
  }
  const fd = await request.formData();
  for (const k of new Set(fd.keys())) out[k] = fd.getAll(k).map(String).join(', ');
  return out;
}

export const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });

export const isEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s) && s.length < 200;
export const clip = (s: string | undefined, n = 2000) => (s || '').slice(0, n);

/** Only accept posts from our own pages. */
export function sameOrigin(request: Request) {
  const origin = request.headers.get('origin');
  if (!origin) return true;
  try { return new URL(origin).host === new URL(request.url).host; } catch { return false; }
}
