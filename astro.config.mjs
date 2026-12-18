// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import vercel from '@astrojs/vercel';
import node from '@astrojs/node';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://www.techcrafterz.com',
  trailingSlash: 'never',
  build: { format: 'file' },
  // Old .php URLs from the previous site.
  redirects: {
    '/index.php': { status: 301, destination: '/' },
    '/home.php': { status: 301, destination: '/' },
    '/services.php': { status: 301, destination: '/services' },
    '/website.php': { status: 301, destination: '/services/website-design' },
    '/application.php': { status: 301, destination: '/services/app-development' },
    '/logo.php': { status: 301, destination: '/services/logo-design' },
    '/animation.php': { status: 301, destination: '/services/animation' },
    '/e-commerce.php': { status: 301, destination: '/services/e-commerce' },
    '/digital-marketing.php': { status: 301, destination: '/services/digital-marketing' },
    '/smm.php': { status: 301, destination: '/services/social-media-marketing' },
    '/hosting.php': { status: 301, destination: '/services/hosting' },
    '/packages.php': { status: 301, destination: '/packages' },
    '/portfolio.php': { status: 301, destination: '/portfolio' },
    '/reviews.php': { status: 301, destination: '/reviews' },
    '/contact.php': { status: 301, destination: '/contact' },
    '/terms-conditions.php': { status: 301, destination: '/terms-and-conditions' },
    '/privacy-policy.php': { status: 301, destination: '/privacy-policy' },
  },
  // Pages stay static; only /api/* and /admin run on the server.
  // On Vercel (VERCEL=1 at build) they become Vercel functions. Anywhere else the build is a
  // portable Node server: run it with `node dist/server/entry.mjs` (see README "Self-hosting").
  adapter: process.env.VERCEL ? vercel() : node({ mode: 'standalone' }),
  integrations: [sitemap({ filter: (page) => !/\/(api|payment|admin|checkout)(\/|$)/.test(new URL(page).pathname) })],
  vite: { plugins: [tailwindcss()] },
});
