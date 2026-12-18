// Server-only settings, read at request time from Vercel environment variables.
// Never put real values in the repo. See README.md for the full list.
export const env = (k: string, fallback = '') => (process.env[k] ?? import.meta.env[k] ?? fallback).toString().trim();

