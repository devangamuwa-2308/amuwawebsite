"""Builds the pricing page's three runway sections from one list of services and prices.
   Writes js/pricing-runway.js (the interactive sections) and the plain price table inside pricing.html,
   so both always show the same numbers. Run after changing a price:  python3 tools/make_pricing_runway.py
   Then run tools/build.py as usual."""
import html, json, os, re
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

def P(n, p, u, badge=None, hl=False, frm=False, best=False):
    d = {"n": n, "p": p, "u": u}
    if badge: d["badge"] = badge
    if hl: d["hl"] = 1
    if frm: d["from"] = 1
    if best: d["best"] = 1
    return d

SECTIONS = [
 {"id": "channel", "no": "01", "name": "Channel", "col": "#E53935", "title": "Reach customers where they already are", "sub": "WhatsApp, RCS and a verified brand.",
  "items": [
   {"name": "WhatsApp Business API", "anchor": "whatsapp-business-api", "screen": "wa", "tone": "rgba(15,122,108,.24)", "col": "#0F7A6C", "tint": "#E3F3F0", "ic": "chat",
    "tag": "Flexible plans for every business. Official WhatsApp Business API with automation, set up and supported by our team.",
    "plans": [P("Monthly", 2000, "per month · pay month by month", "Monthly"), P("6 Months", 8000, "for 6 months · save ₹4,000"), P("12 Months", 12000, "for 12 months · save ₹12,000", best=True)],
    "inc": ["Official WhatsApp Business API", "Automation built in", "Support on phone, WhatsApp and email", "Enterprise plans available on request"],
    "note": "WhatsApp conversation charges are billed by Meta at Meta's rates.",
    "pins": [[.62, .15, "Verified business name", "Customers see your brand, not a number."], [.40, .37, "Instant auto-replies", "Answers questions even when your team is busy."], [.58, .74, "Buttons and catalogue", "Customers book, buy or talk to the team in one tap."]]},
   {"name": "RCS Messaging", "anchor": "rcs-messaging", "screen": "rcs", "tone": "rgba(3,155,229,.24)", "col": "#0277BD", "tint": "#E6F5FC", "ic": "msg",
    "tag": "Branded, verified rich messages in the SMS inbox.",
    "plans": [P("Yearly plan", 8000, "per year · 1 year of access", "1 year", best=True)],
    "inc": ["Your logo and verified brand name", "Images, carousels and buttons", "Read receipts and delivery reports"], "note": "Billed once a year.",
    "pins": [[.36, .15, "Logo and verified name", "Your brand shows at the top of every message."], [.62, .45, "Rich cards", "Images, offers and carousels, right in Messages."], [.40, .83, "Read receipts", "See who opened your message."]]},
   {"name": "Meta Verification & Blue Tick", "anchor": "meta-verification-blue-tick", "screen": "tick", "tone": "rgba(251,140,0,.24)", "col": "#E67C00", "tint": "#FFF4E6", "ic": "badge",
    "tag": "Verified business, trusted brand.",
    "plans": [P("One-time payment", 35000, "pay once · verification + blue tick application", "One-time", best=True)],
    "inc": ["Meta Business Verification", "Blue tick application handled for you", "Final approval is Meta's decision"], "note": "One-time payment.",
    "pins": [[.60, .33, "The blue tick", "Shows customers you are the real business."], [.38, .60, "We do the paperwork", "Verification and application handled for you."], [.62, .80, "Meta decides", "Approval is Meta's final decision."]]},
 ]},
 {"id": "ai-system", "no": "02", "name": "AI System", "col": "#039BE5", "title": "Automate replies, calls, bookings and follow-ups", "sub": "Seven AI tools that keep working when your team is busy.",
  "items": [
   {"name": "AI Calling", "anchor": "ai-calling", "screen": "call", "tone": "rgba(46,158,107,.26)", "col": "#1F7A4F", "tint": "#E7F6EE", "ic": "phone",
    "tag": "Smart calls. Real results. All Indian languages.",
    "plans": [P("Monthly plan", 8000, "per month · unlimited call handling", "Monthly plan", best=True), P("One-time setup", 10000, "once, to start · tailored to your business", "Setup")],
    "inc": ["AI Calling platform access", "All Indian languages", "Reports and analytics", "Priority support"],
    "note": "Call charges: ₹5 per minute, pay only for what you use. Setup is ₹10,000 once.",
    "pins": [[.62, .27, "Calls every new enquiry", "Your AI agent calls in seconds, day or night."], [.38, .49, "Speaks their language", "Hindi, Marathi, English, Tamil and more."], [.60, .66, "Saves the summary", "Each call's result goes straight to your CRM."]]},
   {"name": "AIQR", "anchor": "aiqr", "soon": "Launching soon", "screen": "aiqr", "tone": "rgba(59,91,196,.26)", "col": "#3B5BC4", "tint": "#EEF1FA", "ic": "qr",
    "tag": "One QR. Every customer saved. Up to 15 days free trial on every plan.",
    "plans": [P("Basic", 5000, "per year · up to 100 customers"), P("Startup", 10000, "per year · unlimited scans, Meta-verified WhatsApp", best=True), P("Enterprise combo", 25000, "per year · AIQR + WebTara website", "Best value", hl=True)],
    "inc": ["Coupon codes and Spin the Wheel", "5,000 to 10,000 WhatsApp messages", "Client dashboard and links", "Up to 15 days free trial"],
    "note": "Yearly plans. Want call tracking too? Add CrocoDial for ₹3,000 setup.",
    "pins": [[.62, .30, "One QR at your counter", "Customers scan with their phone camera."], [.38, .62, "Spin the wheel", "A fun coupon arrives on WhatsApp."], [.60, .79, "Every customer saved", "Names and numbers build your own list."]]},
   {"name": "AI Website (WebTara)", "anchor": "ai-website", "soon": "Coming soon", "screen": "web", "tone": "rgba(216,27,96,.18)", "col": "#C2185B", "tint": "#FCE8F0", "ic": "globe",
    "tag": "An AI-built website with a 24x7 AI sales agent.",
    "plans": [P("WebTara add-on", 10000, "add-on · also in the AIQR Enterprise combo", "Add-on", best=True)],
    "inc": ["AI-built website with your business info", "24x7 AI sales agent on your site", "SEO, AEO and GEO friendly", "Get found on Google and Google Business Profile"], "note": "Add-on to any plan.",
    "pins": [[.40, .30, "Your own website", "Built for you with your business details."], [.62, .50, "Orders on WhatsApp", "Visitors message you in one tap."], [.58, .86, "24x7 AI sales agent", "Answers visitors even at midnight."]]},
   {"name": "AI CRM", "anchor": "ai-crm", "screen": "crm", "tone": "rgba(109,63,208,.22)", "col": "#6D3FD0", "tint": "#F2EEFC", "ic": "users",
    "tag": "Smarter relationships. Better business.",
    "plans": [P("Custom plan", 10000, "starting price", "Custom plan", hl=True, frm=True, best=True)],
    "hlnote": "Starting price · Final price is custom as per your business and industry",
    "inc": ["We study how your business works and build a custom CRM module", "Track employees, accounts and billing", "Order management and service records", "Reminders such as Bhishi and car washing"],
    "note": "Custom price for your business, starting from ₹10,000.",
    "pins": [[.38, .22, "Today at a glance", "New leads and follow-ups due."], [.62, .46, "Your sales pipeline", "See where every lead stands."], [.40, .80, "Automatic reminders", "Bhishi, service and payment reminders go out by themselves."]]},
   {"name": "CrocoDial", "anchor": "crocodial", "screen": "dial", "tone": "rgba(229,57,53,.20)", "col": "#C62828", "tint": "#FDECEC", "ic": "dial",
    "tag": "Simplify. Automate. Grow.",
    "plans": [P("Call dialer setup", 3000, "one-time setup · for your business number", "Setup", best=True)],
    "inc": ["Call dialer for your business number", "Track every business call so no enquiry is missed", "Pairs with Appointo and the Enterprise combo"], "note": "One-time setup add-on.",
    "pins": [[.40, .23, "Every call logged", "Incoming, outgoing and missed calls in one place."], [.62, .44, "Missed calls called back", "No enquiry slips through."], [.40, .82, "Daily numbers", "See calls tracked and missed today."]]},
   {"name": "Appointo", "anchor": "appointo", "screen": "appt", "tone": "rgba(216,27,96,.20)", "col": "#C2185B", "tint": "#FCE8F0", "ic": "cal",
    "tag": "Smart scheduling. Seamless appointments.",
    "plans": [P("Appointo add-on", 10000, "add-on · calls and appointments", "Add-on", best=True)],
    "inc": ["AI appointment system, online and offline", "Track incoming call enquiries", "Appointment schedules sent automatically", "Works with the CrocoDial call dialer"], "note": "Add-on to any plan.",
    "pins": [[.62, .33, "Pick a slot", "Customers book a free time in seconds."], [.38, .56, "Instant confirmation", "Booking confirmed straight away."], [.60, .73, "Automatic reminders", "Sent on WhatsApp before the visit."]]},
   {"name": "Business Automation", "anchor": "business-automation", "screen": "auto", "tone": "rgba(216,27,96,.18)", "col": "#AD1457", "tint": "#FCE8F0", "ic": "bolt",
    "tag": "Automate. Streamline. Grow.",
    "plans": [P("Basic plan", 5000, "one-time setup · depends on your business requirements", "Basic plan", frm=True, best=True)],
    "inc": ["Task automation", "Workflow optimization", "Insights and reporting"], "note": "Starts from a one-time setup of ₹5,000.",
    "pins": [[.62, .24, "Starts by itself", "A new enquiry triggers the workflow."], [.38, .52, "Steps run in order", "Save, reply, assign, with no manual work."], [.60, .86, "Report at the end", "Your daily summary, automatically."]]},
 ]},
 {"id": "social-media", "no": "03", "name": "Social Media", "col": "#D81B60", "title": "Content and credibility that build trust", "sub": "Videos, daily posting, shoots and ads.",
  "items": [
   {"name": "AI Video", "anchor": "ai-video", "screen": "vid", "tone": "rgba(59,91,196,.24)", "col": "#3B5BC4", "tint": "#EEF1FA", "ic": "video",
    "tag": "One AI video made around your offer, ready to post.",
    "plans": [P("One video for your offer", 2000, "per video · up to 1 minute", best=True)],
    "inc": ["AI video up to 1 minute", "Your offers shown with 3D effects"], "note": "Priced per video.",
    "pins": [[.40, .22, "Up to 1 minute", "Short and ready for Reels and Status."], [.62, .46, "Your offer in 3D", "Eye-catching product and offer visuals."], [.38, .86, "Ready to post", "Share it anywhere straight away."]]},
   {"name": "Social Media Marketing", "anchor": "social-media-marketing", "screen": "soc", "tone": "rgba(109,63,208,.22)", "col": "#6D3FD0", "tint": "#F2EEFC", "ic": "spark",
    "tag": "Stay in front of your customers, every day. Amuwa runs your Facebook and Instagram.",
    "plans": [P("Startup Social Media", 10000, "per month · 10 AI videos every month", best=True), P("Advance Social Media", 25000, "per month · 15 AI videos + WebTara website")],
    "inc": ["Everyday Facebook and Instagram posting", "10 or 15 AI videos every month", "WebTara website included in Advance"], "note": "Monthly plans. Not sure which fits? Talk to our team.",
    "pins": [[.60, .18, "Facebook + Instagram", "Both pages run for you."], [.40, .40, "Fresh videos every month", "10 or 15 AI videos, depending on plan."], [.62, .76, "Posted every day", "Your brand stays in front of customers."]]},
   {"name": "Ad Content Shoot", "anchor": "ad-content-shoot", "screen": "shoot", "tone": "rgba(201,151,0,.22)", "col": "#A67C00", "tint": "#FFF8DB", "ic": "cam",
    "tag": "Scroll-stopping photos, reels and videos.",
    "plans": [P("Custom quote", None, "priced to your requirements after a free demo", "Custom quote", best=True)],
    "inc": ["Product and brand photography", "Reels and ad videos", "Content made for Meta Ads"], "note": "Priced per shoot after a free demo.",
    "pins": [[.38, .20, "Reels and videos", "Made for Instagram, Facebook and ads."], [.60, .48, "Your product, styled", "Photos that make people stop scrolling."], [.40, .86, "Photo and video", "Both in one shoot."]]},
   {"name": "Meta Ads", "anchor": "meta-ads", "screen": "ads", "tone": "rgba(216,27,96,.20)", "col": "#C2185B", "tint": "#FCE8F0", "ic": "target",
    "tag": "Drive more reach. Generate more leads.",
    "plans": [P("Awareness", 10000, "per campaign · up to 10,000 reach in the local area"), P("Leads", 25000, "per campaign · up to 100 leads*", best=True), P("Sales", 50000, "per campaign · up to 100 sales* + landing and sales page")],
    "inc": ["1-minute AI video free with Awareness", "2 AI videos + creatives with Leads and Sales", "*Depends on the client's product and service"], "note": "Priced per campaign. Not sure which goal fits? Talk to our team.",
    "pins": [[.62, .30, "Ads that start chats", "People message you on WhatsApp straight from the ad."], [.38, .58, "Clear results", "Reach and leads you can count."], [.60, .74, "Three goals", "Awareness, Leads or Sales."]]},
 ]},
]

def inr(n): return "₹{:,}".format(n).replace(",", "X").replace("X", ",") if n < 100000 else "₹" + format(n, ",")

def price_txt(p):
    if p["p"] is None: return "Custom quote"
    s = "₹" + f"{p['p']:,}"
    return ("From " if p.get("from") else "") + s

# --- the plain table (also what search engines and screen readers read) ---
rows = []
for sec in SECTIONS:
    rows.append(f'<tr class="grp"><td colspan="3">{html.escape(sec["name"])}</td></tr>')
    for it in sec["items"]:
        first = True
        for pl in it["plans"]:
            rows.append("<tr>" + (f'<th scope="row" rowspan="{len(it["plans"])}">{html.escape(it["name"])}' + (f' <span class="soon-tag">{it["soon"]}</span>' if it.get("soon") else "") + "</th>" if first else "")
                        + f"<td>{html.escape(pl['n'])}" + (f' <span class="pbadge-s">{html.escape(pl["badge"])}</span>' if pl.get("badge") and pl.get("hl") else "") + f"</td><td><b>{price_txt(pl)}</b> {html.escape(pl['u'])}</td></tr>")
            first = False
        if it["name"] == "AI Calling":
            rows.append('<tr><th scope="row">AI Calling call charges</th><td>Pay only for what you use</td><td><b>₹5</b> per minute</td></tr>')
table = ('<details class="prw-list"><summary>See all prices as a list</summary><table><caption class="sr-only">All Amuwa prices</caption>'
         '<thead><tr><th scope="col">Service</th><th scope="col">Plan</th><th scope="col">Price</th></tr></thead><tbody>' + "".join(rows) + "</tbody></table></details>")

screens = open(os.path.join(ROOT, "tools", "pricing-runway-screens.js"), encoding="utf-8").read()
engine = open(os.path.join(ROOT, "tools", "pricing-runway-engine.js"), encoding="utf-8").read()
data = "var SECTIONS=" + json.dumps(SECTIONS, ensure_ascii=False, separators=(",", ":")) + ";\n"
open(os.path.join(ROOT, "js", "pricing-runway.js"), "w", encoding="utf-8").write(
    "/* Pricing page runway sections. Built by tools/make_pricing_runway.py: edit prices there, not here. */\n(function(){\n\"use strict\";\n" + screens + data + engine + "\n})();\n")

p = os.path.join(ROOT, "pricing.html")
s = open(p, encoding="utf-8").read()
s, n = re.subn(r'<details class="prw-list">.*?</details>', table, s, flags=re.S)
if n != 1: raise SystemExit("pricing.html: price table placeholder not found")
open(p, "w", encoding="utf-8").write(s)
print("pricing-runway.js and the price table written:", sum(len(x["items"]) for x in SECTIONS), "services")
