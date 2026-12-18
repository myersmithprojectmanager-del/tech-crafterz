// Portfolio items. Real client work first, then concept projects for invented brands (marked "Concept").
// Real client sites are shown as screenshots only, without links or URLs.
import data from './portfolio.json';
import { portfolioCats } from './site';

export type Work = { id: string; cat: string; title: string; blurb: string; concept: boolean; src: string; poster?: string; full?: string; w: number; h: number };
export const work = data as Work[];
export const catLabel: Record<string, string> = Object.fromEntries(portfolioCats.map((c) => [c.key, c.label]));
export const byCat = (cat: string) => work.filter((w) => w.cat === cat);
// Mobile items open a tall case study (w.full) in the lightbox; the grid shows the cover (w.src).
export const findWork = (id: string) => work.find((w) => w.id === id)!;
