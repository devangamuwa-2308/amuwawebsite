# Amuwa website: speed tools

The website is plain HTML. Pages do not load `css/*.css` and `js/*.js` directly any more; they load **fingerprinted copies**
(`css/site.<8 letters and digits>.css`, `js/app.<8 letters and digits>.js`) made from those files. The file name changes only when
the content changes, so visitors keep them for a year and always get the new version the moment you deploy.

## Every time you change a CSS or JS file

1. Edit the normal files: `css/light.css`, `js/app.js` and so on (these stay the files you edit).
2. Run the build, from the website folder:

       python3 tools/build.py

   It needs Python 3 and `esbuild` (`npm i -D esbuild`, or set `ESBUILD=/path/to/esbuild`).
3. Commit **everything it changed** (the HTML pages and the new files in `css/` and `js/`), then deploy as usual.

If you skip step 2, the change will not show on the website (the pages still point at the previous fingerprinted file).

Running the build again is safe: with no changes it changes nothing. After a few days, `python3 tools/build.py --prune` deletes
fingerprinted files that no page uses any more (they are kept for a while on purpose, so a page a visitor saved earlier still works).

## When you add a big photo

Put the image in `assets/img/`, add it to `tools/image-sizes.json` (width in pixels at 390 px and 1440 px screens), run
`python3 tools/make-image-variants.py`. It writes a phone-sized copy and adds `srcset` to the pages. Do not use it on animated WebP files.
If you replace a picture, give the new file a new name (pictures are kept for 30 days).

## Server settings (`.htaccess`)

* Pages (`.html`): `no-cache`. The browser asks "changed?" and normally gets a tiny "304 Not Modified". This is what keeps a page and its CSS/JS in step.
* Fingerprinted CSS/JS and fonts: one year, `immutable`.
* Images and videos: 30 days.
* Compression: Brotli if the server has it, gzip otherwise (now also for `text/javascript`).

If the website is ever moved to a host that ignores `.htaccess` (for example Nginx or a CDN), set the same rules there.
