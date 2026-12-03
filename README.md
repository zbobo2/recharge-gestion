# Recharge Gestion

Offline phone app (PWA) for selling physical recharge cards (IAM, Inwi, Orange): sales with a per-client %,
credit and debt payments, stock, end-of-day close, reports. Data stays on the phone (IndexedDB).

- `app/` — the app (no build step): `calc.js` (business math, pure), `db.js` (storage), `app.js` (screens), `sw.js` (offline).
- `tests/calc.test.js` — `node tests/calc.test.js`
- `tools/serve.js` — local test server: `node tools/serve.js` → http://localhost:8787

## Put it on the phone
It must be served over HTTPS to be installable. Free options: GitHub Pages or Netlify (drag the `app/` folder).
On the phone: open the link in Chrome → menu ⋮ → "Ajouter à l'écran d'accueil" / "Installer l'application".

## Updating
Change files, bump `CACHE` in `app/sw.js` and `VERSION` in `app/app.js`, upload again. Phones pick it up on next open
(when online). Data is not touched by updates.

## Backups
Clôture downloads a JSON backup every day. Réglages → Restaurer to load one (replaces all data). Tell the friend
to send the file to himself on WhatsApp/Drive: a lost phone without a backup = lost data.

## Google backup (Sheet + Drive)
`google/Code.gs` + `google/SETUP.md`: an Apps Script web app in the seller's own Google account. The app sends
everything ~45 s after each change when online (and at Clôture); the script keeps one JSON per day in Drive and
rewrites readable tabs (Ventes, Paiements, Clients, Stock, Journées, Cartes par jour). New phone: Réglages →
"Récupérer depuis Google". The secret key lives in Script Properties and in the phone, never in this repo.

## Percent rules
Default per operator (Réglages) < client % (client card) < change during the sale. The % used is saved in each sale.
Client pays face × (1 − %). Profit = paid − face × (1 − buy %) where buy % = supplier rate (Réglages).
