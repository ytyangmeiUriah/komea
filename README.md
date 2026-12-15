# KOMEA — The Cream №01

Live: **https://ytyangmeiuriah.github.io/komea/**

A single-page brand site for two products — a face cream of aloe vera, coconut oil and rice extract, and a rose mist of rose water and rose petals — a fundraising project for a charity ARK class in a village in Cambodia. No store, no cart, no checkout.

## Run it

No build step, no dependencies.

```bash
open index.html
# or, to serve it over http
python3 -m http.server 5173   # → http://localhost:5173
```

## Files

| File | What it is |
| --- | --- |
| `index.html` | All copy and markup: hero, claims, intro, ingredients, quote band, stats, ritual, product card, FAQ, newsletter, footer. |
| `styles.css` | Design system: colour tokens, type scale, components, responsive rules (1080 / 900 / 640 px). |
| `script.js` | Mobile nav, FAQ accordion, scroll reveals, stat count-up, newsletter validation. No cart code. |
| `assets/` | Six AI-generated photographs (1024×928): cream hero, cream texture, ingredient bowls, studio shelf, rose mist, rose petals; `mist-print.jpg` and `hero-print.jpg` are 2048 px upscales for print. |

## What works

- **Product cards** — The Cream №01 (amber jar, gold lid) and The Rose Mist №02 (slim amber bottle, black spray head), the cream at 100 ml and the mist at 50 ml, both ¥49.99, presented with size, material, batch and price facts. No cart, no quantity picker and no checkout.
- **The reason** — deep-sage band stating that every jar sold helps fund a charity ARK class for a village in Cambodia, linked to the newsletter.
- **Ingredient roles** — table of every ingredient across the four creams with its purpose and function (section 03, `#roles`).
- **FAQ** — single-open accordion with real answers on sensitivity, scent, actives, shelf life, refills and where the money goes.
- **Newsletter** — client-side email check with inline validation messages.
- **Motion** — scroll reveals and stat count-ups, all disabled under `prefers-reduced-motion`.

## Demo boundaries

- No backend, payment provider, cart or checkout. The page cannot take an order.
- Brand, price, study numbers, batch story and the ARK class fundraising line are written for this demo; there is no donation flow.
- The photographs are AI-generated stand-ins, not photos of a real product.

## A3 poster

A set of print-ready vertical posters, built as HTML so the type stays vector in the PDF. Each carries the ARK class fundraising line and a QR to the live site.

| File | What it is |
| --- | --- |
| `poster.html` / `poster.css` | The Cream A3 artwork (297 × 420 mm, margins 0, one page). |
| `poster-mist.html` / `poster-mist.css` | The Rose Mist A3 artwork, same grid and type. |
| `poster-A3.pdf` | Single-page A3 PDF, 841.9 × 1191 pt, text as vector. |
| `poster-A3.png` | 3508 × 4963 px (300 dpi) raster of the same page. |
| `poster-mist-A3.pdf` | Single-page A3 PDF of the Rose Mist poster. |
| `poster-mist-A3.png` | 3508 × 4963 px (300 dpi) raster of the Rose Mist poster. |
| `poster-preview.png` | 1404 × 1986 px screen preview. |

Rebuild:

```bash
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new \
  --disable-gpu --no-pdf-header-footer --print-to-pdf=poster-A3.pdf poster.html
pdftoppm -r 300 -png -singlefile poster-A3.pdf poster-A3
```

The Rose Mist poster uses the same commands with `poster-mist.html` and `poster-mist-A3.pdf`.
The invitation uses `poster-invite.html` and `poster-invite-A3.pdf`.

### Invitation poster

`poster-invite.html` / `poster-invite.css` — an A3 invitation for the **Christmas Sale** at **ISB Commons, Wednesday 16 December 2026, 8:00 – 11:00**, with every sale helping fund the charity ARK class and both formulas at ¥49.99. Reuses the same grid, type and footer as the product posters.

| File | What it is |
| --- | --- |
| `poster-invite-A3.pdf` | Single-page A3 PDF. |
| `poster-invite-A3.png` | 3508 × 4963 px (300 dpi). |
| `poster-invite-preview.png` | 1404 × 1986 px screen preview. |

Photo: `assets/invite.jpg` (1024 × 928) with `assets/invite-print.jpg` (2048 × 1856) used in the poster.

The poster uses `assets/hero-print.jpg`, a 2048 px upscale of the hero photo for print resolution. No bleed is included; add 3 mm if the printer asks.

## QR code

The QR tools are dependency-free: Apple CoreImage draws the matrix, Apple Vision reads it back as a check.

```bash
./tools/make-qr.sh https://your-domain.example/ assets/qr-final.png   # 1998 px, 4-module quiet zone
swift tools/read-qr.swift assets/qr-final.png                          # prints the decoded payload
```

- Ink `#1E231C` on paper `#F6F3EA`, error correction H, 54 px per module — comfortable for print at 30–50 mm.
- A QR only works if it encodes a reachable address. `file:///…` will not open from a phone, and `localhost` points at the phone itself. Use a public URL, or a LAN IP on the same Wi-Fi.
- `assets/qr-final.png` is the print QR: it decodes to the live site and sits in the A3 poster footer.
- `assets/qr-lan.png` is a local test: it decodes to `http://10.203.6.90:8000/`, which works only while `python3 -m http.server 8000` is running in `komea/` and the phone is on the same network.
