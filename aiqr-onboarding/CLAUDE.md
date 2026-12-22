# AIQR – cinematic business onboarding

## What this is
A mobile-first onboarding journey for **AIQR** (Amuwa's one-QR product: one QR stand that links a business's Google reviews, booking, WhatsApp, calling, maps, Instagram, Facebook, website and social links).
A business owner picks their industry, types their business name (it appears live on their shop's signboard), watches their problem story, tries a phone demo, and lands on a personalised sign-up CTA.

## Where it lives
- This repo: `devangamuwa-2308/aiqr-onboarding-system`. The app is at the repo root (`index.html`), so any static host serves it as is.
- A copy also lives in `devangamuwa-2308/amuwawebsite` on branch `aiqr-onboarding`, folder `aiqr-onboarding/` (Vercel previews of the Amuwa site). **Do not merge that branch to the Amuwa site's `main` without explicit approval from Apurva and Devang.**

## Files
- `index.html`: the whole app. HTML + CSS + vanilla JS, no build step, no dependencies.
- `aiqr-logo.webp`: AIQR gradient emblem (header, QR stand, favicon).
- `amuwa-logo.webp`: Amuwa logo, in the centre of every QR.
- `shops/day/<name>.webp`, `shops/night/<name>.webp`: 15 storefronts (light and dark versions, 900×900), one per industry: jewellery, salon, cafe, restaurant, bakery, fashion, clinic, pharmacy, realestate, automobile, carwash, kirana, education, gym, other.
- `README.md`: setup notes.

## Constraints
- If hosted on the Amuwa site, its `vercel.json` sets a strict CSP: only self-hosted scripts, styles and images plus inline code. Don't add CDN scripts, web fonts or remote images. The page uses the system font stack (SF Pro / Inter / system-ui) and Georgia for the welcome headline and signboards.

## Architecture (inside index.html)
- **6 scenes** `<section class="scene" id="s0">` to `s5`: 0 Welcome · 1 Choose business · 2 Personalise · 3 Problem story (storefront in the centre with the owner character `#own` in front of it and dotted lines from the owner's head to 8 problem chips. Mode switch `.p3m`: "Auto story" (default) brings each problem forward for 30 s (`AUTO_MS`, progress bar, pauses while the tab is hidden) and loops; any chip tap switches to "Explore myself". When a card is open the owner glides to the bottom-left corner. Card: problem, "Sound familiar?" line, "The AIQR fix" from `f`. Phones: shop, a swipeable chip strip, then the card. Owner photos: transparent `owner/worried|thinking|overwhelmed|relieved.webp` (586×900, cropped from the user's ChatGPT pictures), cross-faded by `ownerState()`; `OWNER_READY = false` falls back to an SVG silhouette) · 4 One QR, multiple solutions (9 feature icons evenly on a ring around the stand; phone demo from the customer's view: the scan plays by itself, then `runDemo()` taps Instagram and Follow, Facebook and Follow, a 5-star Google review and the website, with a finger marker `tapAt()`. A real tap stops it; "Replay customer demo" restarts it) · 5 Final CTA (three buttons in one row. "Start Free Trial" opens the `#fm` 3-step form: name, WhatsApp and email; address, city and state ("Aap ke customer aap ko kaise dhundhenge?"); logo, website, Instagram and Facebook links, extra links and a menu or catalogue upload. On submit it shows "Your information is stored with us." and saves the form in `localStorage` key `aiqr-form` (no backend yet, so files are stored by name only). "Packages" opens the `#pk` overlay with the three `PLANS`, a blank video frame under each; choosing a plan opens the same form (`openFm(planId)`, submit says "Continue to payment"), then the payment summary with UPI, card or net banking (`PAYM`); "Call us" dials `CALL_NUMBER`). (The before/after compare scene was removed on request.)
- Each scene has its own `<style>` block above its HTML. Shared tokens are in `:root` (mint and cream palette) and `[data-theme=dark]` overrides.
- Header: from scene 2 on, a `#home` "Back to start" button (icon only on phones) goes to the welcome screen. The theme slider has a sun and a moon button; only the other theme's button can be tapped, the knob glides over, and the theme change spreads as a circle from the slider (View Transitions, plain switch where unsupported or with reduced motion).
- Phone demo: Call fills the phone and goes from Calling to "Ongoing call" with a running timer, plus Mute, Keypad and Speaker. WhatsApp fills the phone and plays an industry chat from `CHAT[id]` (`[who, text]`, 0 = customer, 1 = owner; text starting with ⎘ is an attachment bubble).
- Navigation: `go(i)`, `next()`, `chrome()`, `enter[i]` per scene, `can(i)` gates scene 2+ (industry) and 3+ (valid name). Only Back/Next, the progress bar and arrow keys change scenes (no wheel or swipe paging).
- State: `S = {scene, ind, name}` saved to `localStorage` key `aiqr-onb` on every change and scene (`save()`), and from the footer "Save & resume later" button (shown from scene 2 on). A returning visitor lands on the welcome screen with a "Welcome back" card (`showResume`) offering Continue (to the saved step) or Start over. Theme saved in `aiqr-theme` (`dark` default, `light`); the header slider `#theme` shows the other theme's icon.
- Languages: Hinglish (default), Hindi and English. Header globe button `#langB` with menu `#langM`, plus a chooser on the welcome screen (`[data-lang-opt]`), saved in `aiqr-lang` (`hg`, `hi`, `en`). The page is written in English; `L10N = {hg:{...}, hi:{...}}` maps each English string to its translation, and a MutationObserver translates every text node and placeholder/aria-label/title/alt as it appears (`tr()`, `trTree()`, `setLang()`). Keys with `{n}`, `{s}`, `{x}` etc. are patterns (business name, step). **When you add or change English text, add the same key to both `hg` and `hi`**, or it shows in English. Brand and feature names (WhatsApp, Appointo, WebTara...) stay in English.
- Timed animations use `later(fn, ms)`; `clearT()` cancels them. `RM` = prefers-reduced-motion.

## Industry configuration
- `IND` array: one object per industry: `id, shop, name, sample, book, problems[] {i, c (chip label), t, d (card description), f (one-line AIQR fix), fi (fix icon), s (service)}, lines[]`. Exactly 8 problems each, all ones AIQR fully or partly solves (unsolved ones such as price comparison, online competition, stock, delivery, gym progress and agent trust were swapped out). Fixes may name plan features: client dashboard, Meta-verified WhatsApp, coupon codes, Spin the Wheel, loyalty points, Google Reviews tile, 24×7 AI sales agent, Appointo (booking), WebTara (SEO website), CrocoDial (calls) (15 industries, in the order of the storefront pack; Car Wash added, Hotel, Electronics, Creative Studio, Footwear, Hardware and Sweet Shop removed).
- `shop` names a picture in `shops/`. `SHOP[name].day|night = {b:[x,y,w,h] sign box in % of the picture, t/m/e plate colours, f letter colour}`. The customer's name is painted on that sign; category cards show it blank.
- Dark theme uses night storefronts everywhere; light theme uses day storefronts everywhere, and the problem story turns powder blue (`[data-theme=light] #s3` rules).
- `EXTRA[id]` = the industry option (e.g. Menu, New Collection) plus 4 sample items; it is the last tile on the AIQR page, labelled from `TL[id]` (Menu Card, Catalogue...). No YouTube, Threads or X tiles. Grocery (`retail`) has `book:''`, so it has no booking anywhere (tile, hub ring, final list). `LOGO` = brand-style tile icons. Follow on the Instagram and Facebook demos follows by itself after a second and shows a "You started following <name>" toast (`ptoast`).
- `SV` = supported services. **Only show features the real product supports.**

## Brand / design rules
- Light theme is powder blue: backgrounds fade from pale blue to `#8DB9F0`, buttons and highlights use darker shades (`--pri:#3C74BE` with white text, `--deep:#24569A`, `--acc` rgb for tints); dark theme keeps mint. The phone screen always keeps the mint AIQR page.
- Brand colours: primary mint `#00FDA1` (`--pri`, buttons and highlights, always with dark text `#062A1D`), secondary cream `#F7EECA` (`--sec`, light backgrounds and dark-theme text). Darker mint `#00805A` (`--deep`) for text and icons on light backgrounds. Dark theme on deep green-black with mint glows.
- Mostly visual, little text. Soft shadows. No emoji icons. No revenue or growth claims, no fake testimonials or ratings.
- Mobile first (375–390px): no horizontal overflow, 44px touch targets, 16px+ inputs.

## Open items
0. Real photos for the `EXTRA` sample items (restaurant done): put 4 photos per industry in `items/<id>/1.webp`–`4.webp` (EXTRA item order) and add `<id>:1` to `PHOTOS`. Until then they show the shop picture. Free photo sites refused downloads from the cloud server (Unsplash needs a key; Openverse and Wikimedia rate-limited it).
1. Set `PAY_URL` (payment page, adds `?plan=&amount=&category=&name=`) and `CALL_NUMBER` at the top of the script, and each plan's video link in `PLANS[].v`. Connect the Create My AIQR form to a backend (form data is only in the visitor's browser for now). `SETUP_URL` and the old summary sheet are unused.
2. Car Wash problems and every industry's problem `lines[]` are drafts for the owner to review.

## How to check changes
Open `index.html` through a local server (`python3 -m http.server`) and click through all 6 scenes at 390×844 and 1440×900, in light and dark, with reduced motion on. Watch for console errors and horizontal overflow.
