// Every lead, order and payment is saved as a JSON record so nothing is lost if an email fails.
// Two backends, picked automatically:
//  - Vercel Blob (private) when BLOB_READ_WRITE_TOKEN is set (Vercel hosting)
//  - Plain JSON files in DATA_DIR (default ./data) everywhere else, e.g. your own Node server
// View them at /admin.
import { mkdir, writeFile, readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { env } from './env';

export type Kind = 'leads' | 'orders' | 'payments';
// Vercel names the token BLOB_READ_WRITE_TOKEN by default, or <PREFIX>_READ_WRITE_TOKEN if a custom
// prefix was chosen when connecting the store, so accept any of those.
const blobToken = () =>
  env('BLOB_READ_WRITE_TOKEN') ||
  Object.entries(process.env).find(([k, v]) => k.endsWith('_READ_WRITE_TOKEN') && String(v).startsWith('vercel_blob_rw_'))?.[1] ||
  '';
const useBlob = () => Boolean(blobToken());
const dataDir = () => path.resolve(env('DATA_DIR', './data'));
// Vercel's filesystem is read-only, so without Blob there is nowhere to save there.
export const storeReady = () => useBlob() || !process.env.VERCEL;

const fileName = (id: string) => `${new Date().toISOString().replace(/[:.]/g, '-')}_${id.replace(/[^\w-]/g, '').slice(0, 60)}_${randomUUID().slice(0, 8)}.json`;

export async function save(kind: Kind, id: string, data: Record<string, unknown>) {
  if (!storeReady()) return false;
  const record = JSON.stringify({ id, at: new Date().toISOString(), ...data });
  try {
    if (useBlob()) {
      const { put } = await import('@vercel/blob');
      await put(`${kind}/${fileName(id)}`, record, { access: 'private', contentType: 'application/json', addRandomSuffix: false, token: blobToken() });
    } else {
      const dir = path.join(dataDir(), kind);
      await mkdir(dir, { recursive: true });
      await writeFile(path.join(dir, fileName(id)), record, { mode: 0o600 });
    }
    return true;
  } catch (e) {
    console.error('Saving record failed', e);
    return false;
  }
}

export async function recent(kind: Kind, limit = 200): Promise<Record<string, any>[]> {
  const parse = (t: string) => { try { return JSON.parse(t); } catch { return null; } };
  if (useBlob()) {
    const { list, get } = await import('@vercel/blob');
    const { blobs } = await list({ prefix: `${kind}/`, limit: 1000, token: blobToken() });
    const newest = blobs.sort((a, b) => +new Date(b.uploadedAt) - +new Date(a.uploadedAt)).slice(0, limit);
    const rows = await Promise.all(newest.map(async (b) => {
      const r = await get(b.pathname, { access: 'private', token: blobToken() }).catch(() => null);
      return r && r.statusCode === 200 ? parse(await new Response(r.stream).text()) : null;
    }));
    return rows.filter(Boolean);
  }
  const dir = path.join(dataDir(), kind);
  const files = (await readdir(dir).catch(() => [] as string[])).filter((f) => f.endsWith('.json')).sort().reverse().slice(0, limit);
  const rows = await Promise.all(files.map(async (f) => parse(await readFile(path.join(dir, f), 'utf8'))));
  return rows.filter(Boolean);
}
