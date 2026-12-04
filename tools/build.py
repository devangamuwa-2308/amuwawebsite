#!/usr/bin/env python3
"""
Amuwa website: asset build (run after editing anything in css/ or js/).

    python3 tools/build.py            # rebuild everything, rewrite the HTML pages
    python3 tools/build.py --prune    # also delete fingerprinted files no page uses any more

What it does, in plain words
  * CSS: every page used to load 6 to 11 separate stylesheets, and each one blocks the first paint. A phone on a weak
    connection could receive some of them and lose the rest, which shows as an unstyled page. The build joins each
    page's stylesheets (same files, same order, so the look is unchanged), minifies them, and writes ONE file named by
    its content, for example css/site.3fa9c1d2.css.
  * JS: every script is minified and also gets a content-based name (js/app.8b21e0aa.js). Scripts stay separate and
    deferred, exactly as before.
  * The file name changes only when the content changes. That lets the server say "keep this for a year" (see
    .htaccess) and visitors never see an old file with a new page.
  * The page itself lists its sources in data-aw-src, so running the build again always starts from the real source
    files in css/ and js/ (those stay the files you edit; the fingerprinted ones are generated).

Needs: Python 3 and esbuild (npm i -D esbuild, or any esbuild binary on the PATH / in ESBUILD).
"""
import glob, hashlib, os, re, shutil, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
ESBUILD = os.environ.get("ESBUILD") or shutil.which("esbuild") or os.path.join(ROOT, "node_modules/.bin/esbuild")
if not os.path.exists(ESBUILD) and not shutil.which(ESBUILD):
    sys.exit("esbuild not found. Install it (npm i -D esbuild) or set ESBUILD=/path/to/esbuild")

# Files that are loaded by another script (not by a <script> tag), so the build must still fingerprint them.
EXTRA_JS = ["js/agent.js", "js/chatbot.js", "js/aiqr3d.js"]
HASHED = re.compile(r"\.[0-9a-f]{8}\.(css|js)$")

# If a stylesheet or script of this website fails to load (weak mobile signal, a dropped connection), load the page
# once more so the missing file is requested again. One try per file per browser session, same-site files only.
RETRY = ('<script>/*aw-retry*/addEventListener("error",function(e){var t=e.target,u=t&&(t.src||t.href);'
         'if(!u||!/^(LINK|SCRIPT)$/.test(t.tagName)||u.indexOf(location.origin)!==0)return;'
         'try{var k="aw-r:"+u;if(sessionStorage.getItem(k))return;sessionStorage.setItem(k,"1")}catch(x){return}'
         'setTimeout(function(){location.reload()},1200)},true)</script>')

def esb(src, loader):
    r = subprocess.run([ESBUILD, "--minify", "--loader=" + loader, "--legal-comments=none"],
                       input=src.encode("utf8"), capture_output=True)
    if r.returncode:
        sys.exit("esbuild failed on a %s file:\n%s" % (loader, r.stderr.decode()))
    return r.stdout.decode("utf8")

def write_hashed(stem, ext, text):
    h = hashlib.sha256(text.encode("utf8")).hexdigest()[:8]
    path = "%s.%s.%s" % (stem, h, ext)
    if not os.path.exists(path) or open(path, encoding="utf8").read() != text:
        open(path, "w", encoding="utf8", newline="\n").write(text)
    return path

_cache = {}
def js_built(src):                       # js/app.js -> js/app.<hash>.js
    if src not in _cache:
        _cache[src] = write_hashed(src[:-3], "js", esb(open(src, encoding="utf8").read(), "js"))
    return _cache[src]

def css_bundle(names):                   # ["style","light"] -> css/site.<hash>.css
    key = "css:" + ",".join(names)
    if key not in _cache:
        parts = [esb(open("css/%s.css" % n, encoding="utf8").read(), "css") for n in names]
        _cache[key] = write_hashed("css/site", "css", "\n".join(parts))
    return _cache[key]

CORE2 = ("spatial", "perf", "ux-fixes", "a11y-fixes")        # on every page, one after the other
def segments(names):
    """Split a page's ordered stylesheet list into files: style | light | spatial+perf+ux-fixes+a11y-fixes become
    shared files that EVERY page reuses (so moving between pages downloads only the page-specific parts), and the
    files in between or after (pv, pm, hero2, home2 ...) are joined into one page-specific file per gap.
    The ORDER of all rules is exactly the old link order, so nothing changes visually."""
    names = list(names); runs, cur = [], []
    def flush():
        nonlocal cur
        if cur: runs.append(cur); cur = []
    c2 = next((i for i in range(len(names) - len(CORE2) + 1) if tuple(names[i:i + len(CORE2)]) == CORE2), None)
    i = 0
    while i < len(names):
        if names[i] in ("style", "light"):
            flush(); runs.append([names[i]]); i += 1
        elif i == c2:
            flush(); runs.append(list(CORE2)); i += len(CORE2)
        else:
            cur.append(names[i]); i += 1
    flush()
    return runs

LINK = re.compile(r'<link\b[^>]*\brel="stylesheet"[^>]*>')
SCRIPT = re.compile(r'<script\b[^>]*\bsrc="[^"]+"[^>]*></script>')
def attr(tag, name):
    m = re.search(r'\b%s="([^"]*)"' % re.escape(name), tag)
    return m.group(1) if m else None

def local(url):                          # "/css/a.css?v=1" -> "css/a.css"; None for other sites
    if not url or re.match(r"^(https?:)?//", url):
        return None
    return url.split("?")[0].lstrip("/")

def build_page(path):
    html = open(path, encoding="utf8").read()
    pre = "/" if path == "404.html" else ""        # the 404 page is shown at any depth, so it needs root-based paths
    out_names = []

    # ---- stylesheets ----
    names, first = [], None
    for m in LINK.finditer(html):
        tag = m.group(0)
        src = attr(tag, "data-aw-src")
        if src is not None:                         # already built: the sources are listed on the tag
            names += [n for n in src.split(",") if n and n not in names]
            first = first or m
            continue
        f = local(attr(tag, "href"))
        if f and re.match(r"^css/[\w.-]+\.css$", f) and not HASHED.search(f):
            n = os.path.basename(f)[:-4]
            if n not in names: names.append(n)
            first = first or m
    if names:
        runs = segments(names)
        bundles = [css_bundle(r) for r in runs]
        new = "".join('<link rel="stylesheet" href="%s%s" data-aw-src="%s">' % (pre, b, ",".join(r)) for b, r in zip(bundles, runs))
        def repl(m, state={"done": False}):
            tag = m.group(0)
            ours = attr(tag, "data-aw-src") is not None
            f = local(attr(tag, "href"))
            if not (ours or (f and re.match(r"^css/[\w.-]+\.css$", f) and not HASHED.search(f))):
                return tag
            if not state["done"]:
                state["done"] = True
                return new
            return ""
        html = LINK.sub(repl, html)
        # The stylesheet is what the first paint waits for, so it must be the FIRST thing the browser asks for: it goes
        # right after the tiny "lite mode" script, ahead of the font preloads and preconnects (those start downloading
        # in document order and would otherwise share a slow connection with it). The retry guard sits in front of it.
        html = re.sub(r"\n*" + re.escape(RETRY) + re.escape(new), "", html, count=1)   # take it out of wherever it is
        html = html.replace(new, "", 1)
        anchor = re.search(r'<script>[^<]*classList\.add\("lite"\)</script>', html) or re.search(r'<meta name="viewport"[^>]*>', html)
        if anchor:
            html = html[:anchor.end()] + "\n" + RETRY + new + html[anchor.end():]
        else:
            html = html.replace("</head>", RETRY + new + "</head>", 1)
        out_names.extend(bundles)

    # ---- scripts ----
    def srepl(m):
        tag = m.group(0)
        src = attr(tag, "data-aw-src") or local(attr(tag, "src"))
        if not src or not re.match(r"^js/[\w.-]+\.js$", src) or (HASHED.search(src) and attr(tag, "data-aw-src") is None):
            return tag
        built = js_built(src)
        out_names.append(built)
        tag = re.sub(r'(?<![-\w])src="[^"]*"', 'src="%s%s"' % (pre, built), tag, count=1)
        tag = re.sub(r'\s*\bdata-aw-src="[^"]*"', "", tag)
        tag = tag.replace("<script ", '<script data-aw-src="%s" ' % src, 1)
        extra = ""
        if src == "js/perf.js":
            tag = re.sub(r'\s*\bdata-(agent|chatbot)="[^"]*"', "", tag)
            extra = ' data-agent="%s%s" data-chatbot="%s%s"' % (pre, js_built("js/agent.js"), pre, js_built("js/chatbot.js"))
        if src == "js/aiqr3d-loader.js":
            tag = re.sub(r'\s*\bdata-src="[^"]*"', "", tag)
            extra = ' data-src="%s%s"' % (pre, js_built("js/aiqr3d.js"))
        return tag.replace("<script ", "<script" + extra + " ", 1) if extra else tag
    html = SCRIPT.sub(srepl, html)

    open(path, "w", encoding="utf8", newline="\n").write(html)
    return out_names

if __name__ == "__main__":
    pages = [p for p in sorted(glob.glob("*.html")) if not p.startswith("google")]
    used = set(EXTRA_JS)
    for e in EXTRA_JS: js_built(e)
    for p in pages:
        used.update(build_page(p))
    live = set(_cache.values())
    stale = [f for f in glob.glob("css/*.*.css") + glob.glob("js/*.*.js") if HASHED.search(f) and f not in live]
    print("pages: %d | stylesheet bundles: %d | scripts: %d" % (
        len(pages), len({v for k, v in _cache.items() if k.startswith("css:")}),
        len({v for k, v in _cache.items() if not k.startswith("css:")})))
    if "--prune" in sys.argv:
        for f in stale: os.remove(f)
        print("pruned %d unused fingerprinted files" % len(stale))
    elif stale:
        print("%d older fingerprinted files are no longer used (kept on purpose, so a page cached from the last deploy still works). "
              "Delete them with --prune after a few days." % len(stale))
