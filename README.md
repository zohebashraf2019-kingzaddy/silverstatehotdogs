# Silver State Hotdogs — Reno Mexican-Style Street Dogs

Static bilingual (English / Español) website for **Silver State Hotdogs**, the Reno, NV hot dog cart
([@silverstatehotdogs](https://www.instagram.com/silverstatehotdogs/)).
Built by [Nexora Digital](https://www.nexoradigital.live).

## Sections
- Hero with looping grill video, logo badge and a live "today" status (Reno time)
- EN/ES switch in the header (remembers the choice, auto-picks Spanish for Spanish browsers, `?lang=es` link works too)
- Find Us: weekly schedule (Fridays at 1409 E Peckham Ln), Maps link, pop-ups and catering
- Menu: Bacon-wrapped / Cheddar cheese / All beef $10, Smalls 2 for $10, Flamin' Hot crunch
- Build-your-dog interactive (live SVG dog, random button, share)
- Videos, photo gallery with lightbox, October giveaway recap
- Our Story, and an Events & Catering booking form

## Booking form
The form builds a full request and opens a confirmation window with send options.
Edit `CONFIG` at the top of `script.js`:
- `phone` → adds a phone link and "Send by text"
- `email` → adds "Send by email"
With both blank, requests are copied and sent through Instagram DM (`ig.me/m/silverstatehotdogs`).

## Updating
- **English text:** `index.html`
- **Spanish text:** `i18n.js` (same keys as the `data-i18n` attributes)
- **Schedule:** `index.html` → `#week`, and the Friday status logic in `script.js`
- **Photos/videos:** `assets/img`, `assets/video`

## Deploy
Plain HTML/CSS/JS, no build step. Import the repo in Vercel with the "Other" framework preset.
