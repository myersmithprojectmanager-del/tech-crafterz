// What can be paid for online, with prices the server trusts (never the browser's).
import packages from './packages.json';
import { products, papers, rush } from './studio';

export const slug = (s: string) => s.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export type Pkg = { id: string; name: string; price: number; desc: string; features: string[]; rush: string; category: string; categoryLabel: string };
export const allPackages: Pkg[] = (packages as any[]).flatMap((c) =>
  c.items.map((p: any) => ({ ...p, id: slug(p.name), category: c.key, categoryLabel: c.label })),
);
export const findPackage = (id: string) => allPackages.find((p) => p.id === id);
export const packageId = (name: string) => slug(name);

/** Rush delivery add-on price for a package, read from its rush note (e.g. "$25 for 24 hours Rush Delivery"). */
export const rushPrice = (p: Pkg) => Number(p.rush.match(/\$(\d+(?:\.\d+)?)/)?.[1] || 0);

export function printQuote(productId: string, qty: number, paperId: string, isRush: boolean) {
  const p = products.find((x) => x.id === productId);
  if (!p) return null;
  const i = p.quantities.indexOf(qty);
  if (i < 0) return null;
  const paper = papers.find((x) => x.id === paperId) || papers[0];
  const total = Math.round(p.prices[i] * paper.mult) + (isRush ? rush.price : 0);
  return { product: p, qty, paper, rush: isRush, total };
}
