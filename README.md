# Tech Crafterz website

Astro + Tailwind CSS site for techcrafterz.com, deployed on Vercel.

## Develop

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # static output in dist/
```

Add `?static` to any URL to show every animated element in its finished state (handy for screenshots and QA).

## Where things live

- `src/data/site.ts`: contact details, services copy, reviews, process steps and FAQs
- `src/data/packages.json`: every package and price, grouped by category
- `src/data/portfolio.json`: portfolio images and videos in `public/portfolio/`
- `src/data/legal.json`: terms and conditions and privacy policy text
- `src/pages/`: one file per page; `services/[slug].astro` builds every service page
- `src/styles/`: `base.css` (design system and homepage), `pages.css` (inner pages)
- `src/scripts/site.ts`: menus, animations, filters, tabs, lightbox and forms
- `vercel.json`: framework settings and 301 redirects from the old `.php` URLs

## Still needed

- Form endpoint: set `formEndpoint` in `src/data/site.ts` so quote requests are delivered.
- Social profile URLs: set `social` in `src/data/site.ts`.
- Project names for portfolio items, if you want them shown.
