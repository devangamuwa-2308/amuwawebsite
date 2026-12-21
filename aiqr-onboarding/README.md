# AI QR – cinematic business onboarding

A mobile-first, 8-scene onboarding experience for AI QR: choose your business, personalise it, watch the problem story, see the QR stand reveal, try the phone demo, compare before/after, and finish at a personalised call to action.

## Run locally
Open `index.html` in a browser. No build step. On this site it is served at `/aiqr-onboarding/`.

## Configure
- **Sign-up link:** set `SETUP_URL` at the top of the `<script>` in `index.html`. The button adds `?category=&name=`.
- **Industries:** edit the `IND` array (palette, owner look, problems → solving service, story lines, `draw()` illustration). Adding an entry adds an industry; nothing else needs changing.
- **Shop pictures:** `shops/day/<name>.webp` and `shops/night/<name>.webp`. An industry uses one by setting `shop:'<name>'` in `IND`. The signboard box and colours for each picture live in `SHOP` (box in % of the picture: x, y, width, height). The customer's business name is painted on that sign live. Day pictures show on the category cards, name preview and phone demo; night pictures show in the problem story.
- **Theme:** Sage & Oat. A sun/moon button in the header switches light and dark; dark is the default and is saved in `localStorage` (`aiqr-theme`). Dark mode uses the night storefronts everywhere.
