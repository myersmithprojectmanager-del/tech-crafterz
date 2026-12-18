import { env } from './env';

/** Cloudflare Turnstile check. Skipped (passes) until TURNSTILE_SECRET_KEY is set. */
export async function human(token: string | undefined, ip?: string) {
  const secret = env('TURNSTILE_SECRET_KEY');
  if (!secret) return true;
  if (!token) return false;
  const body = new URLSearchParams({ secret, response: token });
  if (ip) body.set('remoteip', ip);
  try {
    const r = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body });
    return Boolean((await r.json())?.success);
  } catch {
    return false;
  }
}
