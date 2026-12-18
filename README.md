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

## Server features (Vercel functions)

Pages are static. These routes run as Vercel functions through `@astrojs/vercel`:

- `/api/form`: quote/contact, QR code leads. Emails the team and the customer, saves to Blob.
- `/api/checkout`: starts an Authorize.net Accept Hosted payment for a package or a print order. Prices come from `src/data/packages.json` and `src/data/studio.ts`, never from the browser.
- `/api/authnet-webhook`: Authorize.net calls this after a payment. Emails the team and a receipt to the customer.
- `/admin`: password-protected list of leads, orders and payments, with CSV export.

### Environment variables (Vercel > Settings > Environment Variables)

| Variable | Required | What it is |
| --- | --- | --- |
| `SMTP_PASS` | yes | Password for info@techcrafterz.com (Titan). Never commit it |
| `SMTP_HOST` / `SMTP_PORT` / `SMTP_USER` | no | Default to Titan: `smtp.titan.email`, `465` (SSL), `info@techcrafterz.com` |
| `MAIL_FROM` | no | Sender. Defaults to `Tech Crafterz <info@techcrafterz.com>` |
| `MAIL_TO` | no | Where leads, orders and payments go (comma separated). Defaults to info@techcrafterz.com |
| `IMAP_HOST` | no | Defaults to `imap.titan.email` (port 993) to keep a copy of every sent email in Sent. Set `off` to disable |
| `IMAP_PORT` / `IMAP_SENT_FOLDER` | no | Default `993` and `Sent` |
| `AUTHNET_API_LOGIN_ID` / `AUTHNET_TRANSACTION_KEY` | yes | From Authorize.net > Account > API Credentials & Keys |
| `AUTHNET_SIGNATURE_KEY` | yes | Same page, for verifying webhooks |
| `AUTHNET_ENV` | no | `sandbox` (default) or `production` |
| `BLOB_READ_WRITE_TOKEN` | Vercel only | Added when you connect a Blob store under Vercel > Storage |
| `DATA_DIR` | self-hosted | Folder for saved leads/orders when not using Blob. Default `./data` |
| `ADMIN_PASSWORD` | yes | Password for `/admin` (any username) |
| `PUBLIC_TURNSTILE_SITE_KEY` / `TURNSTILE_SECRET_KEY` | recommended | Cloudflare Turnstile spam check. Forms work without it |
| `PUBLIC_GA_ID` | no | Google Analytics 4 ID (`G-...`). Loads only after cookie consent |
| `PUBLIC_GSC_VERIFICATION` | no | Google Search Console HTML-tag verification code |
| `SITE_URL` | no | Force the return URL after payment. Defaults to the address the visitor is on |

`PUBLIC_*` variables are read at build time, so redeploy after changing them. Vercel Web Analytics is turned on in the Vercel dashboard (Analytics tab).

Authorize.net webhook: Account > Webhooks > Add endpoint `https://<site>/api/authnet-webhook`, event `net.authorize.payment.authcapture.created`. While testing on Vercel that's `https://techcrafterz.vercel.app/api/authnet-webhook` (the tech-crafterz-revamp project, which holds the env vars); switch it to the real domain at launch.

Live chat: the chat button is a placeholder. Set `chatUrl` in `src/data/site.ts`, or have the chat vendor's script listen for the `tc:open-chat` window event (call `preventDefault()` to take over).

## Self-hosting (moving off Vercel)

The same code runs on any server with **Node.js 22+**. Plain static or PHP-only shared hosting is not enough, because email, payments, the webhook and /admin need a running Node process. A VPS (DigitalOcean, Linode, Hetzner, AWS Lightsail) or a cPanel host with "Setup Node.js App" works.

```sh
npm ci
npm run build                 # without VERCEL set, this builds a standalone Node server
HOST=127.0.0.1 PORT=4321 node dist/server/entry.mjs
```

- Keep it running with pm2 or systemd, and put nginx or Apache in front for HTTPS (proxy all traffic to the port).
- Set the same environment variables as above (in the systemd unit, pm2 ecosystem file or a `.env` file next to the app).
- Leads and orders are saved as JSON files in `DATA_DIR` (default `./data`). Back that folder up.
- Old `.php` URLs still 301 to the new pages; that's handled by the Node server.
- Vercel Analytics turns itself off off-Vercel. Use `PUBLIC_GA_ID` for Google Analytics instead.
- Update the Authorize.net webhook URL to the new domain.

## Still needed

- Social profile URLs: set `social` in `src/data/site.ts`.
- Project names for portfolio items, if you want them shown.
- Real print prices in `src/data/studio.ts` (current ones are placeholders).
