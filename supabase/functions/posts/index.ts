// Amuwa admin: publish blogs, newsletters, documentation and case studies as real website pages,
// and email newsletters to subscribers through Brevo.
//
// Deploy: Supabase dashboard -> Edge Functions -> Deploy a new function -> name "posts" -> paste this file.
// Keep "Verify JWT" ON. Secrets (Edge Functions -> Secrets):
//   GITHUB_TOKEN           fine-grained token, only the amuwawebsite repo, "Contents: Read and write"
//   BREVO_API_KEY          from Brevo -> SMTP & API -> API keys
//   NEWSLETTER_FROM_EMAIL  e.g. newsletter@amuwa.com (an address on the domain you verified in Brevo)
// Optional: GITHUB_REPO (owner/name), GITHUB_BRANCH (main), SITE_URL (https://amuwa.com),
//   NEWSLETTER_FROM_NAME (Amuwa Corporation), NEWSLETTER_DAILY_LIMIT (290), ALLOWED_ORIGINS (comma list)
// SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are provided by Supabase automatically.
// Secrets stay on the server: the admin panel only ever sends the signed-in admin's session.

/* eslint-disable @typescript-eslint/no-explicit-any */
type Post = {
  id: string; kind: "blog" | "newsletter" | "docs" | "case"; title: string; slug: string; category: string | null;
  summary: string | null; cover_url: string | null; body_html: string | null; pdf_url: string | null; pdf_name: string | null;
  author_name: string | null; author_role: string | null; status: string; page_path: string | null;
  published_at: string | null; updated_at: string; dirty: boolean; emailed_at: string | null;
};

const env = (k: string, d = "") => ((globalThis as any).Deno?.env.get(k) ?? (globalThis as any).process?.env?.[k] ?? d) as string;
const SITE = () => env("SITE_URL", "https://amuwa.com").replace(/\/+$/, "");

/* ------------------------------------------------------------------ text helpers */
export const esc = (s: unknown) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
const plain = (html: string) => html.replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/\s+/g, " ").trim();
const words = (html: string) => (plain(html).match(/\S+/g) || []).length;
const fmtDate = (d: string | Date, opts: Intl.DateTimeFormatOptions = { day: "numeric", month: "long", year: "numeric" }) =>
  new Date(d).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", ...opts });
const isoDay = (d: string | Date) => new Date(new Date(d).getTime() + 5.5 * 3600e3).toISOString().slice(0, 10);
const initials = (n: string) => n.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join("") || "A";
const ARROW = '<svg class="i i-sm" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
const TICK = '<svg class="i i-sm" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';
const DOWN = '<svg class="i i-sm" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12m0 0 4-4m-4 4-4-4M4 20h16"/></svg>';

/* ------------------------------------------------------------------ HTML sanitizer (allow-list) */
const ALLOW: Record<string, string[]> = {
  p: [], h2: ["id"], h3: ["id"], h4: [], ul: [], ol: [], li: [], strong: [], b: [], em: [], i: [], u: [], br: [], hr: [],
  blockquote: [], figure: [], figcaption: [], a: ["href", "title"], img: ["src", "alt", "width", "height"],
};
const VOID = new Set(["br", "hr", "img"]);
const BLOCK = new Set(["p", "h2", "h3", "h4", "ul", "ol", "blockquote", "figure", "hr"]);
const DROP_WITH_CONTENT = new Set(["script", "style", "iframe", "object", "embed", "noscript", "template", "svg", "math", "textarea", "select", "button", "head", "title"]);
const RENAME: Record<string, string> = { h1: "h2", h5: "h4", h6: "h4", div: "p", section: "p", article: "p" };

function safeUrl(v: string, img: boolean): string | null {
  const u = v.replace(/[\u0000- \u007f]+/g, "").trim();
  if (!u) return null;
  const m = u.toLowerCase().match(/^([a-z][a-z0-9+.-]*):/);
  if (img) return m && m[1] === "https" ? u : null;          // photos must be full https links (our storage)
  if (!m) return /^(\/\/)/.test(u) ? null : u;                // relative link inside the site
  return ["http", "https", "mailto", "tel"].includes(m[1]) ? u : null;
}
function decodeAttr(v: string) {
  return v.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n)).replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCharCode(parseInt(n, 16))).replace(/&amp;/g, "&");
}
const textOut = (t: string) => t.replace(/&(?!(?:[a-z][a-z0-9]{1,31}|#\d{1,7}|#x[0-9a-f]{1,6});)/gi, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export function sanitize(input: string): string {
  const src = String(input || "").replace(/<!--[\s\S]*?-->/g, "").replace(/<![\s\S]*?>|<\?[\s\S]*?>/g, "");
  const out: string[] = [], stack: string[] = [];
  let drop: string | null = null, dropDepth = 0;
  const re = /<\/?([a-zA-Z][a-zA-Z0-9]*)\b((?:[^>"']|"[^"]*"|'[^']*')*)>/g;
  let last = 0, m: RegExpExecArray | null;
  const emitText = (t: string) => { if (!drop && t) out.push(textOut(t)); };
  while ((m = re.exec(src))) {
    emitText(src.slice(last, m.index)); last = re.lastIndex;
    const closing = m[0][1] === "/", raw = m[1].toLowerCase();
    if (drop) { if (raw === drop) { dropDepth += closing ? -1 : 1; if (dropDepth === 0) drop = null; } continue; }
    if (DROP_WITH_CONTENT.has(raw)) { if (!closing && !/\/\s*$/.test(m[2])) { drop = raw; dropDepth = 1; } continue; }
    const tag = RENAME[raw] || raw;
    if (!ALLOW[tag]) continue;                                   // unknown tag: keep its text, drop the tag
    if (closing) {
      if (VOID.has(tag)) continue;
      const at = stack.lastIndexOf(tag); if (at < 0) continue;
      while (stack.length > at) out.push("</" + stack.pop() + ">");
      continue;
    }
    const attrs: string[] = [];
    const ar = /([a-zA-Z_:][-a-zA-Z0-9_:.]*)\s*(?:=\s*("[^"]*"|'[^']*'|[^\s"'=<>`]+))?/g; let a: RegExpExecArray | null;
    const seen = new Set<string>();
    while ((a = ar.exec(m[2]))) {
      const name = a[1].toLowerCase(); if (!ALLOW[tag].includes(name) || seen.has(name)) continue;
      let v = a[2] ?? ""; if (/^["']/.test(v)) v = v.slice(1, -1); v = decodeAttr(v);
      if (name === "href") { const u = safeUrl(v, false); if (!u) continue; v = u; }
      if (name === "src") { const u = safeUrl(v, true); if (!u) continue; v = u; }
      if (name === "width" || name === "height") { if (!/^\d{1,4}$/.test(v)) continue; }
      if (name === "id" && !/^[a-z][a-z0-9-]{0,60}$/.test(v)) continue;
      seen.add(name); attrs.push(name + '="' + esc(v.slice(0, 500)) + '"');
    }
    if (tag === "img") { if (!seen.has("src")) continue; if (!seen.has("alt")) attrs.push('alt=""'); attrs.push('loading="lazy"', 'decoding="async"'); }
    // tags the browser closes by itself: a new <li> closes the previous one, a new block closes an open <p>
    const closeTo = (t: string, stopAt: string[]) => { for (let k = stack.length - 1; k >= 0 && !stopAt.includes(stack[k]); k--) if (stack[k] === t) { while (stack.length > k) out.push("</" + stack.pop() + ">"); return; } };
    if (tag === "li") closeTo("li", ["ul", "ol"]);
    if (BLOCK.has(tag)) closeTo("p", ["li", "blockquote", "figure"]);
    if (tag === "a" && seen.has("href")) { const h = attrs.find((x) => x.startsWith("href="))!; if (/^href="https?:/i.test(h) && !h.includes(SITE().replace(/^https?:\/\//, ""))) attrs.push('target="_blank"', 'rel="noopener"'); }
    out.push("<" + tag + (attrs.length ? " " + attrs.join(" ") : "") + ">");
    if (!VOID.has(tag)) stack.push(tag);
  }
  emitText(src.slice(last));
  while (stack.length) out.push("</" + stack.pop() + ">");
  return out.join("").replace(/<p>\s*<\/p>/g, "").trim();
}

/* ------------------------------------------------------------------ what each kind of post looks like */
export const KINDS = {
  blog:       { file: "blog-",       list: "blogs.html",         name: "Blogs",         one: "article",     read: "Read article",        ld: "BlogPosting" },
  newsletter: { file: "newsletter-", list: "newsletter.html",    name: "Newsletter",    one: "issue",       read: "Read this issue",     ld: "Article" },
  docs:       { file: "guide-",      list: "documentation.html", name: "Documentation", one: "guide",       read: "Read guide",          ld: "TechArticle" },
  case:       { file: "case-study-", list: "case-studies.html",  name: "Case Studies",  one: "case study",  read: "Read the case study",  ld: "Article" },
} as const;
export const pagePath = (p: Pick<Post, "kind" | "slug">) => KINDS[p.kind].file + p.slug + ".html";
const COLORS = [["#3B5BC4", "#E8ECF7"], ["#25D366", "#E8F8EE"], ["#039BE5", "#E6F5FC"], ["#E53935", "#FDECEC"], ["#43A047", "#EAF6EC"], ["#D81B60", "#FCE8F0"], ["#6D3FD0", "#F0EAFB"]];
const colorFor = (s: string) => { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return COLORS[h % COLORS.length]; };
const minutes = (p: Post) => Math.max(1, Math.round(words(p.body_html || "") / 200));
const tagLine = (p: Post) => p.kind === "newsletter"
  ? fmtDate(p.published_at || new Date(), { month: "long", year: "numeric" })
  : [p.category || KINDS[p.kind].name, p.body_html && words(p.body_html) > 40 ? minutes(p) + " min read" : p.pdf_url ? "PDF" : ""].filter(Boolean).join(" · ");

export function card(p: Post): string {
  const href = esc(pagePath(p)), K = KINDS[p.kind];
  if (p.kind === "case") {
    return '<article class="cs-card"><div class="cs-top">' + (p.cover_url ? '<span class="cs-logo"><img decoding="async" src="' + esc(p.cover_url) + '" alt="" loading="lazy" width="150" height="150"></span>' : "") +
      "<div><h3>" + esc(p.title) + '</h3><p class="cs-ind">' + esc(p.category || "Case study") + "</p></div></div>" +
      (p.summary ? '<p class="cs-line">' + esc(p.summary) + "</p>" : "") + '<div class="cs-links"><a href="' + href + '">' + K.read + " " + ARROW + "</a></div></article>";
  }
  const [c, t] = colorFor(p.category || p.kind);
  return '<article class="pf bc" style="--c:' + c + ";--t:" + t + '"><p class="bcat">' + esc(tagLine(p)) + "</p><h3>" + esc(p.title) + "</h3>" +
    (p.summary ? "<p>" + esc(p.summary) + "</p>" : "") + '<a class="more" href="' + href + '">' + K.read + ARROW + "</a></article>";
}

export function listingBlock(kind: Post["kind"], posts: Post[]): string {
  const mine = posts.filter((p) => p.kind === kind).sort((a, b) => +new Date(b.published_at || 0) - +new Date(a.published_at || 0));
  const cards = mine.map(card).join("");
  if (kind === "docs") return mine.length ? '<section class="sec sec-blue"><div class="wrap"><div class="sh"><h2>More guides</h2></div><div class="pgrid">' + cards + "</div></div></section>" : "";
  return cards;
}

const CTA = '<section class="sec sec-pink"><div class="wrap"><div class="cta"><img decoding="async" class="cta-logo" src="assets/img/logo-mark-spin.webp" alt="" width="168" height="168"><div><h2>Ready to grow your business?</h2><p>Book a free demo and see how Amuwa can automate your customer conversations.</p></div>\n<div class="btns"><a class="btn btn-red btn-lg" href="index.html#contact">Book a free demo</a><a class="btn btn-line btn-lg" href="free-whatsapp-audit.html">Get a free audit</a></div><p class="cta-call">Or call <a href="tel:+919930760924">+91 99307 60924</a></p></div></div></section>';

export function mainHtml(p: Post, related: Post[]): string {
  const K = KINDS[p.kind], body = sanitize(p.body_html || ""), when = p.published_at || new Date().toISOString();
  const author = (p.author_name || "").trim();
  const byline = '<p class="byline"><span class="by-av" aria-hidden="true">' + esc(initials(author || "Amuwa")) + "</span><span>By " +
    (author ? esc(author) + (p.author_role ? ", " + esc(p.author_role) : "") : "Amuwa Corporation") +
    ' · Updated <time datetime="' + isoDay(p.updated_at || when) + '">' + fmtDate(p.updated_at || when) + "</time></span></p>";
  const pdf = p.pdf_url ? '<div class="pf post-pdf"><h3>' + esc(p.pdf_name || (p.kind === "newsletter" ? "This issue as a PDF" : "Download the PDF")) + "</h3>" +
    '<p>Open it in your browser or save it to read later.</p><div class="btns"><a class="btn btn-red" href="' + esc(p.pdf_url) + '" target="_blank" rel="noopener">Open PDF</a>' +
    '<a class="btn btn-line" href="' + esc(p.pdf_url) + '" download>' + DOWN + "Download</a></div></div>" : "";
  const rel = related.length ? '<div class="pf rel"><h3>Related reading</h3><ul>' + related.map((r) => '<li><a href="' + esc(pagePath(r)) + '">' + esc(r.title) + "</a></li>").join("") + "</ul></div>" : "";
  return '<main id="main"><section class="pg-hero"><div class="wrap"><p class="crumb"><a href="index.html">Home</a> / <a href="' + K.list + '">' + K.name + "</a>" +
    (p.category ? " / " + esc(p.category) : "") + '</p><p class="bcat">' + esc(tagLine(p)) + "</p><h1>" + esc(p.title) + "</h1>" +
    (p.summary ? '<p class="sub">' + esc(p.summary) + "</p>" : "") + byline + '</div></section><section class="sec"><div class="wrap"><article class="post">' +
    (p.cover_url ? '<figure class="post-cover"><img src="' + esc(p.cover_url) + '" alt="' + esc(p.title) + '" decoding="async" fetchpriority="high"></figure>' : "") +
    body + pdf + rel + '<p class="more"><a href="' + K.list + '">' + ARROW + "Back to all " + (p.kind === "newsletter" ? "issues" : K.name.toLowerCase()) + "</a></p></article></div></section>" + CTA + "</main>";
}

function setMeta(html: string, attr: "name" | "property", key: string, value: string) {
  const re = new RegExp("<meta " + attr + '="' + key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + '" content="[^"]*">');
  const tag = "<meta " + attr + '="' + key + '" content="' + esc(value) + '">';
  return re.test(html) ? html.replace(re, () => tag) : html.replace("</head>", () => tag + "\n</head>");
}

export function renderPage(template: string, p: Post, related: Post[]): string {
  const K = KINDS[p.kind], url = SITE() + "/" + pagePath(p), desc = (p.summary || plain(p.body_html || "").slice(0, 155) || p.title).slice(0, 300);
  const img = p.cover_url || SITE() + "/assets/img/og-image.png", title = p.title + " | Amuwa";
  let h = template;
  if (!/<main id="main">[\s\S]*<\/main>/.test(h) || !/<\/head>/.test(h)) throw new Error("The page template (blogs.html) is not in the expected shape.");
  h = h.replace(/<title>[\s\S]*?<\/title>/, () => "<title>" + esc(title) + "</title>");
  h = setMeta(h, "name", "description", desc);
  h = setMeta(h, "name", "keywords", ["Amuwa", p.category, K.name, p.title].filter(Boolean).join(", "));
  h = setMeta(h, "name", "robots", "index, follow, max-image-preview:large");
  h = h.replace(/<link rel="canonical" href="[^"]*">/, () => '<link rel="canonical" href="' + esc(url) + '">');
  for (const [k, v] of [["og:type", "article"], ["og:title", title], ["og:description", desc], ["og:url", url], ["og:image", img]]) h = setMeta(h, "property", k, v);
  if (p.cover_url) h = h.replace(/<meta property="og:image:(width|height)" content="[^"]*">\n?/g, "");
  for (const [k, v] of [["twitter:title", title], ["twitter:description", desc], ["twitter:image", img]]) h = setMeta(h, "name", k, v);
  h = h.replace(/<script type="application\/ld\+json"[^>]*>[\s\S]*?<\/script>\n?/g, "");
  const author = p.author_name ? { "@type": "Person", name: p.author_name, ...(p.author_role ? { jobTitle: p.author_role } : {}), worksFor: { "@type": "Organization", "@id": SITE() + "/#organization", name: "Amuwa Corporation" } }
    : { "@type": "Organization", "@id": SITE() + "/#organization", name: "Amuwa Corporation" };
  const ld = [
    { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE() + "/" },
      { "@type": "ListItem", position: 2, name: K.name, item: SITE() + "/" + K.list },
      { "@type": "ListItem", position: 3, name: p.title, item: url }] },
    { "@context": "https://schema.org", "@type": K.ld, "@id": url + "#article", headline: p.title.slice(0, 110), description: desc, url, mainEntityOfPage: url, image: img, inLanguage: "en-IN",
      author, publisher: { "@type": "Organization", "@id": SITE() + "/#organization", name: "Amuwa Corporation", logo: { "@type": "ImageObject", url: SITE() + "/assets/img/logo-mark-spin.webp" } },
      datePublished: isoDay(p.published_at || new Date()), dateModified: isoDay(p.updated_at || new Date()) }];
  h = h.replace("</head>", () => '<script type="application/ld+json" data-seo>' + JSON.stringify(ld).replace(/</g, "\\u003c") + "</script>\n</head>");
  return h.replace(/<main id="main">[\s\S]*<\/main>/, () => mainHtml(p, related));
}

export function replaceBlock(src: string, name: string, inner: string, file: string) {
  const a = "<!--aw-posts:" + name + "-->", b = "<!--/aw-posts:" + name + "-->", i = src.indexOf(a), j = src.indexOf(b);
  if (i < 0 || j < i) throw new Error(file + " has no place for new posts yet (update the website from GitHub first).");
  return src.slice(0, i + a.length) + inner + src.slice(j);
}
export function sitemapBlock(posts: Post[]) {
  return posts.map((p) => "\n  <url><loc>" + esc(SITE() + "/" + pagePath(p)) + "</loc><lastmod>" + isoDay(p.updated_at || p.published_at || new Date()) + "</lastmod><changefreq>monthly</changefreq><priority>0.7</priority></url>").join("") + (posts.length ? "\n  " : "");
}

/* ------------------------------------------------------------------ Supabase (service role, server only) */
async function db(path: string, init: RequestInit = {}) {
  const r = await fetch(env("SUPABASE_URL") + "/rest/v1/" + path, { ...init, headers: { apikey: env("SUPABASE_SERVICE_ROLE_KEY"), authorization: "Bearer " + env("SUPABASE_SERVICE_ROLE_KEY"), "content-type": "application/json", prefer: "return=representation", ...(init.headers || {}) } });
  const t = await r.text(); if (!r.ok) throw new Error("Database: " + (t.slice(0, 200) || r.status));
  return t ? JSON.parse(t) : null;
}
async function adminFrom(req: Request): Promise<{ id: string; email: string }> {
  const auth = req.headers.get("authorization") || "";
  if (!/^Bearer \S+$/.test(auth)) throw new HttpError(401, "Please sign in again.");
  const r = await fetch(env("SUPABASE_URL") + "/auth/v1/user", { headers: { apikey: env("SUPABASE_SERVICE_ROLE_KEY"), authorization: auth } });
  if (!r.ok) throw new HttpError(401, "Your session has ended. Please sign in again.");
  const u = await r.json();
  const rows = await db("admins?select=user_id&user_id=eq." + encodeURIComponent(u.id));
  if (!rows?.length) throw new HttpError(403, "Only Amuwa admins can do this.");
  return { id: u.id, email: u.email };
}
class HttpError extends Error { status: number; constructor(status: number, msg: string) { super(msg); this.status = status; } }
const POST_COLS = "id,kind,title,slug,category,summary,cover_url,body_html,pdf_url,pdf_name,author_name,author_role,status,page_path,published_at,updated_at,dirty,emailed_at";
async function getPost(id: string): Promise<Post> {
  if (!/^[0-9a-f-]{36}$/i.test(id || "")) throw new HttpError(400, "Unknown post.");
  const rows = await db("posts?select=" + POST_COLS + "&id=eq." + id);
  if (!rows?.length) throw new HttpError(404, "This post no longer exists.");
  return rows[0];
}
const published = (): Promise<Post[]> => db("posts?select=" + POST_COLS + "&status=eq.published&order=published_at.desc");

/* ------------------------------------------------------------------ GitHub (one commit per publish) */
const b64dec = (s: string) => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\n/g, "")), (c) => c.charCodeAt(0)));
async function gh(path: string, init: RequestInit = {}) {
  const r = await fetch("https://api.github.com/repos/" + env("GITHUB_REPO", "devangamuwa-2308/amuwawebsite") + path, { ...init, headers: { authorization: "Bearer " + env("GITHUB_TOKEN"), accept: "application/vnd.github+json", "x-github-api-version": "2022-11-28", "user-agent": "amuwa-admin", ...(init.headers || {}) } });
  const t = await r.text();
  if (!r.ok) { const e: any = new Error(r.status === 401 ? "GitHub key is missing or has expired." : r.status === 403 ? "The GitHub key is not allowed to change the website." : "GitHub: " + (t.slice(0, 160) || r.status)); e.gh = r.status; throw e; }
  return t ? JSON.parse(t) : null;
}
async function readFile(path: string, ref: string): Promise<string | null> {
  try { const f = await gh("/contents/" + path + "?ref=" + ref); return b64dec(f.content); } catch (e: any) { if (e.gh === 404) return null; throw e; }
}
async function commit(build: (ref: string) => Promise<{ files: Record<string, string | null>; message: string }>) {
  const branch = env("GITHUB_BRANCH", "main");
  for (let attempt = 0; ; attempt++) {
    const ref = await gh("/git/ref/heads/" + branch), head = ref.object.sha;
    const base = await gh("/git/commits/" + head);
    const { files, message } = await build(head);
    const tree = await gh("/git/trees", { method: "POST", body: JSON.stringify({ base_tree: base.tree.sha, tree: Object.entries(files).map(([path, content]) => content === null ? { path, mode: "100644", type: "blob", sha: null } : { path, mode: "100644", type: "blob", content }) }) });
    const c = await gh("/git/commits", { method: "POST", body: JSON.stringify({ message, tree: tree.sha, parents: [head] }) });
    try { await gh("/git/refs/heads/" + branch, { method: "PATCH", body: JSON.stringify({ sha: c.sha, force: false }) }); return c.sha as string; }
    catch (e: any) { if (e.gh === 422 && attempt < 2) continue; throw e; }   // someone else changed the website at the same moment: try again on top
  }
}

async function publish(p: Post, remove = false) {
  if (!remove) {
    if (!p.body_html?.trim() && !p.pdf_url) throw new HttpError(400, "Add some writing or a PDF before publishing.");
    if (!p.summary?.trim()) throw new HttpError(400, "Add a short summary before publishing (it shows on Google and on the list).");
  }
  const path = pagePath(p), K = KINDS[p.kind], now = new Date().toISOString();
  const others = (await published()).filter((x) => x.id !== p.id);
  const live = remove ? others : [...others, { ...p, status: "published", published_at: p.published_at || now, updated_at: now }];
  const me = live.find((x) => x.id === p.id);
  const sha = await commit(async (ref) => {
    const [tpl, list, map, existing] = await Promise.all([readFile("blogs.html", ref), readFile(K.list, ref), readFile("sitemap.xml", ref), readFile(path, ref)]);
    if (!tpl || !list || !map) throw new Error("Could not read the website files from GitHub.");
    if (!remove && existing !== null && p.page_path !== path) throw new HttpError(409, "A page called " + path + " already exists. Change the web address (slug) and try again.");
    const files: Record<string, string | null> = {
      [K.list]: replaceBlock(list, p.kind, listingBlock(p.kind, live), K.list),
      "sitemap.xml": replaceBlock(map, "sitemap", sitemapBlock(live), "sitemap.xml"),
    };
    if (me) files[path] = renderPage(tpl, me, live.filter((x) => x.kind === p.kind && x.id !== p.id).slice(0, 3));
    else if (existing !== null) files[path] = null;
    return { files, message: (remove ? "Unpublish " : p.status === "published" ? "Update " : "Publish ") + K.one + ": " + p.title + "\n\nFrom the Amuwa admin panel." };
  });
  const patch = remove ? { status: "draft", page_path: null, published_sha: sha, dirty: true } : { status: "published", page_path: path, published_at: me!.published_at, published_sha: sha, dirty: false };
  await db("posts?id=eq." + p.id, { method: "PATCH", body: JSON.stringify(patch) });
  return { sha, path: remove ? null : path, url: remove ? null : SITE() + "/" + path };
}

/* ------------------------------------------------------------------ newsletter email (Brevo) */
const S = { p: "margin:0 0 14px;font-size:16px;line-height:1.6;color:#2B3247", h2: "margin:26px 0 8px;font-size:21px;line-height:1.3;color:#1F2433", h3: "margin:20px 0 6px;font-size:18px;color:#1F2433", h4: "margin:16px 0 6px;font-size:16px;color:#1F2433", li: "margin:0 0 6px;font-size:16px;line-height:1.6;color:#2B3247", a: "color:#3B5BC4", blockquote: "margin:16px 0;padding:10px 16px;border-left:4px solid #6D3FD0;background:#F4F1FD;color:#2B3247", img: "max-width:100%;height:auto;border-radius:10px;display:block;margin:12px 0", figcaption: "font-size:13px;color:#6A7390;margin:-4px 0 12px" } as Record<string, string>;
export function emailHtml(p: Post, unsubUrl: string): string {
  const site = SITE(), url = site + "/" + pagePath(p);
  const body = sanitize(p.body_html || "").replace(/<(p|h2|h3|h4|li|a|blockquote|img|figcaption)\b/g, (_m, t) => "<" + t + ' style="' + S[t] + '"').replace(/ loading="lazy" decoding="async"/g, "")
    .replace(/href="(?![a-z][a-z0-9+.-]*:)\/?([^"]*)"/gi, (_m, rel) => 'href="' + site + "/" + rel + '"');   // links to site pages must be full addresses in an email
  const btn = (href: string, label: string, bg: string) => '<a href="' + esc(href) + '" style="display:inline-block;background:' + bg + ';color:#fff;text-decoration:none;font-weight:600;font-size:15px;padding:12px 22px;border-radius:999px;margin:4px 6px 4px 0">' + label + "</a>";
  return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + esc(p.title) + '</title></head>' +
    '<body style="margin:0;background:#F3F5FB;font-family:Poppins,Segoe UI,Helvetica,Arial,sans-serif">' +
    '<div style="display:none;max-height:0;overflow:hidden">' + esc(p.summary || "") + "</div>" +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F3F5FB"><tr><td align="center" style="padding:24px 12px">' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:620px;background:#ffffff;border-radius:18px;overflow:hidden">' +
    '<tr><td style="padding:22px 28px;border-bottom:1px solid #EEF0F7"><a href="' + site + '" style="text-decoration:none;color:#1F2433;font-size:18px;font-weight:600"><img src="' + site + '/assets/img/logo-mark-spin.png" width="34" height="34" alt="" style="vertical-align:middle;margin-right:8px;border:0">Amuwa Corporation</a></td></tr>' +
    (p.cover_url ? '<tr><td><img src="' + esc(p.cover_url) + '" width="620" alt="" style="display:block;width:100%;height:auto;border:0"></td></tr>' : "") +
    '<tr><td style="padding:26px 28px 8px"><p style="margin:0 0 6px;font-size:13px;font-weight:600;letter-spacing:.04em;text-transform:uppercase;color:#6D3FD0">Amuwa newsletter · ' + esc(fmtDate(p.published_at || new Date(), { month: "long", year: "numeric" })) + "</p>" +
    '<h1 style="margin:0 0 12px;font-size:26px;line-height:1.25;color:#1F2433">' + esc(p.title) + "</h1>" +
    (p.summary ? '<p style="' + S.p + ';color:#525B76">' + esc(p.summary) + "</p>" : "") + body +
    '<p style="margin:22px 0 6px">' + btn(url, "Read on the website", "#3B5BC4") + (p.pdf_url ? btn(p.pdf_url, "Open the PDF", "#E53935") : "") + "</p></td></tr>" +
    '<tr><td style="padding:22px 28px;background:#F8F9FD;font-size:12.5px;line-height:1.6;color:#6A7390">You are receiving this because you subscribed to the Amuwa newsletter on ' + site.replace(/^https?:\/\//, "") + ".<br>" +
    'Amuwa Corporation, 1107 &amp; 1108, Shagun Insignia, Sector 19, Ulwe, Navi Mumbai, Maharashtra 410206, India<br>' +
    '<a href="' + esc(unsubUrl) + '" style="color:#6A7390">Unsubscribe</a> · <a href="' + site + '/privacy-policy.html" style="color:#6A7390">Privacy Policy</a></td></tr>' +
    "</table></td></tr></table></body></html>";
}
const emailText = (p: Post, unsubUrl: string) => [p.title, "", p.summary || "", "", plain(sanitize(p.body_html || "").replace(/<\/(p|h2|h3|h4|li|blockquote)>/g, "\n\n")), "", "Read on the website: " + SITE() + "/" + pagePath(p), p.pdf_url ? "PDF: " + p.pdf_url : "", "", "Unsubscribe: " + unsubUrl].join("\n");
const unsubPage = (token: string) => SITE() + "/newsletter.html?unsubscribe=" + token;
const unsubPost = (token: string) => env("SUPABASE_URL") + "/functions/v1/newsletter-unsubscribe?t=" + token;

async function brevo(p: Post, to: string, token: string | null, test = false) {
  if (!env("BREVO_API_KEY") || !env("NEWSLETTER_FROM_EMAIL")) throw new HttpError(500, "Email sending is not set up yet (Brevo key or sender address missing).");
  const unsub = token ? unsubPage(token) : SITE() + "/newsletter.html";
  const r = await fetch("https://api.brevo.com/v3/smtp/email", { method: "POST", headers: { "api-key": env("BREVO_API_KEY"), "content-type": "application/json", accept: "application/json" },
    body: JSON.stringify({ sender: { name: env("NEWSLETTER_FROM_NAME", "Amuwa Corporation"), email: env("NEWSLETTER_FROM_EMAIL") }, to: [{ email: to }], subject: (test ? "[Test] " : "") + p.title,
      htmlContent: emailHtml(p, unsub), textContent: emailText(p, unsub), tags: ["newsletter"],
      headers: token ? { "List-Unsubscribe": "<" + unsubPost(token) + ">", "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" } : undefined }) });
  if (!r.ok) { const t = await r.text(); throw new HttpError(502, r.status === 401 ? "Brevo did not accept the API key." : "Brevo: " + t.slice(0, 160)); }
}

async function emailStatus(p: Post) {
  const total = (await fetch(env("SUPABASE_URL") + "/rest/v1/newsletter_subscribers?select=id&unsubscribed_at=is.null", { method: "HEAD", headers: { apikey: env("SUPABASE_SERVICE_ROLE_KEY"), authorization: "Bearer " + env("SUPABASE_SERVICE_ROLE_KEY"), prefer: "count=exact" } })).headers.get("content-range")?.split("/")[1];
  const sent = (await db("newsletter_deliveries?select=subscriber_id&test=eq.false&post_id=eq." + p.id)).length;
  return { total: +(total || 0), sent };
}

async function sendNewsletter(p: Post) {
  if (p.kind !== "newsletter") throw new HttpError(400, "Only newsletters can be emailed.");
  if (p.status !== "published" || p.dirty) throw new HttpError(400, "Publish this newsletter (with your latest changes) before emailing it, so the 'Read on the website' link works.");
  const limit = +env("NEWSLETTER_DAILY_LIMIT", "290"), since = new Date(Date.now() - 24 * 3600e3).toISOString();
  const today = (await db("newsletter_deliveries?select=post_id&test=eq.false&sent_at=gte." + since)).length;
  const room = Math.max(0, limit - today);
  const done = new Set((await db("newsletter_deliveries?select=subscriber_id&post_id=eq." + p.id)).map((d: any) => d.subscriber_id));
  const all: { id: string; email: string; unsub_token: string }[] = await db("newsletter_subscribers?select=id,email,unsub_token&unsubscribed_at=is.null&order=received_at.asc&limit=20000");
  const todo = all.filter((s) => !done.has(s.id) && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s.email));
  const batch = todo.slice(0, room), ok: string[] = [], failed: string[] = [];
  for (let i = 0; i < batch.length; i += 6) {
    await Promise.all(batch.slice(i, i + 6).map((s) => brevo(p, s.email, s.unsub_token).then(() => ok.push(s.id), () => failed.push(s.email))));
    // record who got it every few sends, so a timeout never causes a second copy
    if (ok.length >= 24 || i + 6 >= batch.length) {
      const chunk = ok.splice(0);
      if (chunk.length) await db("newsletter_deliveries", { method: "POST", headers: { prefer: "resolution=ignore-duplicates,return=minimal" }, body: JSON.stringify(chunk.map((id) => ({ post_id: p.id, subscriber_id: id }))) });
    }
  }
  const sentNow = batch.length - failed.length, remaining = todo.length - sentNow;
  if (remaining === 0 && !p.emailed_at) await db("posts?id=eq." + p.id, { method: "PATCH", body: JSON.stringify({ emailed_at: new Date().toISOString() }) });
  return { sent: sentNow, failed: failed.length, remaining, limitReached: remaining > 0 && sentNow + failed.length >= room, total: all.length };
}

/* ------------------------------------------------------------------ HTTP */
function cors(req: Request) {
  const allow = env("ALLOWED_ORIGINS", "https://amuwa.com,https://www.amuwa.com").split(",").map((s) => s.trim()).filter(Boolean);
  const o = req.headers.get("origin") || "";
  return { "access-control-allow-origin": allow.includes(o) ? o : allow[0], "access-control-allow-headers": "authorization, apikey, content-type, x-client-info", "access-control-allow-methods": "POST, OPTIONS", vary: "origin" };
}
export async function handler(req: Request): Promise<Response> {
  const h = { ...cors(req), "content-type": "application/json" };
  if (req.method === "OPTIONS") return new Response("ok", { headers: h });
  const reply = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: h });
  try {
    if (req.method !== "POST") throw new HttpError(405, "Use POST.");
    const admin = await adminFrom(req);
    const { action, id } = await req.json().catch(() => ({}));
    const p = await getPost(id);
    if (action === "preview") {
      const tpl = await readFile("blogs.html", env("GITHUB_BRANCH", "main")); if (!tpl) throw new Error("Could not read blogs.html from GitHub.");
      const live = (await published()).filter((x) => x.id !== p.id && x.kind === p.kind).slice(0, 3);
      return reply(200, { html: renderPage(tpl, { ...p, published_at: p.published_at || new Date().toISOString() }, live) });
    }
    if (action === "publish") return reply(200, await publish(p));
    if (action === "unpublish") { if (p.status !== "published") return reply(200, { ok: true }); return reply(200, await publish(p, true)); }
    if (action === "email_status") return reply(200, await emailStatus(p));
    if (action === "email_test") { if (p.kind !== "newsletter") throw new HttpError(400, "Only newsletters can be emailed."); await brevo(p, admin.email, null, true); return reply(200, { to: admin.email }); }
    if (action === "email_send") return reply(200, await sendNewsletter(p));
    throw new HttpError(400, "Unknown action.");
  } catch (e: any) {
    const status = e instanceof HttpError ? e.status : 500;
    console.error("posts:", status, e?.message);   // message only: never tokens, keys or email lists
    return reply(status, { error: e?.message || "Something went wrong." });
  }
}
if ((globalThis as any).Deno?.serve) (globalThis as any).Deno.serve(handler);
