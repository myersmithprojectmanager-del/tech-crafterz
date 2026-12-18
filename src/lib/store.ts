// Every lead, order and payment is saved as a private JSON file in Vercel Blob,
// so nothing is lost if an email fails. View them at /admin.
import { put, list, get } from '@vercel/blob';
import { env } from './env';

export type Kind = 'leads' | 'orders' | 'payments';
export const storeReady = () => Boolean(env('BLOB_READ_WRITE_TOKEN'));

export async function save(kind: Kind, id: string, data: Record<string, unknown>) {
  if (!storeReady()) return false;
  try {
    const at = new Date().toISOString();
    await put(`${kind}/${at.replace(/[:.]/g, '-')}_${id.replace(/[^\w-]/g, '')}.json`, JSON.stringify({ id, at, ...data }), {
      access: 'private', contentType: 'application/json', addRandomSuffix: true,
    });
    return true;
  } catch (e) {
    console.error('Saving to Blob failed', e);
    return false;
  }
}

export async function recent(kind: Kind, limit = 200) {
  const { blobs } = await list({ prefix: `${kind}/`, limit: 1000 });
  const newest = blobs.sort((a, b) => +new Date(b.uploadedAt) - +new Date(a.uploadedAt)).slice(0, limit);
  const rows = await Promise.all(newest.map(async (b) => {
    const r = await get(b.pathname, { access: 'private' }).catch(() => null);
    if (!r || r.statusCode !== 200) return null;
    try { return JSON.parse(await new Response(r.stream).text()) as Record<string, any>; } catch { return null; }
  }));
  return rows.filter(Boolean) as Record<string, any>[];
}
