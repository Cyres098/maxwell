# Stitch Mien — Fashion Accessories Store (Madina, Accra)

A premium, editorial e-commerce site for **Stitch Mien** — a one-stop shop for bags, fabric, appliqué and all manner of fashion accessories in Madina, Accra, Ghana. Plain **HTML / CSS / vanilla JS** — no build step. Every functional requirement works offline via safe fallbacks; drop in real keys to go live.

> Business details (name, phone, address, hours, Instagram/Facebook/TikTok, WhatsApp, Ghana Cedi pricing) are all set in [`js/config.js`](js/config.js). Two things still need your input there: a real **email address** (currently a `hello@stitchmien.com` placeholder) and exact **opening hours** (open time is assumed 9am — closing 6pm is from your listing). Orders already route to your WhatsApp (+233 20 170 3789).

## Run it

No build needed. Any static server works:

```bash
# from the maison-cuir/ folder
npx serve .
# or
python -m http.server 8000
```

Then open the printed URL. (Opening `index.html` via `file://` mostly works, but a local server is recommended so the Three.js CDN and `fetch` calls behave normally.)

## What's included

| Requirement | Where | Status offline |
|---|---|---|
| 360° product viewer | `js/viewer.js` (Three.js, procedural bag) | Fully interactive — drag + auto-rotate |
| Product slideshow + grid | `js/slideshow.js` | Autoplay + drag + arrows; reused on every page |
| Category pages | `materials.html`, `laces.html`, `accessories.html` | Hero + slideshow + browsable grid, wired to the cart |
| Ordering + cart | `js/cart.js` | Qty + per-item option axes (any of material/colour/lace/size/length/weight…), unit pricing, checkout |
| Owner notification | `js/cart.js → routeOrder()` | Formspree / EmailJS / WhatsApp / local log |
| Gift cards | `js/giftcards.js`, `gift-cards.html` | Issue code, track balance, redeem at checkout |
| Contact + map | `js/main.js` | Styled map + Get Directions (live embed with key) |
| Live chat | `js/chat.js` | Fallback bot + WhatsApp (Tawk/Crisp with IDs) |

## Going live — edit `js/config.js` only

Everything is wired through one file:

- **Brand** — name, phone, email, WhatsApp, address, hours, socials.
- **Orders** — set `formspreeId` (create a form at formspree.io) *or* fill `emailjs`. `notifyViaWhatsApp` also opens a pre-filled WhatsApp message to the owner.
- **Payments** — add `stripePublishableKey` or `paystackPublicKey`. A small backend endpoint is needed to complete real charges (create PaymentIntent / verify). Without a key, checkout runs in demo mode.
- **Maps** — add a Google Maps JavaScript API key + coords for a live embed. Without a key, a styled placeholder with a working **Get Directions** link is shown.
- **Chat** — set `provider` to `tawk` or `crisp` with their IDs, or leave as `fallback`.

## Gift card ledger

Balances are tracked in `localStorage` (`cuir_giftcards`) so the full buy → code → redeem loop works with no server. For production, replace the store functions in `js/giftcards.js` with calls to a real DB/webhook.

## Replacing placeholder art

Placeholder imagery lives in `assets/` as self-contained SVGs (regenerate with `scratchpad/gen-assets.js`). Swap them for real photography:
- `assets/hero/hero.svg` → hero backdrop
- `assets/products/bag-*.svg` → product photos (paths set in `js/products.js`)
- `assets/products/cat-*.svg` → materials / laces / accessories
- `assets/products/atelier.svg` → about image

For the 360° viewer, swap the procedural `buildBag()` in `js/viewer.js` for a `GLTFLoader` pointed at a scanned model, or a high-res frame sequence.

Category art lives in `assets/materials/`, `assets/laces/`, `assets/accessories/` (item images) and `assets/hero/{materials,laces,accessories}.svg` (banners). Paths are set per item in `js/products.js`.

## Catalog & pages

All sellable items — bags, materials, laces, accessories — share one shape in **[js/products.js](js/products.js)**:

```js
{ id, category, name, tag, desc, price, unit, img, options: { Axis: [choices] } }
```

`options` is a flexible set of configurable axes (e.g. bags use *Material/Colour/Lace*, laces use *Length/Colour*, materials use *Colour/Weight*). One cart, one card renderer, and one slideshow read this model, so adding an item or a whole category is just data — no new UI code.

- **Add products:** append to the relevant array in `js/products.js`.
- **Reusable UI** (`js/slideshow.js`): any `<section data-shop="<category>">` renders a carousel; any `<div class="grid" data-grid="<category>">` renders a browse grid. Both use the same card + `Add to Order` → existing cart.
- **The three category pages** were generated from one shared shell (`scratchpad/gen-pages.js`) so nav, contact/map, footer, cart drawer and chat are identical to the homepage. Edit that script and re-run to regenerate, or edit the HTML directly.

## Product photos

The catalog now shows **real photos** downloaded into `assets/`: handbags and lace fabric from [Pexels](https://www.pexels.com) (Pexels License, no attribution required); materials & accessories from the [Openverse](https://openverse.org) commons. All are credited in **`assets/PHOTO-CREDITS.md`**. They're served as `.jpg`; the generated `.svg` for each item is kept as an automatic `onerror` fallback, so a missing/blocked photo never leaves an empty card.

> **Category meanings:** **Materials** = **cloth for traditional dresses** (kente, Ankara wax print, bazin/damask, batik, African print, Guinea brocade), sold by the yard. **Laces** = **lace fabric** (guipure, French Chantilly, sequined, tulle, Swiss voile, embroidered), sold by the yard — for kaba & slit, occasion wear and appliqué. **Accessories** = small leather goods. All sold by the yard where applicable.

The homepage **360° hero** is a Three.js model — currently a quilted flap bag with a gold chain and environment reflections (`js/viewer.js`). It auto-spins and is drag-to-rotate; it pauses when scrolled off-screen or when the browser tab is hidden (so it won't animate in a background/hidden tab — that's intended). Swap `buildBag()` for a `GLTFLoader` model when you have a real 3D scan of a specific bag.

These are placeholders — **swap them for Stitch Mien's own product shots** by replacing the files in `assets/products`, `assets/materials`, `assets/laces`, `assets/accessories` (keep the same filenames) or by editing `img` paths in `js/products.js`. Re-run `scratchpad/gen-photos.js` to re-fetch. If you replace them with your own owned photos, you can delete `PHOTO-CREDITS.md`.

## Customer care & retention

Purchasers who opt in at checkout are saved to a local ledger, and a private owner dashboard helps you keep in touch.

- **Capture** — the checkout form has an opt-in checkbox and an optional birthday. On a completed order, `js/customers.js` upserts the customer (deduped by phone/email) with order history, total spent, last item, and consent.
- **Dashboard** — **[admin.html](admin.html)** (also linked as “Owner” in the homepage footer; `noindex`). It shows:
  - **Reach out this month** — customers due for a check-in (not contacted in `crm.checkinAfterDays`, default 30) and anyone with a birthday coming up.
  - **Upcoming occasions** — Ghana festivities within `crm.occasionLookaheadDays` (default 14).
  - **All customers** — searchable table with edit / delete / **CSV export** and manual add.
- **Sending** — each row has one-tap **WhatsApp** and **Email** buttons that open a pre-written, personalised message (from `crm.templates` in `js/config.js`) and mark the customer as contacted. **Nothing sends automatically — you approve every message.**

**Editing what goes out:** templates, the check-in cadence, the lookahead window, and the festivity calendar all live in the `crm` block of `js/config.js`. Placeholders: `{name} {shop} {occasion} {lastItem} {phone}`.

### Making it fully automatic (optional, needs a backend)
A static site can't send messages when no one is on the page. To go fully hands-off:
1. Move the customer ledger to a database (replace `load()/saveAll()` in `js/customers.js` with API calls).
2. Run a scheduled job (e.g. a daily cron / serverless function) that reuses `buildMessage()` + the `crm` config to find who's due and send via a real service — **WhatsApp Business API** (Meta/Twilio) for WhatsApp, or an email service like **Resend/SendGrid** for email.
3. Secure `admin.html` behind real auth (it's currently client-side only — anyone with the URL can view the ledger on that device).

> Privacy: customer data currently lives only in the owner's browser (`localStorage`). Only opted-in customers appear in the check-in/occasion lists. Add a privacy note to your checkout before collecting data at scale.

## Design system

Filmic, desaturated leather palette (charcoal / greige / bone) with earthy rust & tan accents. Type: **Archivo** (oversized display), **Inter** (body), **Sacramento** (founder signature). Tokens live at the top of `css/styles.css`. Respects `prefers-reduced-motion`; alt text and focus states throughout.
