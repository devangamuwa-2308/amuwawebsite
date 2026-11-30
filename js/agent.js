/* Comet, Amuwa's AI assistant (Demo 2). Answers from a built-in knowledge base, speaks replies, listens to voice questions. */
(function () {
  "use strict";
  var PHONE = "+91 99307 60924", TEL = "+919930760924", MAIL = "ceo@amuwa.com", WA = "https://wa.me/917039085118?text=Namaste";
  /* the Amuwa logo from the page header (works for linked files and for bundled data-URI images) */
  var LOGO = (document.querySelector(".nav .logo img") || document.querySelector(".logo img") || {}).src || "assets/img/logo-mark-spin.webp";
  var ICON = {
    x: '<path d="M18 6 6 18M6 6l12 12"/>', send: '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
    mic: '<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M19 10v2a7 7 0 0 1-14 0v-2M12 19v3"/>',
    vol: '<path d="M11 5 6 9H2v6h4l5 4V5Z"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07M19.07 4.93a10 10 0 0 1 0 14.14"/>',
    mute: '<path d="M11 5 6 9H2v6h4l5 4V5Z"/><path d="m22 9-6 6M16 9l6 6"/>',
    mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>',
    phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/>', wa: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>'
  };
  function ic(n) { return '<svg class="i" viewBox="0 0 24 24" aria-hidden="true">' + ICON[n] + "</svg>"; }

  /* ---------- knowledge base (from the Amuwa induction, website and product pages) ---------- */
  var BASE = document.querySelector("[data-view]") ? "#/" : "";
  function link(slug) { return BASE === "#/" ? "#/" + slug : BASE + slug + ".html"; }
  var DEMO = { href: BASE === "#/" ? "#/home/contact" : (/(^|\/)(index\.html)?$/.test(location.pathname) ? "#contact" : "index.html#contact"), label: "Book a free demo" };
  var SUGGEST = ["What services do you offer?", "I have a real estate business. How can Amuwa help?", "What is AIQR?", "Can AI Calling speak Hindi and Marathi?", "How much does it cost?", "How do I book a free demo?"];

  /* industries: how Amuwa helps each one */
  var IND = [
    { n: "real estate", slug: "real-estate", k: ["real estate", "realestate", "property", "properties", "builder", "developer", "flat", "flats", "apartment", "bhk", "plot", "villa", "broker", "channel partner", "site visit", "project launch", "construction"],
      a: "Here's how Amuwa can help your real estate business sell more:\n• Reply to every buyer on WhatsApp instantly, even at night and on Sundays.\n• Put a QR code (AIQR) on your hoardings and brochures. Buyers scan it and get the brochure, floor plan and location on WhatsApp.\n• Get more enquiries with Facebook and Instagram ads.\n• Our AI calls every new enquiry back in seconds, in Hindi, Marathi or English.\n• Book site visits automatically and send reminders, so buyers don't miss them.\n• Keep every lead in one place and follow up automatically, so no buyer is forgotten.",
      f: ["How does AIQR work on hoardings?", "Can AI Calling follow up my property leads?", "How much does it cost?"] },
    { n: "education", slug: "education", k: ["education", "school", "college", "coaching", "classes", "institute", "academy", "university", "students", "admission", "admissions", "tuition", "training institute"],
      a: "Here's how Amuwa can help your institute get more admissions:\n• Answer students' and parents' questions on WhatsApp instantly, 24/7.\n• Our AI calls back every enquiry in seconds and books a counselling session.\n• Get more admission enquiries with Facebook and Instagram ads.\n• Send fee reminders, class timings and exam updates automatically.\n• Keep every student enquiry in one place until they join.",
      f: ["Can AI Calling call back admission enquiries?", "What is WhatsApp Business API?", "How much does it cost?"] },
    { n: "jewellery", slug: "jewellery", k: ["jewellery", "jewelry", "jeweller", "jeweler", "gold", "diamond", "silver", "ornament", "bridal"],
      a: "Here's how Amuwa can help your jewellery business grow:\n• Reply to every customer on WhatsApp instantly, even at night.\n• Send new designs and today's gold rate to your customers on WhatsApp.\n• Remind customers about gold schemes and EMIs automatically.\n• Bring new customers with Facebook and Instagram ads.\n• Let customers book a showroom visit, with automatic reminders.\n• Keep every enquiry in one place, so you never miss a sale.",
      f: ["How do WhatsApp catalogues work?", "What is Appointo?", "How do I book a free demo?"] },
    { n: "fashion and retail", slug: "fashion-retail", k: ["fashion", "clothing", "apparel", "garment", "boutique", "retail", "store", "shop", "showroom", "footwear", "saree"],
      a: "Here's how Amuwa can help your store sell more:\n• Send new arrivals, sale alerts and festive offers to your customers on WhatsApp.\n• Reply to product and size questions instantly, 24/7.\n• Bring more shoppers with Facebook and Instagram ads.\n• Put a QR code (AIQR) at your billing counter, so every visitor joins your WhatsApp list.\n• Send birthday offers and bring back old customers automatically.",
      f: ["What is RCS Messaging?", "What is AIQR?", "How much does it cost?"] },
    { n: "healthcare", slug: "healthcare-clinics", k: ["clinic", "hospital", "doctor", "dental", "dentist", "healthcare", "health care", "diagnostic", "lab", "physio", "patients", "pharmacy", "medical"],
      a: "Here's how Amuwa can help your clinic or hospital:\n• Patients can book appointments online any time, with automatic WhatsApp reminders, so fewer patients miss them.\n• Our AI answers phone calls and books appointments in the patient's language.\n• Send reports and follow-up reminders on WhatsApp.\n• Answer common questions (timings, doctors, fees) automatically.\n• Keep every patient enquiry in one place.",
      f: ["What is Appointo?", "Can AI Calling book appointments?", "How do I book a free demo?"] },
    { n: "hotels and hospitality", slug: "hotels-hospitality", k: ["hotel", "resort", "hospitality", "homestay", "guest house", "banquet", "villa stay"],
      a: "Here's how Amuwa can help your hotel get more bookings:\n• Reply to room and table enquiries on WhatsApp instantly, 24/7.\n• Confirm bookings and send check-in details automatically.\n• Put a QR code (AIQR) in rooms for the menu, room service and requests.\n• Ask guests for reviews after their stay, and send offers to bring them back.\n• Fill rooms in the off-season with Facebook and Instagram ads.",
      f: ["What is AIQR?", "Can you run Meta Ads for my hotel?", "How much does it cost?"] },
    { n: "restaurants", slug: "restaurants", k: ["restaurant", "cafe", "café", "food", "bakery", "cloud kitchen", "dhaba", "catering"],
      a: "Here's how Amuwa can help your restaurant get more customers:\n• Take orders and table bookings on WhatsApp automatically.\n• Put a QR code (AIQR) on tables for the menu, offers and feedback.\n• Send offers to regular customers and bring back those who haven't visited in a while.\n• Collect reviews after every visit.\n• Promote new dishes and events with Instagram and Facebook ads.",
      f: ["What is AIQR?", "What is WhatsApp Business API?", "How much does it cost?"] },
    { n: "e-commerce", slug: "retail-ecommerce", k: ["ecommerce", "e-commerce", "online store", "d2c", "shopify", "woocommerce", "online shop", "orders", "cart"],
      a: "Here's how Amuwa can help your online store sell more:\n• Send order confirmations and delivery updates on WhatsApp automatically.\n• Remind customers who left items in their cart, so more of them complete the order.\n• Show your products and take orders inside WhatsApp.\n• Answer order and return questions instantly, 24/7.\n• Promote sales and new launches with ads and WhatsApp messages.",
      f: ["What is WhatsApp Business API?", "Can the AI answer order questions?", "How much does it cost?"] },
    { n: "beauty and wellness", slug: "beauty-wellness", k: ["salon", "spa", "beauty", "parlour", "parlor", "wellness", "gym", "fitness", "yoga", "skin", "makeup"],
      a: "Here's how Amuwa can help your salon, spa or gym grow:\n• Clients can book appointments and classes online, with automatic WhatsApp reminders.\n• Send package, membership-renewal and birthday offers automatically.\n• Bring back clients who haven't visited recently.\n• Show your work on Instagram and attract new clients with ads.",
      f: ["What is Appointo?", "Can you manage our social media?", "How much does it cost?"] },
    { n: "travel and tourism", slug: "travel-tourism", k: ["travel", "tour", "tours", "tourism", "holiday", "trip", "visa", "ticketing", "travel agent"],
      a: "Here's how Amuwa can help your travel business get more bookings:\n• Answer package enquiries on WhatsApp instantly and share itineraries.\n• Our AI calls back every enquiry quickly.\n• Send payment reminders, tickets and trip updates automatically.\n• Get more enquiries for seasonal packages with Facebook and Instagram ads.",
      f: ["Can AI Calling follow up enquiries?", "What is WhatsApp Business API?", "How much does it cost?"] },
    { n: "automobile", slug: "automobile", k: ["automobile", "car", "cars", "bike", "dealership", "dealer", "showroom vehicle", "vehicle", "two wheeler", "service centre", "service center"],
      a: "Here's how Amuwa can help your dealership or service centre:\n• Book test drives and service appointments on WhatsApp, with reminders.\n• Remind customers about service, insurance renewal and offers automatically.\n• Our AI calls back every enquiry quickly.\n• Promote new launches and festive offers with ads.",
      f: ["What is Appointo?", "Can AI Calling follow up enquiries?", "How much does it cost?"] },
    { n: "manufacturing", slug: "manufacturing", k: ["manufacturing", "manufacturer", "factory", "industrial", "b2b", "distributor", "dealer network", "wholesale", "wholesaler", "exporter"],
      a: "Here's how Amuwa can help your manufacturing business:\n• Send price lists, schemes and new product updates to dealers on WhatsApp.\n• Take orders on WhatsApp and share order and dispatch updates.\n• Answer common product questions automatically.\n• Keep every dealer and enquiry in one place.",
      f: ["What is AI CRM?", "What is WhatsApp Business API?", "How much does it cost?"] },
    { n: "professional services", slug: "industries", k: ["ca firm", "ca", "chartered accountant", "accountant", "advocate", "architect", "interior designer", "lawyer", "legal", "consultant", "consultancy", "agency", "insurance", "finance", "loan", "accounting"],
      a: "Here's how Amuwa can help your practice get more clients:\n• Clients can book consultations online, with automatic reminders.\n• Collect documents and share updates on WhatsApp.\n• Follow up every enquiry automatically, so none is forgotten.\n• Build trust with a verified business profile and professional social media.",
      f: ["What is Appointo?", "Can you get us the blue tick?", "How much does it cost?"] }
  ];

  /* topics: products and common questions (keywords with weights) */
  var T = [
    { id: "services", k: { "services": 3, "service": 2, "what do you do": 4, "what do you offer": 4, "offer": 1, "products": 2, "solutions": 2, "kya karte": 3 },
      a: "Amuwa helps businesses get more customers and serve them faster, with:\n• Channels: WhatsApp Business API, RCS Messaging, Meta Ads (Facebook and Instagram).\n• AI system: AIQR, AI Calling (8 Indian languages), AI CRM, AI Website, Appointo booking, CrocoDial call tracking and Business Automation.\n• Social media: social media marketing, ad content shoots, Meta verification and the blue tick.\nTell me your industry and I'll show you how these fit your business.",
      f: ["I have a real estate business. How can Amuwa help?", "What is AIQR?", "How much does it cost?"], l: ["ai-system", "Explore all AI products"] },
    { id: "whatsapp", k: { "whatsapp": 2, "whats app": 2, "business api": 4, "wa api": 4, "team inbox": 3, "shared inbox": 3, "chatbot": 2, "catalogue": 2, "catalog": 2 },
      a: "The WhatsApp Business API is the official, business version of WhatsApp from Meta. With Amuwa you get:\n• An AI chatbot that replies 24/7, in Indian languages.\n• A shared team inbox, so many staff can reply from one number.\n• Broadcasts to customers who opted in, plus product catalogues and quick-reply buttons.\n• The green verified tick (subject to Meta's approval) and automatic follow-ups.\nAs an Official Meta Business Partner, we handle the full setup and verification for you.",
      f: ["Can I use my existing WhatsApp number?", "What are WhatsApp message charges?", "How do I book a free demo?"], l: ["whatsapp-business-api", "WhatsApp Business API"] },
    { id: "existing", k: { "existing number": 5, "existing whatsapp": 7, "existing": 3, "same whatsapp": 6, "old number": 5, "port": 3, "same number": 5, "my number": 3, "current number": 4, "whatsapp business app": 4, "migrate": 3, "difference": 2 },
      a: "Usually yes. Your existing number can move from the WhatsApp Business app to the WhatsApp Business API. After moving, it works through our platform (with team inbox and automation) instead of the phone app. We check your number and guide you through each step before moving it.",
      f: ["What is WhatsApp Business API?", "How long does setup take?"] },
    { id: "wacost", k: { "message charges": 5, "per message": 5, "conversation charge": 5, "meta charges": 5, "whatsapp cost": 5, "whatsapp price": 5, "whatsapp pricing": 5 },
      a: "WhatsApp Business API messages are charged by Meta according to its official rate card, which depends on the message type (for example marketing or utility). Amuwa's platform and setup are quoted separately. In your free demo, we estimate your monthly costs based on how many customers you message.",
      f: ["How much does it cost?", "How do I book a free demo?"] },
    { id: "rcs", k: { "rcs": 5, "rich sms": 4, "rich message": 4, "sms": 2, "messages app": 3 },
      a: "RCS Messaging upgrades plain SMS into rich, branded messages in the phone's own Messages app: your logo and verified name, images, swipeable carousels, buttons and read receipts. It's great for offers, launches, alerts and confirmations.",
      f: ["What is WhatsApp Business API?", "How do I book a free demo?"], l: ["rcs-messaging", "RCS Messaging"] },
    { id: "ads", k: { "meta ads": 5, "facebook ads": 5, "instagram ads": 5, "ads": 3, "advertis": 3, "campaign": 2, "marketing": 1, "more leads": 3, "generate leads": 4, "lead generation": 4, "leads": 2 },
      a: "We run Facebook and Instagram ads end to end: research, targeting, creatives, launch and weekly optimisation. Our click-to-WhatsApp ads start a conversation the moment someone is interested, and every lead is saved to your AI CRM so your team can follow up quickly. We're an Official Meta Business Partner and a Google Partner.",
      f: ["Can you make the ad videos too?", "What is AI CRM?", "How much does it cost?"], l: ["meta-ads", "Meta Ads"] },
    { id: "instagram", k: { "instagram dm": 5, "insta dm": 5, "dm automation": 5, "instagram automation": 5, "instagram": 1, "insta": 1, "comments": 2 },
      a: "Yes, we automate Instagram too. Our AI can reply to Instagram DMs and comment enquiries, share details instantly, and move interested people to WhatsApp or a booking, so no message is left unanswered. We also manage your Instagram content and ads.",
      f: ["Can you manage our social media?", "What are Meta Ads?"] },
    { id: "social", k: { "social media": 5, "smm": 4, "content": 2, "reels": 3, "posts": 2, "followers": 3, "branding": 2, "shoot": 3, "photoshoot": 4, "video shoot": 4, "ad videos": 4, "ad content": 4 },
      a: "We build your brand on social media with a monthly strategy, eye-catching posts, reels and a content calendar. Our ad content shoots create professional photos and videos for your ads and pages. Together with Meta Ads, this brings both trust and enquiries.",
      f: ["What are Meta Ads?", "Can you get us the blue tick?"], l: ["social-media-marketing", "Social Media Marketing"] },
    { id: "verify", k: { "blue tick": 6, "green tick": 6, "verified": 4, "verification": 4, "verify": 3, "badge": 2 },
      a: "We handle Meta Business Verification and apply for the verified badge (the blue tick on Facebook and Instagram, or the verified tick on WhatsApp) on your behalf. The final approval is Meta's decision, based on your brand's public presence, and we prepare everything to give you the best chance.",
      f: ["Are you an official Meta partner?", "How long does setup take?"], l: ["meta-verification-blue-tick", "Meta Verification & Blue Tick"] },
    { id: "aicall", k: { "ai calling": 6, "ai call": 5, "voice agent": 5, "voice ai": 5, "calling": 3, "calls": 2, "call back": 3, "telecalling": 4, "telecaller": 4, "hindi": 2, "marathi": 2, "gujarati": 2, "tamil": 2, "telugu": 2, "bengali": 2, "kannada": 2, "language": 2, "languages": 2 },
      a: "Our AI Calling agent talks to your customers like a trained team member, 24/7. It speaks Hindi, English, Marathi, Gujarati, Tamil, Telugu, Bengali and Kannada. It can:\n• Answer incoming calls and call back new enquiries in seconds.\n• Qualify leads and book or reschedule appointments.\n• Send reminders, and hand over to your team when needed.\n• Save every call summary to your AI CRM.",
      f: ["Can it follow up my leads?", "What is AI CRM?", "How do I book a free demo?"], l: ["ai-calling", "AI Calling"] },
    { id: "aiqr", k: { "aiqr": 6, "ai qr": 6, "qr": 4, "qr code": 5, "scan": 3, "hoarding": 3, "standee": 3, "brochure": 2 },
      a: "AIQR is an Amuwa product that turns a simple QR code into an AI-powered WhatsApp conversation. A customer scans the code (on a hoarding, standee, brochure, table or bill), WhatsApp opens, and our AI greets them, answers questions, shares brochures or menus, captures the lead and can book an appointment. No app download needed, and every scan is tracked.",
      f: ["Where can I use AIQR?", "I have a real estate business. How can Amuwa help?", "How do I book a free demo?"], l: ["aiqr", "AIQR"] },
    { id: "aiqrwhere", k: { "where can i use aiqr": 8, "use aiqr": 6, "aiqr on": 5, "on hoardings": 5 },
      a: "You can place AIQR anywhere customers see your brand: hoardings and site boards, shop counters and standees, brochures and visiting cards, restaurant tables and hotel rooms, product packaging, and events and exhibitions. Each code can have its own tracking, so you know which location brings the most enquiries.",
      f: ["What is AIQR?", "How much does it cost?"], l: ["aiqr", "AIQR"] },
    { id: "crm", k: { "crm": 5, "ai crm": 6, "pipeline": 3, "follow up": 3, "followup": 3, "follow-up": 3, "lead management": 5, "track leads": 5, "manage leads": 5 },
      a: "Our AI CRM puts every lead in one place: from WhatsApp, Meta Ads, Google, your website, AIQR scans and calls. It assigns leads to your team, sends automatic follow-ups and reminders, and shows your whole sales pipeline in one dashboard, so no lead is missed.",
      f: ["Does it work with my website?", "How do I book a free demo?"], l: ["ai-crm", "AI CRM"] },
    { id: "appointo", k: { "appointo": 6, "appointment": 4, "appointments": 4, "booking": 3, "book appointment": 5, "schedule": 3, "slot": 3, "no show": 4, "no-show": 4, "reminder": 2 },
      a: "Appointo is Amuwa's online booking system. Customers book 24/7 from your real-time free slots, get automatic WhatsApp and SMS reminders (which reduce no-shows), and your team manages staff, services and time slots from one dashboard.",
      f: ["Can AI Calling book appointments?", "How do I book a free demo?"], l: ["appointo", "Appointo"] },
    { id: "crocodial", k: { "crocodial": 6, "call tracking": 5, "call recording": 5, "missed call": 4, "call management": 5 },
      a: "CrocoDial is Amuwa's call management platform. It tracks and records every incoming and outgoing call, lets your team add notes and follow-ups, and connects to WhatsApp in one click, so no call or lead slips through.",
      f: ["What is AI CRM?", "What is AI Calling?"], l: ["crocodial", "CrocoDial"] },
    { id: "website", k: { "website": 3, "web site": 3, "landing page": 4, "ai website": 6, "site": 1 },
      a: "Our AI Website service builds fast, mobile-first websites designed to bring enquiries. They come with a website assistant like me, WhatsApp and AIQR connected, enquiry forms that save to your AI CRM, and search basics set up so customers can find you.",
      f: ["Does it work with my CRM?", "How much does it cost?"], l: ["ai-website", "AI Website"] },
    { id: "automation", k: { "automation": 4, "automate": 4, "automatic": 3, "workflow": 4, "save time": 4, "manual work": 4 },
      a: "Automation runs through everything we build. For example: a customer messages you, the AI replies and qualifies them, the lead is saved to the CRM, an appointment is booked, and a WhatsApp reminder goes out, all without your team lifting a finger. Your team steps in only when it matters.",
      f: ["What is AI CRM?", "What is AIQR?"], l: ["business-automation", "Business Automation"] },
    { id: "help", k: { "how can you help": 5, "how will amuwa help": 6, "how amuwa will help": 6, "how can amuwa help": 6, "help my business": 6, "grow my business": 6, "benefit": 3, "benefits": 3, "why amuwa": 5, "why should": 4, "kaise madad": 6, "madad": 3 },
      a: "Amuwa helps you get more enquiries, reply to every customer instantly and convert more of them into sales:\n• More leads from Meta Ads, AIQR and WhatsApp.\n• Instant 24/7 replies from AI chatbots and AI voice agents.\n• Automatic follow-ups and reminders, so no lead is forgotten.\n• Every lead tracked in one AI CRM.\nTell me your industry (for example real estate, education, jewellery, retail or a clinic) and I'll show you exactly how it works for your business.",
      f: ["I have a real estate business. How can Amuwa help?", "I run a clinic. How can Amuwa help?", "I have a retail store. How can Amuwa help?"] },
    { id: "price", k: { "price": 5, "pricing": 5, "cost": 5, "costs": 5, "charges": 3, "fee": 3, "fees": 3, "how much": 5, "quote": 4, "package": 3, "budget": 3, "kitna": 5, "rate": 2 },
      a: "Pricing depends on the products you choose, your message volume and the setup you need, so we share a clear written quote after a short free demo, with no hidden charges. WhatsApp message charges are billed as per Meta's official rates. Call or WhatsApp us on " + PHONE + " or fill in the contact form, and we'll suggest the right package for your budget.",
      f: ["How do I book a free demo?", "How long does setup take?"] },
    { id: "setup", k: { "setup": 4, "set up": 4, "how long": 4, "time to start": 4, "onboarding": 4, "go live": 4, "start": 1 },
      a: "Most setups go live within a few working days. Meta Business Verification can take longer, because Meta reviews your documents, but we prepare everything and guide you through it. After launch, we train your team on the inbox and dashboard.",
      f: ["Can I use my existing WhatsApp number?", "What support do I get?"] },
    { id: "integrate", k: { "integrate": 5, "integration": 5, "integrations": 5, "connect": 3, "google sheet": 5, "google sheets": 5, "my crm": 4, "zoho": 5, "salesforce": 5, "hubspot": 5, "tally": 4, "api": 2, "shopify": 4 },
      a: "Yes. We connect your website forms, Google Sheets, payment links, Meta Ads and the Amuwa AI CRM, so leads arrive in one place without copy-paste. If you already use another CRM or software, we check its integration options with you during the demo.",
      f: ["What is AI CRM?", "How do I book a free demo?"] },
    { id: "security", k: { "safe": 3, "secure": 4, "security": 4, "privacy": 4, "data": 2, "gdpr": 4, "dpdp": 4 },
      a: "Messages run on the official WhatsApp Business Platform from Meta. Website enquiries are stored in your own Google Sheet and CRM, and access is limited to your team. You can read the details in our Privacy Policy.",
      f: ["What support do I get?", "How do I book a free demo?"], l: ["privacy-policy", "Privacy Policy"] },
    { id: "support", k: { "support": 3, "training": 4, "after sales": 4, "after launch": 4, "help desk": 4, "account manager": 4 },
      a: "Our team in Navi Mumbai supports you by phone, WhatsApp and email, Monday to Saturday, 10:00 AM to 07:00 PM. We train your staff, review results with you regularly and help with campaigns. Our AI chatbots and voice agents keep working for your customers 24/7.",
      f: ["How long does setup take?", "How do I book a free demo?"] },
    { id: "demo", k: { "demo": 5, "free demo": 6, "trial": 3, "get started": 5, "consultation": 4, "meeting": 3, "sign up": 4, "signup": 4, "interested": 3 },
      a: "Booking a free demo is easy: fill in the contact form on this page, call us on " + PHONE + " or WhatsApp us on +91 70390 85118. Our team will contact you within one working day (Monday to Saturday, 10:00 AM to 07:00 PM) and show you Amuwa working with your own business.",
      f: ["How much does it cost?", "What services do you offer?"] },
    { id: "partner", k: { "meta partner": 6, "official partner": 6, "google partner": 6, "partner": 3, "certified": 3, "authorised": 3, "authorized": 3 },
      a: "Yes. Amuwa Corporation is an Official Meta Business Partner and a Google Partner. Being a Meta partner gives you direct access to Meta's WhatsApp Business Platform, faster verification support and certified experts for your setup.",
      f: ["What is WhatsApp Business API?", "Can you get us the blue tick?"] },
    { id: "clients", k: { "clients": 5, "client": 4, "customers": 2, "brands": 3, "who uses": 4, "results": 3, "references": 4 },
      a: "We're trusted by 10,000+ businesses across 20+ industries, including Reliance Trends, Tanishq, Malabar Gold & Diamonds, JK Shah Classes, Lodha, Kolte-Patil, Bharati Vidyapeeth, Disha Academy and PNG Jewellers. You can watch video reviews from our customers on the home page.",
      f: ["I have a real estate business. How can Amuwa help?", "How do I book a free demo?"] },
    { id: "about", k: { "about amuwa": 6, "about you": 4, "about your company": 6, "who are you": 4, "your company": 3, "amuwa corporation": 2, "founder": 5, "owner": 4, "md": 3, "ceo": 4, "since": 3, "history": 3, "experience": 3 },
      a: "Amuwa Corporation has helped businesses grow since 2007. Our Founder & Managing Director is Mr. Amol Kamble, and our team is based in Ulwe, Navi Mumbai. We've served 10,000+ businesses across 20+ industries, and we're an Official Meta Business Partner and a Google Partner.",
      f: ["What services do you offer?", "Which awards has Amuwa won?"], l: ["about-us", "About Amuwa"] },
    { id: "awards", k: { "award": 5, "awards": 5, "recognition": 4, "achievement": 3 },
      a: "Our Founder & Managing Director, Mr. Amol Kamble, received the Maharashtra Business Excellence Award 2026, the Maharashtra Icon Award 2026, the Maharashtra Udyog Samman Puraskar 2026 and the Leading Entrepreneur Award 2026.",
      f: ["Tell me about Amuwa", "What services do you offer?"], l: ["awards", "Awards"] },
    { id: "address", k: { "address": 5, "office": 4, "location": 4, "where are you": 5, "located": 4, "visit you": 4, "navi mumbai": 3 },
      a: "Our office is at 1107 & 1108, Shagun Insignia, Sector 19, Ulwe, Navi Mumbai, Maharashtra 410 206. We're open Monday to Saturday, 10:00 AM to 07:00 PM. We also work with businesses all over India online.",
      f: ["How do I book a free demo?", "What are your working hours?"], l: ["https://maps.app.goo.gl/cXuB3MbxhtnVJq7EA", "Open in Google Maps"] },
    { id: "hours", k: { "hours": 4, "timing": 4, "timings": 4, "working hours": 5, "open": 2, "sunday": 4, "saturday": 3 },
      a: "Our team is available Monday to Saturday, 10:00 AM to 07:00 PM (Sunday closed). Our AI chatbots and voice agents work for your customers 24/7.",
      f: ["How do I book a free demo?"] },
    { id: "contact", k: { "contact": 5, "phone number": 5, "email": 4, "call you": 5, "reach you": 5, "talk to": 4, "human": 4, "person": 3, "someone": 3, "sales team": 4 },
      a: "You can reach our team on " + PHONE + " (call or WhatsApp) or email " + MAIL + ". We reply within one working day, Monday to Saturday.",
      f: ["How do I book a free demo?"] },
    { id: "careers", k: { "job": 5, "jobs": 5, "career": 5, "careers": 5, "hiring": 5, "vacancy": 5, "internship": 5 },
      a: "Thank you for your interest in working with Amuwa! Please email your CV to " + MAIL + " with the role you're interested in, and our team will get in touch if there's a suitable opening.",
      f: ["Tell me about Amuwa"] },
    { id: "cometlang", k: { "comet speak": 8, "can you speak": 7, "do you speak": 7, "you understand hindi": 7, "reply in hindi": 7, "talk in hindi": 7 },
      a: "I reply in English. If you'd like to talk in Hindi, Marathi or another Indian language, our team is happy to help on " + PHONE + ". And for your customers, our AI Calling agent speaks 8 Indian languages: Hindi, English, Marathi, Gujarati, Tamil, Telugu, Bengali and Kannada.",
      f: ["What is AI Calling?", "How do I book a free demo?"] },
    { id: "comet", k: { "who are you": 3, "your name": 5, "are you a bot": 6, "are you human": 6, "comet": 4, "are you ai": 6 },
      a: "I'm Comet, Amuwa's virtual assistant. I answer questions about Amuwa's services from our knowledge base, and I can connect you with our team for anything more detailed.",
      f: ["What services do you offer?", "How do I book a free demo?"] },
    { id: "hello", k: { "hi": 1, "hello": 1, "hey": 1, "namaste": 1, "good morning": 1, "good evening": 1, "good afternoon": 1 },
      a: "Hello! I'm Comet, Amuwa's virtual assistant. Ask me about our services, or tell me about your business (for example real estate, education, jewellery, retail or a clinic) and I'll show you how Amuwa can help.",
      f: ["What services do you offer?", "I have a real estate business. How can Amuwa help?", "How do I book a free demo?"] },
    { id: "thanks", k: { "thank": 2, "thanks": 2, "thank you": 3, "great": 1, "awesome": 1, "ok": 1, "okay": 1, "nice": 1 },
      a: "You're welcome! Is there anything else you'd like to know? You can also book a free demo to see Amuwa working with your business.",
      f: ["How do I book a free demo?", "What services do you offer?"] }
  ];
  var FALLBACK = "Sorry, I don't have an answer for that. Please contact us or mail us for more enquiries.";

  /* matching: normalise the question, score every topic, detect the industry, combine where useful */
  function norm(q) {
    return " " + String(q).toLowerCase().replace(/[’']/g, "").replace(/[^a-z0-9\u0900-\u097F\s-]/g, " ").replace(/\s+/g, " ").trim() + " ";
  }
  function has(s, w) { return s.indexOf(" " + w + " ") > -1 || (w.indexOf(" ") > -1 && s.indexOf(w) > -1) || (w.length > 5 && s.indexOf(w) > -1); }
  /* words that show the question is about Amuwa, its services or the asker's own business */
  var DOMAIN = ["amuwa", "you", "your", "comet", "service", "services", "product", "products", "business", "company", "brand", "customers", "customer", "leads", "lead",
    "whatsapp", "rcs", "sms", "aiqr", "qr", "crm", "appointo", "crocodial", "ai", "chatbot", "bot", "automation", "automate", "meta", "facebook", "instagram", "insta", "ads",
    "website", "demo", "plan", "package", "setup", "verification", "verified", "tick", "calling", "voice", "agent", "agents", "api", "message", "messages", "broadcast",
    "campaign", "marketing", "social", "booking", "appointment", "appointments", "office", "founder", "award", "awards", "job", "jobs", "career", "careers", "partner", "contact",
    "it", "this", "platform", "integration", "integrate", "support", "training", "data", "number",
    "kitna", "charge", "charges", "aap", "aapka", "aapki", "human", "team", "someone", "person", "email", "phone", "call"];
  var OWNER = /\b(i have|i own|i run|we have|we own|we run|we are|i am|im a|my business|our business|my company|our company|my shop|my store|my clinic|for my|for our|help me|help us|helps me|help my|help our)\b/;
  var ASKHELP = /\b(help|grow|benefit|use|useful|leads?|customers?|sales|increase|improve|work for|madad|kaise)\b/;
  function answer(q) {
    var s = norm(q), words = s.trim().split(" ").filter(Boolean), nw = words.length;
    var best = null, bestScore = 0, second = 0, ind = null, indScore = 0;
    IND.forEach(function (it) { var sc = 0; it.k.forEach(function (w) { if (has(s, w)) sc += w.indexOf(" ") > -1 ? 3 : 2; }); if (sc > indScore) { indScore = sc; ind = it; } });
    T.forEach(function (t) { var sc = 0; for (var w in t.k) if (has(s, w)) sc += t.k[w]; if (sc > bestScore) { second = bestScore; bestScore = sc; best = t; } else if (sc > second) second = sc; });
    var onTopic = DOMAIN.some(function (w) { return has(s, w); });
    var owner = OWNER.test(s), askHelp = ASKHELP.test(s);
    var none = { text: FALLBACK, ok: false };
    /* greetings and thanks: only when the message is just that */
    if (best && (best.id === "hello" || best.id === "thanks")) return nw <= 5 ? { text: best.a, ok: true, f: best.f, links: [] } : (ind && owner ? industry() : none);
    /* the asker describes their own business: answer for that industry */
    function industry() {
      var extra = best && best.id === "price" && bestScore >= 5 ? "\nPricing depends on what you need, so we share a clear quote after a short free demo." : "";
      return { text: ind.a + extra + "\nWant to see how it works for your business? Book a free demo, call us on " + PHONE + " or WhatsApp us on +91 70390 85118.", ok: true, f: ind.f, links: [[ind.slug, "See " + ind.n + " solutions"]] };
    }
    var FILL = ["for", "my", "our", "business", "industry", "sector", "solutions", "solution", "the", "a", "and"];
    var justIndustry = nw <= 3 && words.every(function (w) { return FILL.indexOf(w) > -1 || ind && ind.k.some(function (k) { return k.split(" ").indexOf(w) > -1; }); });
    if (ind && (owner || (askHelp && onTopic) || justIndustry)) {
      var specific = best && bestScore >= 5 && ["help", "services", "automation", "ads", "demo", "clients", "price"].indexOf(best.id) < 0;
      if (!specific) return industry();
      return { text: best.a, ok: true, f: best.f, links: (best.l ? [best.l] : []).concat([[ind.slug, "See " + ind.n + " solutions"]]) };
    }
    /* any other answer needs a confident match on a question that is about Amuwa or its services */
    if (best && best.id === "price" && nw <= 3) return { text: best.a, ok: true, f: best.f, links: [] };
    if (!best || !onTopic) return none;
    if (bestScore >= 5 || (bestScore >= 4 && nw <= 8) || (bestScore >= 3 && nw <= 3)) return { text: best.a, ok: true, f: best.f, links: best.l ? [best.l] : [] };
    return none;
  }


  /* ---------- UI ---------- */
  var root = document.createElement("div");
  root.className = "ag";
  root.innerHTML =
    '<button class="ag-launch" type="button" aria-controls="ag-panel" aria-expanded="false"><span class="ag-note">Ask us anything · Online 24/7</span><span class="ag-logo"><img src="' + LOGO + '" alt=""><i class="ag-live"></i></span><span class="sr">Open the Amuwa AI assistant</span></button>' +
    '<section class="ag-panel" id="ag-panel" role="dialog" aria-label="Comet, Amuwa AI assistant" aria-hidden="true">' +
    '<header class="ag-head"><span class="ag-av"><img src="' + LOGO + '" alt=""></span><div><b>Comet</b><small><i></i>Amuwa AI assistant · online 24/7</small></div>' +
    '<a class="ag-ib ag-wa" href="' + WA + '" target="_blank" rel="noopener" aria-label="Chat on WhatsApp">' + ic("wa") + '</a>' +
    '<button class="ag-ib ag-vol" type="button" aria-pressed="true" aria-label="Voice replies on">' + ic("vol") + '</button>' +
    '<button class="ag-ib ag-x" type="button" aria-label="Close">' + ic("x") + '</button></header>' +
    '<div class="ag-msgs" aria-live="polite"></div>' +
    '<div class="ag-sugg" aria-label="Suggested questions"></div>' +
    '<form class="ag-in"><input type="text" placeholder="Ask anything about Amuwa…" aria-label="Your question" autocomplete="off">' +
    '<button class="ag-mic" type="button" aria-label="Ask with your voice" hidden>' + ic("mic") + '</button>' +
    '<button class="ag-send" type="submit" aria-label="Send">' + ic("send") + "</button></form></section>";
  document.body.appendChild(root);

  var panel = root.querySelector(".ag-panel"), msgs = root.querySelector(".ag-msgs"), sugg = root.querySelector(".ag-sugg"),
      form = root.querySelector(".ag-in"), input = form.querySelector("input"), launch = root.querySelector(".ag-launch"),
      volBtn = root.querySelector(".ag-vol"), micBtn = root.querySelector(".ag-mic");
  var voiceOn = true, greeted = false, busy = false;

  function setSugg(list) { sugg.innerHTML = ""; list.forEach(function (q) { var b = document.createElement("button"); b.type = "button"; b.textContent = q; b.onclick = function () { ask(q); }; sugg.appendChild(b); }); sugg.scrollLeft = 0; }
  sugg.hidden = true;   /* the chatbot shows its own menu and buttons inside the chat */

  function bubble(html, who) { var d = document.createElement("div"); d.className = "ag-m " + who; d.innerHTML = html; msgs.appendChild(d); msgs.scrollTop = msgs.scrollHeight; return d; }
  function esc(t) { return t.replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  /* ---------- voice out ---------- */
  var V = null;
  /* Comet speaks Indian English only, with a male voice where the device has one. Natural pitch, slightly slow = clear. */
  var MALE = /\b(male|prabhat|ravi|rishi|hemant|kunal|madhur|aarav|arjun|rohan)\b/i;
  var FEMALE = /\b(female|heera|neerja|veena|raveena|aditi|kajal|swara|ananya|aarohi|lekha|isha|priya)\b/i;
  function pickVoice() {
    var vs = window.speechSynthesis ? speechSynthesis.getVoices() : [];
    var inEn = function (v) { return /en[-_]IN/i.test(v.lang) || /English \(India\)|India English|English India/i.test(v.name); };
    var isMale = function (v) { return MALE.test(v.name) && !FEMALE.test(v.name); };
    V = vs.find(function (v) { return inEn(v) && isMale(v) && /natural|online|neural/i.test(v.name); }) ||   // e.g. Microsoft Prabhat (natural)
        vs.find(function (v) { return inEn(v) && isMale(v); }) ||                                         // Rishi (Apple), Ravi (Windows)
        vs.find(function (v) { return inEn(v) && !FEMALE.test(v.name); }) ||                              // Indian English, gender not stated
        vs.find(function (v) { return inEn(v); }) || null;                                                // any Indian English voice
  }
  if ("speechSynthesis" in window) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; } else volBtn.hidden = true;
  function speak(t) {
    if (!voiceOn || !("speechSynthesis" in window)) return;
    speechSynthesis.cancel();
    var u = new SpeechSynthesisUtterance(t.replace(/\+91 99307 60924/g, "plus nine one, nine nine three zero seven, six zero nine two four").replace(/\+91 70390 85118/g, "plus nine one, seven zero three nine zero, eight five one one eight").replace(/24x7|24\/7/g, "twenty four seven").replace(/AIQR/g, "A I Q R").replace(/ceo@amuwa\.com/gi, "C E O at amuwa dot com"));
    if (V) u.voice = V; u.lang = "en-IN";                         // Indian English only (no British/American fallback)
    u.rate = 0.95; u.volume = 1;                                  // slightly slower: every word clear
    u.pitch = V && MALE.test(V.name) && !FEMALE.test(V.name) ? 1 : 0.8;   // natural male pitch; deeper if the device's Indian voice is not male
    speechSynthesis.speak(u);
  }
  volBtn.addEventListener("click", function () {
    voiceOn = !voiceOn; volBtn.setAttribute("aria-pressed", voiceOn); volBtn.setAttribute("aria-label", voiceOn ? "Voice replies on" : "Voice replies off");
    volBtn.innerHTML = ic(voiceOn ? "vol" : "mute"); if (!voiceOn && window.speechSynthesis) speechSynthesis.cancel();
  });

  /* ---------- voice in (where the browser supports it) ---------- */
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition, rec = null;
  if (SR) {
    micBtn.hidden = false;
    micBtn.addEventListener("click", function () {
      if (rec) { rec.stop(); return; }
      if (window.speechSynthesis) speechSynthesis.cancel();
      rec = new SR(); rec.lang = "en-IN"; rec.interimResults = true; rec.maxAlternatives = 1;
      micBtn.classList.add("on"); input.placeholder = "Listening…";
      rec.onresult = function (e) { var t = ""; for (var i = 0; i < e.results.length; i++) t += e.results[i][0].transcript; input.value = t; if (e.results[e.results.length - 1].isFinal) { rec.stop(); ask(t); } };
      rec.onerror = function () { input.placeholder = "Couldn't hear you. Please type your question."; };
      rec.onend = function () { micBtn.classList.remove("on"); rec = null; if (!input.value) input.placeholder = "Ask anything about Amuwa…"; };
      try { rec.start(); } catch (x) { micBtn.classList.remove("on"); rec = null; }
    });
  }

  /* ---------- conversation ---------- */
  /* ---------- the Amuwa chatbot: the same menu, answers, options and "Were you satisfied?" ending as on WhatsApp.
     The engine (js/chatbot.js) is generated from the WhatsApp chatbot's own files. Questions the menu does not
     cover are answered from Comet's knowledge base above. ---------- */
  var AB = window.AmuwaBot || null, BOT = AB && AB.bot, BC = AB && AB.C;
  var session = BOT ? BOT.newSession("web") : null, idleT = null, IDLE_MS = 3 * 60 * 1000;
  var WA_NUM = (BC && BC.BUSINESS.whatsapp) || "+91 70390 85118";
  var CFG = window.AMUWA_CONFIG || {};
  function track(n, p) { if (window.amuwaTrack) try { window.amuwaTrack(n, p || {}); } catch (e) {} }
  /* WhatsApp-style text: *bold*, links (amuwa.com pages open on this site) */
  function fmt(t) {
    return esc(String(t)).replace(/\*([^*\n]+)\*/g, "<b>$1</b>").replace(/\n/g, "<br>")
      .replace(/https?:\/\/(?:www\.)?amuwa\.com\/([a-z0-9-]+)\.html/g, function (m, slug) { return '<a href="' + link(slug) + '">amuwa.com/' + slug + "</a>"; })
      .replace(/https?:\/\/(?:www\.)?amuwa\.com\/?(?=[\s<]|$)/g, '<a href="' + link("index") + '">amuwa.com</a>')
      .replace(/(^|[\s>])(https?:\/\/(?!(?:www\.)?amuwa\.com)[^\s<]+)/g, '$1<a href="$2" target="_blank" rel="noopener">$2</a>');
  }
  function plain(t) { return String(t).replace(/\*/g, "").replace(/https?:\/\/\S+/g, "").replace(/[•📞✉️🕙💬📍🗓️✅😊🙏🙂🤔✨📣☎️🔳💰👤🏢📱]/g, "").replace(/\s+/g, " ").trim(); }
  function disableOld() { msgs.querySelectorAll(".ag-btns button, .ag-opts button").forEach(function (x) { x.disabled = true; }); }
  function addButtons(holder, list, kind) {
    var g = document.createElement("div"); g.className = kind === "list" ? "ag-opts" : "ag-btns";
    list.forEach(function (o) {
      var x = document.createElement("button"); x.type = "button";
      x.innerHTML = kind === "list" ? "<b>" + esc(o.title) + "</b>" + (o.description ? "<small>" + esc(o.description) + "</small>" : "") : esc(o.title);
      x.addEventListener("click", function () { if (!x.disabled) choose(o.id, o.title, kind); });
      g.appendChild(x);
    });
    holder.appendChild(g);
  }
  function render(r, holder) {
    if (r.kind === "text") holder.innerHTML = fmt(r.body);
    else if (r.kind === "buttons") { holder.innerHTML = fmt(r.body); addButtons(holder, r.buttons, "buttons"); }
    else if (r.kind === "list") { holder.innerHTML = fmt(r.body); addButtons(holder, r.sections.reduce(function (a, x) { return a.concat(x.rows); }, []), "list"); }
    else if (r.kind === "contact") {
      holder.classList.add("ag-card");
      holder.innerHTML = '<span class="ag-card-h"><img src="' + LOGO + '" alt=""><b>Amuwa Corporation</b></span>' +
        '<a href="tel:' + TEL + '">' + ic("phone") + "Call " + PHONE + "</a>" +
        '<a href="' + WA + '" target="_blank" rel="noopener">' + ic("wa") + "WhatsApp " + WA_NUM + "</a>" +
        '<a href="mailto:' + MAIL + '">' + ic("mail") + MAIL + "</a>";
    } else if (r.kind === "kb") {
      holder.innerHTML = esc(r.text).replace(/\n/g, "<br>") + (r.links && r.links.length ? '<span class="ag-links">' + r.links.map(function (l) { var ext = /^https?:/.test(l[0]); return '<a href="' + (ext ? l[0] : link(l[0])) + '"' + (ext ? ' target="_blank" rel="noopener"' : "") + ">" + esc(l[1]) + "</a>"; }).join("") + "</span>" : "");
    }
    msgs.scrollTop = msgs.scrollHeight;
  }
  function play(replies, done) {
    if (!replies.length) { busy = false; scheduleIdle(); if (done) done(); return; }
    var holder = bubble('<span class="ag-typing"><i></i><i></i><i></i></span>', "b");
    var r = replies[0], len = (r.body || r.text || "").length;
    setTimeout(function () { render(r, holder); play(replies.slice(1), done); }, 450 + Math.min(700, len * 2));
  }
  function speakAll(replies) {
    var t = replies.map(function (r) { return r.kind === "kb" ? r.text : r.kind === "contact" ? "" : (r.body || ""); }).join(" ");
    if (t) speak(plain(t));
  }
  function scheduleIdle() {
    clearTimeout(idleT);
    if (!session || ["answered", "menu"].indexOf(session.stage) < 0 || session.feedbackAsked) return;
    idleT = setTimeout(function () {
      if (busy) return; var r = BOT.onIdle(session); session = r.session;
      if (r.replies.length) { busy = true; disableOld(); speakAll(r.replies); play(r.replies); }
    }, IDLE_MS);
  }

  /* ---------- live AI (Cloudflare Worker -> Groq). The AI key is never in this file; it lives in the Worker. ---------- */
  var AI_URL = (CFG.AI_URL || "").replace(/\/+$/, ""), aiHist = [], aiDown = 0;
  function teamOnline() {
    var d = new Date(Date.now() + 5.5 * 3600 * 1000), day = d.getUTCDay(), h = d.getUTCHours() + d.getUTCMinutes() / 60;
    return day >= 1 && day <= 6 && h >= 10 && h < 19;
  }
  function aiSend(typed, fallback) {
    if (aiDown > 2) return fallback();
    aiHist.push({ role: "user", content: typed });
    var typing = bubble('<span class="ag-typing"><i></i><i></i><i></i></span>', "b");
    var ctrl = window.AbortController ? new AbortController() : null, tm = setTimeout(function () { if (ctrl) ctrl.abort(); }, 14000);
    fetch(AI_URL + "/chat", { method: "POST", headers: { "Content-Type": "application/json" }, signal: ctrl ? ctrl.signal : undefined,
      body: JSON.stringify({ messages: aiHist.slice(-8), page: location.pathname.split("/").pop() || "index.html" }) })
      .then(function (r) { if (!r.ok) throw new Error("ai " + r.status); return r.json(); })
      .then(function (j) {
        clearTimeout(tm); typing.remove();
        if (!j || !j.reply) throw new Error("empty");
        aiDown = 0; aiHist.push({ role: "assistant", content: j.reply });
        session.stage = "answered"; session.fails = 0; session.lastSeen = Date.now();
        track("chat_ai_reply", { handoff: j.handoff ? "yes" : "no" });
        var replies = [{ kind: "kb", text: j.reply, links: [] }];
        if (!j.handoff) replies.push({ kind: "buttons", body: "What would you like to do next?", buttons: BC.NEXT_BUTTONS });
        speakAll(replies);
        play(replies, function () { if (j.handoff) leadForm(j.teamOnline === false || !teamOnline()); });
      })
      .catch(function () { clearTimeout(tm); typing.remove(); aiHist.pop(); aiDown++; fallback(); });
  }
  /* name + number form inside the chat: used when the team is offline or the AI hands over */
  function leadForm(offline) {
    busy = false;
    var d = bubble("", "b"); d.classList.add("ag-lead");
    d.innerHTML = '<b>' + (offline ? "Our team is offline now." : "Want our team to call you?") + '</b><br>' +
      (offline ? "Leave your name and number. We will call you back from Monday to Saturday, 10 AM to 7 PM." : "Leave your name and number and we will call you.") +
      '<form class="ag-lf"><input name="n" type="text" placeholder="Your name" required autocomplete="name" maxlength="60">' +
      '<input name="p" type="tel" placeholder="Mobile number" required autocomplete="tel" inputmode="tel" pattern="[0-9+ ()-]{8,16}" maxlength="16">' +
      '<button type="submit">Request a call back</button></form>';
    var f = d.querySelector("form");
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = f.n.value.trim(), phone = f.p.value.trim(), pd = phone.replace(/\D/g, ""); if (!name || pd.length < 7 || pd.length > 15) { f.p.setCustomValidity("Please enter a valid phone number"); f.p.reportValidity(); f.p.oninput = function () { f.p.setCustomValidity(""); }; return; }
      f.querySelector("button").disabled = true;
      var ok = function () { f.outerHTML = '<span class="ag-lf-ok">Thank you, ' + esc(name) + '. We have your number and will call you at the next working hours.</span>'; track("chat_lead", { offline: offline ? "yes" : "no" }); };
      if (!CFG.SHEET_URL || CFG.DEMO_MODE) return ok();
      fetch(CFG.SHEET_URL, { method: "POST", body: JSON.stringify({
        form: "Contact Enquiries", name: name, phone: phone, email: "", business: "", service: (offline ? "After-hours call back" : "Call back") + " (website chat)",
        message: "Asked for a call back in the website chat." + (function () { var u = aiHist.filter(function (m) { return m.role === "user"; }); return u.length ? " Last question: " + String(u[u.length - 1].content).slice(0, 300) : ""; })(),
        page: location.pathname.split("/").pop() || "index.html",
        submitted_at: new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }), submission_id: "chat-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
      }) }).then(function (res) { return res.json(); }).then(function (j) { if (!j || !j.ok) throw new Error("not saved"); ok(); })
        .catch(function () { f.querySelector("button").disabled = false; bubble(fmt("Sorry, we couldn't save that. Please call us on *" + PHONE + "* or WhatsApp *" + WA_NUM + "*."), "b"); });
    });
    msgs.scrollTop = msgs.scrollHeight;
  }
  (function () {   /* small styles for the form, so no page needs another stylesheet */
    var st = document.createElement("style");
    st.textContent = ".ag-lead b{display:block;margin-bottom:2px}.ag-lf{display:grid;gap:8px;margin-top:10px}.ag-lf input{width:100%;box-sizing:border-box;padding:11px 12px;border:1px solid #CBD3F3;border-radius:12px;font:inherit;background:#fff;color:#333A47}" +
      ".ag-lf button{padding:12px 14px;border:0;border-radius:999px;background:#D32F2F;color:#fff;font:inherit;font-weight:700;cursor:pointer;min-height:44px}.ag-lf button:disabled{opacity:.6}.ag-lf-ok{display:block;margin-top:8px;color:#1B5E20;font-weight:600}" +
      ".ag-hi{position:fixed;right:20px;bottom:96px;max-width:260px;background:#fff;color:#333A47;border:1px solid #E1E6F7;border-radius:18px 18px 4px 18px;box-shadow:0 18px 40px -16px rgba(40,50,120,.35);padding:12px 34px 12px 14px;font-size:.88rem;line-height:1.4;z-index:2147483000;animation:agHi .5s cubic-bezier(.23,1,.32,1)}" +
      ".ag-hi button.ag-hi-x{position:absolute;top:2px;right:2px;width:32px;height:32px;border:0;background:none;font-size:18px;color:#6B7280;cursor:pointer}.ag-hi a{color:#3B5BC4;font-weight:700;text-decoration:underline;cursor:pointer}" +
      "@keyframes agHi{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}@media (prefers-reduced-motion:reduce){.ag-hi{animation:none}}";
    document.head.appendChild(st);
  })();
  function saveDemo(ev) {
    track("demo_booked", { source: "website chat" });
    if (!CFG.SHEET_URL || CFG.DEMO_MODE) return;
    fetch(CFG.SHEET_URL, { method: "POST", body: JSON.stringify({
      form: "Contact Enquiries", name: ev.name, phone: ev.phone, email: "", business: ev.business, service: "Free demo (website chat)",
      message: "Free demo booked in the website chat. Preferred call time: " + ev.time + ".", page: location.pathname.split("/").pop() || "index.html",
      submitted_at: new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }), submission_id: "chat-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
    }) }).then(function (res) { return res.json(); }).then(function (j) { if (!j || !j.ok) throw new Error("not saved"); })
      .catch(function () { bubble(fmt("Sorry, we couldn't save your request just now. Please call us on *" + PHONE + "* or WhatsApp *" + WA_NUM + "* and we'll book your demo."), "b"); });
  }
  function choose(id, title, kind) {
    if (busy) return;
    if (id === "open_wa") { track("whatsapp_click", { link_text: "website chat" }); window.open(WA, "_blank", "noopener"); return; }
    send({ type: kind === "list" ? "list" : "button", id: id }, title);
  }
  function send(incoming, shown) {
    if (busy || !BOT) return;
    busy = true; disableOld(); clearTimeout(idleT);
    if (shown) bubble(esc(shown), "u");
    input.value = "";
    var typed = incoming.type === "text" ? incoming.text : null;
    var inFlow = /^demo_/.test(session.stage) || session.stage === "feedback";
    if (typed && AI_URL && session.stage !== "new" && !inFlow && !BOT.matchIntent(typed)) {
      return aiSend(typed, function () { localReply(incoming, typed, inFlow); });   /* live AI first; the built-in bot is the safety net */
    }
    localReply(incoming, typed, inFlow);
  }
  function localReply(incoming, typed, inFlow) {
    var replies, events = [];
    if (typed && session.stage !== "new" && !inFlow && !BOT.matchIntent(typed)) {
      var kb = answer(typed);                                 /* not a menu topic: try Comet's knowledge base */
      if (kb.ok) {
        session.stage = "answered"; session.fails = 0; session.lastSeen = Date.now();
        replies = [{ kind: "kb", text: kb.text, links: kb.links || [] },
                   { kind: "buttons", body: "What would you like to do next?", buttons: BC.NEXT_BUTTONS },
                   { kind: "buttons", body: BC.CALL_PROMPT.body, buttons: BC.CALL_PROMPT.buttons }];
      }
    }
    if (!replies) { var r = BOT.handle(session, incoming, Date.now()); session = r.session; replies = r.replies; events = r.events; }
    events.forEach(function (ev) {
      if (ev.type === "demo_booked") saveDemo(ev);
      else if (ev.type === "feedback") track("chat_feedback", { satisfied: ev.satisfied ? "yes" : "no" });
      else if (ev.type === "handover") track("chat_handover", {});
    });
    speakAll(replies); play(replies);
  }
  function ask(q) {
    q = String(q || "").trim(); if (!q) return;
    if (!BOT) { bubble(fmt("Sorry, the assistant could not start. Please call us on *" + PHONE + "* or WhatsApp *" + WA_NUM + "*."), "b"); return; }
    send({ type: "text", text: q }, q);
  }
  form.addEventListener("submit", function (e) { e.preventDefault(); ask(input.value); });

  function open() {
    panel.classList.add("open"); panel.setAttribute("aria-hidden", "false"); document.documentElement.classList.add("ag-open"); launch.setAttribute("aria-expanded", "true"); root.classList.add("is-open");
    if (!greeted && BOT) { greeted = true; busy = true; var r0 = BOT.handle(session, { type: "text", text: "Hi" }, Date.now()); session = r0.session; speakAll(r0.replies.slice(0, 1)); play(r0.replies, function () { if (AI_URL && !teamOnline()) { busy = true; setTimeout(function () { leadForm(true); }, 500); } }); }
    var hi = document.querySelector(".ag-hi"); if (hi) hi.remove();
    setTimeout(function () { if (matchMedia("(pointer:fine)").matches) input.focus({ preventScroll: true }); }, 250);
  }
  function close() { document.documentElement.classList.remove("ag-open"); panel.classList.remove("open"); panel.setAttribute("aria-hidden", "true"); launch.setAttribute("aria-expanded", "false"); root.classList.remove("is-open"); if (window.speechSynthesis) speechSynthesis.cancel(); if (rec) rec.stop(); }

  /* one friendly greeting per visit, after a few seconds, never while the chat is open */
  (function () {
    var seen = false; try { seen = sessionStorage.getItem("ag-hi") === "1"; } catch (e) {}
    if (seen) return;
    setTimeout(function () {
      if (panel.classList.contains("open") || document.querySelector(".ag-hi")) return;
      var h = document.createElement("div"); h.className = "ag-hi"; h.setAttribute("role", "status");
      h.innerHTML = 'Hi! I\'m Comet, Amuwa\'s AI assistant, here 24/7. <a>Ask me anything</a><button class="ag-hi-x" type="button" aria-label="Dismiss">&times;</button>';
      document.body.appendChild(h);
      try { sessionStorage.setItem("ag-hi", "1"); } catch (e) {}
      h.querySelector("a").addEventListener("click", function () { h.remove(); open(); });
      h.querySelector(".ag-hi-x").addEventListener("click", function () { h.remove(); });
      setTimeout(function () { if (h.parentNode) h.remove(); }, 14000);
    }, 7000);
  })();
  launch.addEventListener("click", function () { panel.classList.contains("open") ? close() : open(); });
  root.querySelector(".ag-x").addEventListener("click", close);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && panel.classList.contains("open")) close(); });
})();
