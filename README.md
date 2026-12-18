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
| `SMTP_HOST` | yes | Outgoing mail server, e.g. `smtp.office365.com`, `smtp.gmail.com` |
| `SMTP_PORT` | no | `465` (default, SSL) or `587` (STARTTLS) |
| `SMTP_USER` / `SMTP_PASS` | yes | Mailbox login. Use an app password if the provider has 2FA |
| `MAIL_FROM` | no | Sender, e.g. `Tech Crafterz <info@techcrafterz.com>`. Defaults to `SMTP_USER` |
| `MAIL_TO` | no | Where leads, orders and payments go (comma separated). Defaults to `SMTP_USER` |
| `IMAP_HOST` | no | Set to save a copy of every sent email in the mailbox's Sent folder |
| `IMAP_PORT` / `IMAP_SENT_FOLDER` | no | Default `993` and `Sent` (Gmail uses `[Gmail]/Sent Mail`) |
| `AUTHNET_API_LOGIN_ID` / `AUTHNET_TRANSACTION_KEY` | yes | From Authorize.net > Account > API Credentials & Keys |
| `AUTHNET_SIGNATURE_KEY` | yes | Same page, for verifying webhooks |
| `AUTHNET_ENV` | no | `sandbox` (default) or `production` |
| `BLOB_READ_WRITE_TOKEN` | auto | Added when you connect a Blob store under Vercel > Storage |
| `ADMIN_PASSWORD` | yes | Password for `/admin` (any username) |
| `PUBLIC_TURNSTILE_SITE_KEY` / `TURNSTILE_SECRET_KEY` | recommended | Cloudflare Turnstile spam check. Forms work without it |
| `PUBLIC_GA_ID` | no | Google Analytics 4 ID (`G-...`). Loads only after cookie consent |
| `PUBLIC_GSC_VERIFICATION` | no | Google Search Console HTML-tag verification code |
| `SITE_URL` | no | Force the return URL after payment. Defaults to the address the visitor is on |

`PUBLIC_*` variables are read at build time, so redeploy after changing them. Vercel Web Analytics is turned on in the Vercel dashboard (Analytics tab).

Authorize.net webhook: Account > Webhooks > Add endpoint `https://<site>/api/authnet-webhook`, event `net.authorize.payment.authcapture.created`.

Live chat: the chat button is a placeholder. Set `chatUrl` in `src/data/site.ts`, or have the chat vendor's script listen for the `tc:open-chat` window event (call `preventDefault()` to take over).

## Still needed

- Social profile URLs: set `social` in `src/data/site.ts`.
- Project names for portfolio items, if you want them shown.
- Real print prices in `src/data/studio.ts` (current ones are placeholders).
