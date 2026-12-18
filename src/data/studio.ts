// Design studio settings: products, print prices, colour palettes and fonts.
// PRICES ARE PLACEHOLDERS. Change `prices` (USD, for the whole run) and the paper multipliers to real numbers.

export type ProductId = 'card' | 'letterhead' | 'brochure' | 'flyer' | 'envelope';

export type Product = {
  id: ProductId;
  name: string;
  blurb: string;
  w: number; // design units (100 per inch)
  h: number;
  inches: [number, number];
  size: string;
  sides: [string, string] | [string];
  quantities: number[];
  prices: number[]; // total price for each quantity, standard paper
};

export const products: Product[] = [
  { id: 'card', name: 'Business card', blurb: 'Front and back, 3.5 × 2 in', w: 350, h: 200, inches: [3.5, 2], size: '3.5 × 2 in', sides: ['Front', 'Back'], quantities: [100, 250, 500, 1000, 2500], prices: [19, 29, 39, 59, 119] },
  { id: 'letterhead', name: 'Letterhead', blurb: 'US letter, 8.5 × 11 in', w: 850, h: 1100, inches: [8.5, 11], size: '8.5 × 11 in', sides: ['Page'], quantities: [100, 250, 500, 1000], prices: [39, 69, 99, 159] },
  { id: 'brochure', name: 'Brochure', blurb: 'Tri-fold, 11 × 8.5 in', w: 1100, h: 850, inches: [11, 8.5], size: '11 × 8.5 in tri-fold', sides: ['Outside', 'Inside'], quantities: [50, 100, 250, 500, 1000], prices: [59, 89, 149, 229, 349] },
  { id: 'flyer', name: 'Flyer', blurb: 'US letter, 8.5 × 11 in', w: 850, h: 1100, inches: [8.5, 11], size: '8.5 × 11 in', sides: ['Front'], quantities: [50, 100, 250, 500, 1000], prices: [29, 45, 79, 119, 189] },
  { id: 'envelope', name: 'Envelope', blurb: '#10 business, 9.5 × 4.1 in', w: 950, h: 412, inches: [9.5, 4.125], size: '#10, 9.5 × 4.125 in', sides: ['Front'], quantities: [100, 250, 500, 1000], prices: [49, 89, 139, 219] },
];

export const papers = [
  { id: 'standard', name: 'Standard', note: 'Smooth, everyday stock', mult: 1 },
  { id: 'premium', name: 'Premium matte', note: 'Thicker with a soft matte feel', mult: 1.3 },
  { id: 'luxe', name: 'Luxe', note: 'Extra thick, velvet soft-touch', mult: 1.75 },
];

export const rush = { price: 15, label: 'Rush printing, ships in 2 days' };

export const templates = [
  { id: 'classic', name: 'Classic' },
  { id: 'bold', name: 'Bold' },
  { id: 'minimal', name: 'Minimal' },
  { id: 'split', name: 'Split' },
  { id: 'wave', name: 'Wave' },
  { id: 'framed', name: 'Framed' },
];

export const palettes = [
  { id: 'plum', name: 'Plum', p: '#4B1FC2', a: '#FFB48A' },
  { id: 'ocean', name: 'Ocean', p: '#0B4F8A', a: '#3FD0C9' },
  { id: 'forest', name: 'Forest', p: '#1E5B3F', a: '#E3C567' },
  { id: 'sunset', name: 'Sunset', p: '#C2410C', a: '#FCD34D' },
  { id: 'rose', name: 'Rose', p: '#9D174D', a: '#F9A8D4' },
  { id: 'mono', name: 'Mono', p: '#18181B', a: '#A1A1AA' },
];

export const fonts = [
  { id: 'modern', name: 'Modern', h: 'Bricolage Grotesque', b: 'Geist', hw: 800 },
  { id: 'elegant', name: 'Elegant', h: 'Playfair Display', b: 'Geist', hw: 700 },
  { id: 'clean', name: 'Clean', h: 'Geist', b: 'Geist', hw: 600 },
  { id: 'tech', name: 'Tech', h: 'Space Grotesk', b: 'Space Grotesk', hw: 700 },
];
