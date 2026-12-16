# Social Innovation Network — website

Live at https://www.socialinnovation.global — a static rebuild of the original Wix site (socialinnovation.org.au), plus the new **Consulting** page.
No framework and no dependencies: plain HTML, one CSS file, one small JS file.

## Where things live

| What | Where |
| --- | --- |
| Page content (one file per page) | `src/pages/` |
| Header / navigation, footer | `src/partials/header.html`, `src/partials/footer.html` |
| Navigation menu items | `NAV` list at the top of `build.mjs` |
| Colours, fonts, layout | `public/css/site.css` (variables at the top) |
| Images and videos | `public/assets/` |
| Form settings | top of `public/js/site.js` |

## Pages

| URL | File |
| --- | --- |
| `/` | `src/pages/index.html` |
| `/purpose` (About Us) | `src/pages/purpose.html` |
| `/connect` | `src/pages/connect.html` |
| `/services` | `src/pages/services.html` |
| `/consulting` | `src/pages/consulting.html` |
| hidden (was `/our-approach`) | `src/pages/our-approach.html` |
| hidden (copy of the old Services page) | `src/pages/services-original.html` |
| `/events` | `src/pages/events.html` |
| `/summit-2019`, `/summit-2018` | `src/pages/summit-2019.html`, `summit-2018.html` |

Old Wix addresses (`/services-2`, `/general-7`, `/event`, `/about-3`, `/copy-of-sin-2019`) redirect to the new ones (see `vercel.json`).

## Editing

1. Edit the page in `src/pages/` (or ask an AI assistant to — each page is a short, readable HTML file).
2. Preview locally: `npm run dev`, then open http://localhost:4173
3. Commit and push to `main` — Vercel rebuilds and publishes automatically.

To add a page: copy an existing file in `src/pages/`, change the settings block at the top, and add it to `NAV` in `build.mjs` if it should appear in the menu.

To hide a page without deleting it, add `status: hidden` to its settings block. Remove that line to publish it again.

The Consulting page has a few spots waiting on details — search `src/pages/consulting.html` for `TODO (Meg)`.

## Forms

Forms post to [Web3Forms](https://web3forms.com). Create a free access key for the inbox that should receive enquiries and paste it into `FORM_ACCESS_KEY` at the top of `public/js/site.js`. Until then the forms show a "not connected yet" notice.

## Deploying

Hosted on Vercel. Build command `node build.mjs`, output directory `dist` (both set in `vercel.json`).
