# AI QR – cinematic business onboarding

A mobile-first, 8-scene onboarding experience for AI QR: choose your business, personalise it, watch the problem story, see the QR stand reveal, try the phone demo, compare before/after, and finish at a personalised call to action.

## Run locally
Open `index.html` in a browser. No build step. On this site it is served at `/aiqr-onboarding/`.

## Configure
- **Sign-up link:** set `SETUP_URL` at the top of the `<script>` in `index.html`. The button adds `?category=&name=`.
- **Industries:** edit the `IND` array (palette, owner look, problems → solving service, story lines, `draw()` illustration). Adding an entry adds an industry; nothing else needs changing.
