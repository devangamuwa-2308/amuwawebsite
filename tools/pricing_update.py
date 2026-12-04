#!/usr/bin/env python3
"""Apply the 2026 customer price list (from the six PDFs) to pricing.html.

Only customer (MRP) prices are used. Business-associate prices, margins and
targets from the PDFs are intentionally NOT published.
Idempotent: always starts from pricing.html as it currently is and replaces
whole sections by id, so running it twice gives the same result.
"""
import html, json, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
P = ROOT / "pricing.html"
h = P.read_text(encoding="utf8")

CHECK = '<svg class="i i-sm" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>'
ARROW = '<svg class="i i-sm" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M12 5l7 7-7 7"/></svg>'
STEPS = ('<p class="ps-h2">How to get started</p><ol class="ps-steps"><li><b>Book a free demo</b><small>See it working for your business</small></li>'
         '<li><b>We set it up for you</b><small>Our team handles the setup</small></li>'
         '<li><b>Go live with our support</b><small>Help on phone, WhatsApp and email</small></li></ol>')


def esc(s):
    return html.escape(s, quote=True)


def attr_json(obj):
    return esc(json.dumps(obj, ensure_ascii=True))


def get_section(sid):
    m = re.search(r'<section class="pr-svc[^"]*" id="%s"' % re.escape(sid), h)
    if not m:
        sys.exit("section not found: " + sid)
    end = h.index("</section>", m.start()) + len("</section>")
    return m.start(), end


def parts(sid):
    a, b = get_section(sid)
    s = h[a:b]
    open_tag = re.match(r"<section[^>]*>", s).group(0)
    head = re.search(r'<div class="pr-head">.*?</a></div>', s, re.S).group(0)
    return open_tag, head


def set_class(open_tag, cls):
    return re.sub(r'class="[^"]*"', 'class="%s"' % cls, open_tag, count=1)


def single(sid, *, plan, pay, mid_label, mid, bill, caption, badge, price, unit, feats,
           new_title=None, new_sub=None, cta="Get started", quote=False, from_prefix=False):
    open_tag, head = parts(sid)
    open_tag = set_class(open_tag, "pr-svc one")
    if new_title:
        head = re.sub(r"(<h3 id=\"%s-h\">).*?(</h3>)" % sid, lambda m: m.group(1) + new_title + m.group(2), head)
    if new_sub:
        head = re.sub(r"(</h3><p>).*?(</p>)", lambda m: m.group(1) + new_sub + m.group(2), head, count=1)
    one = {"plan": plan, "pay": pay, "month": mid, "bill": bill}
    side = attr_json({"m": one, "6": one, "12": one})
    zone = attr_json({k: {"c": caption} for k in ("m", "6", "12")})
    pre = '<span class="pr-from">From</span> ' if from_prefix else ""
    cls = "pr-card pr-quote" if quote else "pr-card"
    lis = "".join("<li>%s%s</li>" % (CHECK, f) for f in feats)
    return (
        f'{open_tag}{head}'
        f'<div class="pr-side" data-plan-side=\'{side}\'><div class="ps-sum"><p class="ps-h">Your plan at a glance</p><dl>'
        f'<div><dt>Plan</dt><dd data-k="plan">{plan}</dd></div><div><dt>You pay</dt><dd data-k="pay">{pay}</dd></div>'
        f'<div><dt>{mid_label}</dt><dd data-k="month">{mid}</dd></div><div><dt>Billed</dt><dd data-k="bill">{bill}</dd></div></dl></div>'
        f'{STEPS}</div>'
        f'<div class="pl-zone pl-fixed" data-plans=\'{zone}\'><p class="pl-cap" aria-live="polite">{caption}</p>'
        f'<div class="pr-cards n1"><article class="{cls}"><span class="pr-badge{" pr-hl" if quote else ""}">{badge}</span>'
        f'<p class="pr-price">{pre}{price}</p><p class="pr-unit{" pr-hl-note" if quote else ""}">{unit}</p><ul class="pr-feats">{lis}</ul></article></div></div>'
        f'<a class="btn btn-red pr-cta" href="index.html#contact">{cta} {ARROW}</a></section>'
    )


def tiers(sid, cards, note, new_title=None, new_sub=None):
    open_tag, head = parts(sid)
    open_tag = set_class(open_tag, "pr-svc one awp-svc")
    if new_title:
        head = re.sub(r"(<h3 id=\"%s-h\">).*?(</h3>)" % sid, lambda m: m.group(1) + new_title + m.group(2), head)
    if new_sub:
        head = re.sub(r"(</h3><p>).*?(</p>)", lambda m: m.group(1) + new_sub + m.group(2), head, count=1)
    out = [open_tag, head, '<div class="awp">']
    for c in cards:
        lis = "".join('<li class="no">%s</li>' % t if no else "<li>%s</li>" % t for t, no in c["feats"])
        pop = ' awp-pop' if c.get("pop") else ""
        badge = '<span class="awp-badge">%s</span>' % c["pop"] if c.get("pop") else ""
        cta = '<a class="awp-cta" href="index.html#contact">%s</a>' % c["cta"] if c.get("cta") else ""
        out.append(
            f'<article class="awp-card{pop}">{badge}<h3>{c["name"]}</h3><p class="awp-for">{c["tag"]}</p>'
            f'<p class="awp-why">{c["why"]}</p><p class="awp-price">{c["price"]}</p><p class="awp-once">{c["once"]}</p>'
            f'<ul class="awp-list">{lis}</ul>{cta}</article>')
    out.append(f'</div><p class="awp-note">{note}</p></section>')
    return "".join(out)


def f(items, no=()):
    return [(t, t in no) for t in items]


NEW = {}

# ---------------- AIQR: 3 yearly plans ----------------
NEW["aiqr"] = tiers("aiqr", [
    dict(name="Basic", tag="Customer data + WhatsApp",
         why="For a small shop starting with customer data and WhatsApp.",
         price="₹5,000", once="Per year · up to 15 days free trial",
         feats=f(["Coupon codes and Spin the Wheel", "Up to 100 customers", "5,000 WhatsApp messages",
                  "Limited links (Instagram, website, WhatsApp)", "Meta-verified WhatsApp", "WebTara website", "Loyalty points"],
                 no=("Meta-verified WhatsApp", "WebTara website", "Loyalty points")),
         cta="Start free trial"),
    dict(name="Startup", tag="Verified WhatsApp brand",
         why="For a growing business that wants a verified WhatsApp brand.",
         price="₹10,000", once="Per year · up to 15 days free trial",
         feats=f(["Coupon codes and Spin the Wheel", "Unlimited scans", "Meta-verified WhatsApp", "5,000 WhatsApp messages",
                  "Client dashboard", "15 links on your QR page", "Customer support and training"]),
         cta="Start free trial"),
    dict(name="Enterprise combo", tag="AIQR + WebTara", pop="Best value",
         why="Everything in Startup, plus your AI website.",
         price="₹25,000", once="Per year · up to 15 days free trial",
         feats=f(["Coupon codes and Spin the Wheel", "Unlimited scans", "Meta-verified WhatsApp", "10,000 WhatsApp messages",
                  "Client dashboard and 15 links", "Customer support and training", "Domain + hosting",
                  "24x7 AI sales agent", "Appointment booking", "SEO, AEO and GEO friendly website", "Industry-wise theme"]),
         cta="Start free trial"),
], 'One QR code at your counter saves every customer to your database and sends WhatsApp triggers through the WhatsApp API. '
   'Want call tracking too? <a href="index.html#contact">Add CrocoDial for ₹3,000 setup</a>.',
   new_sub="One QR. Every customer saved.")

# ---------------- WebTara (the AI Website product) ----------------
NEW["ai-website"] = single(
    "ai-website", plan="Add-on to any plan", pay="₹10,000", mid_label="Includes",
    mid="AI website + 24x7 AI sales agent", bill="Confirmed in your quote",
    caption="WebTara add-on: ₹10,000. Also included in the Enterprise combo.",
    badge="Add-on", price="₹10,000", unit="WebTara add-on",
    feats=["AI-built website with your business info", "24x7 AI sales agent on your site",
           "SEO, AEO and GEO friendly", "Get found on Google and Google Business Profile"],
    new_title="WebTara", new_sub="An AI-built website with a 24x7 AI sales agent.")

# ---------------- AI CRM: custom, from ₹10,000 ----------------
NEW["ai-crm"] = single(
    "ai-crm", plan="Custom plan", pay="From ₹10,000", mid_label="Details", mid="Built around your business",
    bill="As agreed", caption="Custom price for your business, starting from ₹10,000.",
    badge="Custom plan", price="₹10,000", unit="Starting price · Final price is custom as per your business and industry",
    feats=["We study how your business works and build a custom CRM module",
           "Track employees, accounts and billing", "Order management and service records",
           "Reminders such as Bhishi and car washing"],
    cta="Get your custom quote", quote=True, from_prefix=True)

# ---------------- CrocoDial: ₹3,000 setup ----------------
NEW["crocodial"] = single(
    "crocodial", plan="Add-on (setup)", pay="₹3,000 setup", mid_label="Includes", mid="Business call dialer",
    bill="At setup", caption="CrocoDial call dialer: ₹3,000 setup.",
    badge="Setup", price="₹3,000", unit="One-time setup",
    feats=["Call dialer for your business number", "Track every business call so no enquiry is missed",
           "Pairs with Appointo and the Enterprise combo"])

# ---------------- Appointo: ₹10,000 add-on ----------------
NEW["appointo"] = single(
    "appointo", plan="Add-on to any plan", pay="₹10,000", mid_label="Includes",
    mid="Calls and appointments", bill="Confirmed in your quote",
    caption="Appointo add-on: ₹10,000.",
    badge="Add-on", price="₹10,000", unit="Appointo add-on",
    feats=["AI appointment system, online and offline", "Track incoming call enquiries",
           "Appointment schedules sent automatically", "Works with the CrocoDial call dialer"])

# ---------------- Social Media: AI Video + 2 monthly plans ----------------
NEW["social-media-marketing"] = tiers("social-media-marketing", [
    dict(name="AI Video", tag="One video for your offer",
         why="An AI video made around your offer, ready to post.",
         price="₹2,000", once="Per video",
         feats=f(["AI video up to 1 minute", "Your offers shown with 3D effects"]), cta="Get an AI Video"),
    dict(name="Startup Social Media", tag="Posting every day",
         why="Amuwa runs your Facebook and Instagram every day.",
         price="₹10,000", once="Per month",
         feats=f(["10 AI videos every month", "Everyday Facebook and Instagram posting"]), cta="Get Startup Social"),
    dict(name="Advance Social Media", tag="More videos + a website",
         why="More videos every month, with your WebTara website included.",
         price="₹25,000", once="Per month",
         feats=f(["15 AI videos every month", "Everyday Facebook and Instagram posting", "WebTara website included"]),
         cta="Get Advance Social"),
], 'Not sure which one fits? <a href="index.html#contact">Talk to our team</a>.',
   new_title="Social Media & AI Video", new_sub="Stay in front of your customers, every day.")

# ---------------- Meta Ads: 3 campaigns ----------------
NEW["meta-ads"] = tiers("meta-ads", [
    dict(name="Awareness", tag="Get seen locally",
         why="For businesses that want people in their area to know them.",
         price="₹10,000", once="Per campaign",
         feats=f(["Awareness campaign", "Up to 10,000 reach in the local area", "1-minute AI video free"]),
         cta=None),
    dict(name="Leads", tag="Get enquiries",
         why="For businesses that want enquiries and phone calls.",
         price="₹25,000", once="Per campaign",
         feats=f(["Leads campaign", "Up to 100 leads*", "2 AI videos + creatives"]), cta=None),
    dict(name="Sales", tag="Get orders",
         why="For businesses that want orders and payments.",
         price="₹50,000", once="Per campaign",
         feats=f(["Sales campaign", "Up to 100 sales*", "2 AI videos + creatives", "Landing and sales page free"]),
         cta="Start Sales"),
], "*Depends on the client's product and service. "
   'Not sure which goal fits? <a href="index.html#contact">Talk to our team</a>.')

# apply section replacements (from the end so offsets stay valid)
spans = sorted(((get_section(k), k) for k in NEW), reverse=True)
for (a, b), k in spans:
    h = h[:a] + NEW[k] + h[b:]

# ---------------- meta, hero ----------------
DESC = ("Amuwa pricing: AIQR from ₹5,000 a year, WebTara and Appointo add-ons at ₹10,000, "
        "Meta Ads from ₹10,000, WhatsApp API from ₹2,000 a month, AI Calling and more.")
h = re.sub(r'(<meta (?:name="description"|property="og:description"|name="twitter:description") content=")[^"]*(")',
           lambda m: m.group(1) + DESC + m.group(2), h)
h = h.replace("Plans for WhatsApp, Meta Ads, AI Calling, AIQR, Appointo and more.",
              "Plans for AIQR, WebTara, Appointo, AI CRM, Social Media, Meta Ads, WhatsApp, AI Calling and more.")

# ---------------- structured data ----------------
def org():
    return {"@type": "Organization", "name": "Amuwa Corporation", "url": "https://amuwa.com/"}


def svc(name, url, desc, offers):
    return {"@type": "Service", "name": name, "url": "https://amuwa.com/" + url, "description": desc,
            "provider": org(), "areaServed": {"@type": "Country", "name": "India"},
            "offers": [{"@type": "Offer", "price": str(p), "priceCurrency": "INR", "description": d,
                        "availability": "https://schema.org/InStock"} for p, d in offers]}


LD = re.compile(r'(<script type="application/ld\+json"[^>]*>)(.*?)(</script>)', re.S)
blocks = LD.findall(h)
new_items = {
    "AIQR": svc("AIQR", "aiqr.html", "Smart QR system that saves every customer and sends WhatsApp triggers. Up to 15 days free trial.",
                [(5000, "Basic plan, per year"), (10000, "Startup plan, per year"), (25000, "Enterprise combo (AIQR + WebTara), per year")]),
    "WebTara": svc("WebTara", "ai-website.html", "AI-built website with a 24x7 AI sales agent, SEO, AEO and GEO friendly.",
                   [(10000, "Add-on price")]),
    "AI CRM": svc("AI CRM", "ai-crm.html", "Custom CRM built around your business.", [(10000, "Custom price, starting from")]),
    "CrocoDial": svc("CrocoDial", "crocodial.html", "Call dialer that tracks every business call.", [(3000, "Setup fee")]),
    "Appointo": svc("Appointo", "appointo.html", "Call and appointment management for service businesses.", [(10000, "Add-on price")]),
    "Social Media & AI Video": svc("Social Media & AI Video", "social-media-marketing.html",
                                  "AI videos and everyday Facebook and Instagram posting.",
                                  [(2000, "AI Video, per video"), (10000, "Startup Social Media, per month"), (25000, "Advance Social Media, per month")]),
    "Meta Ads": svc("Meta Ads", "meta-ads.html", "Facebook and Instagram campaigns for awareness, leads or sales.",
                    [(10000, "Awareness campaign"), (25000, "Leads campaign"), (50000, "Sales campaign")]),
}
order = ["WhatsApp Business API", "RCS Messaging", "Meta Verification & Blue Tick", "AI Calling", "AIQR", "WebTara",
         "AI CRM", "CrocoDial", "Appointo", "Business Automation", "Social Media & AI Video", "Meta Ads"]


def fix_ld(m):
    data = json.loads(m.group(2))
    if isinstance(data, dict) and data.get("@type") == "ItemList":
        old = {i["item"]["name"]: i["item"] for i in data["itemListElement"]}
        items = []
        for n in order:
            items.append(new_items.get(n) or old[n])
        data["itemListElement"] = [{"@type": "ListItem", "position": i + 1, "item": it} for i, it in enumerate(items)]
        return m.group(1) + json.dumps(data) + m.group(3)
    return m.group(0)


h = LD.sub(fix_ld, h)

# ---------------- FAQ (visible text + FAQPage JSON must match) ----------------
FAQ_NEW = {
    "Do you offer 6-month and 12-month plans?":
        "Yes, for monthly services such as the WhatsApp API and AI Calling. Choose the plan in each service's switcher to see its price.",
    "Which services have a one-time or yearly price?":
        "AIQR is a yearly plan: Basic ₹5,000, Startup ₹10,000 and the Enterprise combo (AIQR + WebTara) ₹25,000 a year, each with up to 15 days free trial. "
        "RCS Messaging (₹8,000) is also yearly. Meta Verification &amp; Blue Tick is a one-time payment of ₹35,000, and Business Automation starts from a one-time setup of ₹5,000. "
        "WebTara and Appointo are ₹10,000 add-ons, and CrocoDial is a ₹3,000 setup add-on.",
    "Can I get a custom plan?":
        "Yes. AI CRM is priced to your business and starts from ₹10,000, Ad Content Shoot is priced to your needs, and enterprise WhatsApp plans are available on request.",
}
FAQ_ADD = ("How much do Social Media and Meta Ads cost?",
           "AI Video is ₹2,000 per video. Startup Social Media is ₹10,000 a month and Advance Social Media is ₹25,000 a month. "
           "Meta Ads campaigns are ₹10,000 for Awareness, ₹25,000 for Leads and ₹50,000 for Sales.")

for q, a in FAQ_NEW.items():
    pat = re.compile(r"(%s</span>.*?</summary>\s*<p>)(.*?)(</p>)" % re.escape(q), re.S)
    h, n = pat.subn(lambda m: m.group(1) + a + m.group(3), h, count=1)
    if n != 1:
        sys.exit("faq not found: " + q)

if FAQ_ADD[0] not in h:
    tail = "</details>\n        </div>\n      </div>\n    </section>"
    block = ('</details>\n          <details class="fq">\n            <summary><span><em>Social &amp; Ads</em>%s</span>'
             '<svg class="i i-sm" viewBox="0 0 24 24" aria-hidden="true">\n                <path d="M12 5v14M5 12h14" />\n              </svg></summary>\n'
             '            <p>%s</p>\n          </details>\n        </div>\n      </div>\n    </section>') % FAQ_ADD
    if h.count(tail) != 1:
        sys.exit("faq tail not found")
    h = h.replace(tail, block)


def fix_faq(m):
    data = json.loads(m.group(2))
    if isinstance(data, list) and data and data[0].get("@type") == "FAQPage":
        ents = data[0]["mainEntity"]
        for e in ents:
            if e["name"] in FAQ_NEW:
                e["acceptedAnswer"]["text"] = FAQ_NEW[e["name"]]
        if not any(e["name"] == FAQ_ADD[0] for e in ents):
            ents.append({"@type": "Question", "name": FAQ_ADD[0],
                         "acceptedAnswer": {"@type": "Answer", "text": FAQ_ADD[1]}})
        return m.group(1) + json.dumps(data) + m.group(3)
    return m.group(0)


h = LD.sub(fix_faq, h)
P.write_text(h, encoding="utf8")
print("pricing.html updated")
