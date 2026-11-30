/* Amuwa chatbot engine for the website chat. Generated from the WhatsApp chatbot (src/content.js + src/bot.js): edit those, then rebuild. */
(function () {
  var MODS = {};
  function require(n) { return MODS[n.replace("./", "")]; }
  (function (module) {
/*
 * Amuwa Corporation WhatsApp chatbot: everything the bot says.
 * Edit the texts here; the bot logic (bot.js) does not need to change.
 *
 * WhatsApp limits (the bot checks these when it starts):
 *   reply buttons: max 3 per message, title max 20 characters
 *   menu (list): max 10 rows, row title max 24, row description max 72, button text max 20
 *   house rules: menu descriptions fit on one line (max 40 characters), and no prices (₹) anywhere in the chat
 */
"use strict";

const BUSINESS = {
  name: "Amuwa Corporation",
  phone: "+91 99307 60924",
  phoneE164: "+919930760924",
  whatsapp: "+91 70390 85118",          // the verified (blue tick) WhatsApp number this bot runs on
  whatsappE164: "+917039085118",
  email: "ceo@amuwa.com",
  website: "https://amuwa.com",
  demoLink: "https://calendly.com/ceo-amuwa/30min",
  mapsLink: "https://maps.app.goo.gl/cXuB3MbxhtnVJq7EA",
  address: "1107 & 1108, Shagun Insignia, Sector 19, Ulwe, Navi Mumbai, Maharashtra 410206",
  hoursText: "Monday to Saturday, 10:00 AM to 7:00 PM (Sunday closed)",
  // working hours in India time, used to tell customers when the team will reply
  hours: { days: [1, 2, 3, 4, 5, 6], open: 10, close: 19 }
};

// Buttons shown under most answers (SBI-style: always a way forward, back to the menu, or to end)
const NEXT_BUTTONS = [
  { id: "demo", title: "Book a free demo" },
  { id: "menu", title: "Main menu" },
  { id: "end", title: "End chat" }
];

// The 4th option under every answer. WhatsApp allows only 3 buttons on one message,
// so "Call us" comes as a small second message right below the answer.
const CALL_PROMPT = {
  body: "📞 Prefer to talk? Call us on " + BUSINESS.phone,
  buttons: [{ id: "call", title: "Call us" }]
};
const CALL_US =
  "*Call us* 📞\n\n" +
  "Tap the number to call: *" + BUSINESS.phone + "*\n" +
  "🕙 " + BUSINESS.hoursText + "\n" +
  "✉️ " + BUSINESS.email;

const WELCOME =
  "Namaste 🙏 Welcome to *Amuwa Corporation*!\n\n" +
  "I'm Amuwa's virtual assistant. I can tell you about our services, book a free demo, or connect you with our team.\n\n" +
  "Tap *View menu* to choose, or type your question.";

const MENU = {
  header: "Amuwa Corporation",
  body: "How can I help you today? Choose an option from the menu.",
  footer: "Type MENU anytime to come back here",
  button: "View menu",
  sections: [
    {
      title: "Our services",
      rows: [
        { id: "wa_api", title: "WhatsApp Business API", description: "Official API, AI chatbot & team inbox" },
        { id: "ai_calling", title: "AI Calling", description: "AI voice agent answers calls 24/7" },
        { id: "aiqr", title: "AIQR", description: "Launching soon: QR to WhatsApp chats" },
        { id: "crocodial", title: "CrocoDial", description: "Track and manage your team's calls" },
        { id: "more", title: "More services", description: "Meta Ads, blue tick, RCS, CRM & more" }
      ]
    },
    {
      title: "Help",
      rows: [
        { id: "demo", title: "Book a free demo", description: "See how it works for your business" },
        { id: "office", title: "Office address & hours", description: "Visit us in Ulwe, Navi Mumbai" },
        { id: "human", title: "Talk to our team", description: "Chat with a person from Amuwa" }
      ]
    }
  ]
};

// Answers for each menu option (short, with the price and a clear next step)
const ANSWERS = {
  wa_api:
    "*WhatsApp Business API* 💬\n\n" +
    "Reply to every customer in seconds with the official WhatsApp Business API, set up by an Official Meta Business Partner.\n\n" +
    "• AI chatbot that answers 24/7\n• Shared team inbox on one number\n• Broadcasts to customers who opted in\n• Leads saved to your CRM\n\n" +
    "More: https://amuwa.com/whatsapp-business-api.html",
  ai_calling:
    "*AI Calling* 📞\n\n" +
    "An AI voice agent answers and makes calls for your business 24/7, in all Indian languages, and saves every lead.\n\n" +
    "• Never miss a call, even after office hours\n• Reports and call analytics\n\n" +
    "More: https://amuwa.com/ai-calling.html",
  aiqr:
    "*AIQR* (launching soon) 🔳\n\n" +
    "AIQR turns every QR scan into an AI-powered WhatsApp conversation and a saved lead, with scan analytics for every location. Made in Navi Mumbai.\n\n" +
    "Join the early-access list: https://amuwa.com/aiqr.html",
  crocodial:
    "*CrocoDial* ☎️\n\n" +
    "CrocoDial tracks, manages and analyses your team's calls, connected with WhatsApp, so every conversation becomes an opportunity.\n\n" +
    "• Call tracking and recordings in one place\n• Reports for every team member\n\n" +
    "More: https://amuwa.com/crocodial.html",
  more:
    "*More services from Amuwa* ✨\n\n" +
    "• *Meta Ads:* Facebook & Instagram ads, with Click-to-WhatsApp ads\n" +
    "• *Meta Verification:* business verification and the WhatsApp blue tick application\n" +
    "• *RCS Messaging:* branded, verified messages with images and buttons\n" +
    "• *AI CRM:* every lead saved, scored and followed up automatically\n" +
    "• *Appointo:* online appointment booking with WhatsApp reminders\n" +
    "• *Social Media Marketing:* content, posting and engagement\n" +
    "• *Business Automation:* automated replies, follow-ups and reports\n" +
    "• *Ad Content Shoot:* photos, reels and ad videos\n\n" +
    "All services: https://amuwa.com",
  meta_ads:
    "*Meta Ads (Facebook & Instagram)* 📣\n\n" +
    "Campaign setup, audience targeting, ad creatives and optimisation, with Click-to-WhatsApp ads that bring customers straight into your chat, and a monthly performance report.\n\n" +
    "More: https://amuwa.com/meta-ads.html",
  meta_verify:
    "*Meta Verification & Blue Tick* ✅\n\n" +
    "We check your documents, fix name mismatches, set up your profile and apply for Meta Business Verification and the WhatsApp blue tick for you. Final approval and timing are Meta's decision.\n\n" +
    "Guide: https://amuwa.com/blog-whatsapp-blue-tick-meta-verification.html",
  office:
    "*Visit us* 📍\n\n" +
    "Amuwa Corporation\n" + BUSINESS.address + "\n\n" +
    "🕙 " + BUSINESS.hoursText + "\n" +
    "📞 " + BUSINESS.phone + "\n\n" +
    "Directions: " + BUSINESS.mapsLink
};

// Asked about prices: no amounts in the chat; the team suggests the right plan in a free demo
const PRICING = {
  body:
    "Our plans depend on your business and the features you need 🙂\n\n" +
    "Book a *free demo* and our team will suggest the right plan for you, or talk to our team now.",
  buttons: [
    { id: "demo", title: "Book a free demo" },
    { id: "human", title: "Talk to our team" },
    { id: "menu", title: "Main menu" }
  ]
};

// Book-a-free-demo conversation (the bot collects 3 details, then confirms)
const DEMO = {
  askName: "Great, let's book your *free demo* 🗓️\n\nWhat is your *name*?",
  askBusiness: (name) => "Thanks, " + name + "! Which *business* are you in?",
  businessMenu: {
    button: "Choose business",
    sections: [{
      title: "Your business",
      rows: [
        { id: "biz_real_estate", title: "Real estate" },
        { id: "biz_jewellery", title: "Jewellery" },
        { id: "biz_education", title: "Education" },
        { id: "biz_healthcare", title: "Healthcare & clinics" },
        { id: "biz_restaurant", title: "Restaurants" },
        { id: "biz_retail", title: "Retail & e-commerce" },
        { id: "biz_travel", title: "Travel & hotels" },
        { id: "biz_beauty", title: "Beauty & wellness" },
        { id: "biz_manufacturing", title: "Manufacturing" },
        { id: "biz_other", title: "Other business" }
      ]
    }]
  },
  askTime: "When should our team call you?",
  timeButtons: [
    { id: "time_morning", title: "Morning 10–1" },
    { id: "time_afternoon", title: "Afternoon 1–4" },
    { id: "time_evening", title: "Evening 4–7" }
  ],
  askPhone: "What is your *mobile number*? Our team will call you on it.",   // website only (WhatsApp already knows the number)
  badPhone: "Please type a 10-digit mobile number (for example 98765 43210).",
  confirm: (d) =>
    "Please confirm your demo request:\n\n" +
    "👤 *Name:* " + d.name + "\n🏢 *Business:* " + d.business + "\n🕙 *Call time:* " + d.time + "\n📱 *Number:* " + (d.phone || "this WhatsApp number"),
  confirmButtons: [
    { id: "demo_yes", title: "Confirm" },
    { id: "demo_edit", title: "Change details" },
    { id: "menu", title: "Main menu" }
  ],
  done: (d) =>
    "✅ Thank you, " + d.name + "! Your free demo request is booked.\n\n" +
    "Our team will call you on " + (d.phone || "this number") + " (" + d.time.toLowerCase() + "), Monday to Saturday.\n\n" +
    "Prefer to pick an exact slot yourself? " + BUSINESS.demoLink
};

// Talking to a person
const HUMAN = {
  inHours:
    "Sure 🙂 I've told our team. A member of the Amuwa team will reply to you *here on WhatsApp* shortly.\n\n" +
    "You can also reach us directly:\n📞 " + BUSINESS.phone + "\n✉️ " + BUSINESS.email + "\n🕙 " + BUSINESS.hoursText + "\n\n" +
    "Type *MENU* anytime to come back to me.",
  offHours:
    "Sure 🙂 I've told our team. Our office is closed right now, so a member of the team will reply to you *here on WhatsApp* on the next working day.\n\n" +
    "You can also reach us directly:\n📞 " + BUSINESS.phone + "\n✉️ " + BUSINESS.email + "\n🕙 " + BUSINESS.hoursText + "\n\n" +
    "Type *MENU* anytime to come back to me.",
  // website chat: a person cannot join this chat, so offer WhatsApp, a call, or the menu
  web:
    "Our team is happy to help you personally 🙂\n\n" +
    "💬 Chat with a person on WhatsApp: *" + BUSINESS.whatsapp + "*\n" +
    "📞 Call: *" + BUSINESS.phone + "*\n" +
    "✉️ " + BUSINESS.email + "\n" +
    "🕙 " + BUSINESS.hoursText,
  webButtons: [
    { id: "open_wa", title: "Chat on WhatsApp" },
    { id: "call", title: "Call us" },
    { id: "menu", title: "Main menu" }
  ]
};

// End of chat: "Were you satisfied?"
const FEEDBACK = {
  ask: "Before you go 🙏\n\n*Were you satisfied with our answers?*",
  buttons: [
    { id: "fb_yes", title: "Yes" },
    { id: "fb_no", title: "No" }
  ],
  yes:
    "Thank you for chatting with *Amuwa Corporation*! 😊 We're glad we could help.\n\n" +
    "This chat is now closed. Type *Hi* anytime to start again.",
  no:
    "We're sorry we couldn't fully help you 🙏\n\n" +
    "Please *call us on " + BUSINESS.phone + "* and our team will help you personally.\n" +
    "🕙 " + BUSINESS.hoursText + "\n\n" +
    "Type *Hi* anytime to start again."
};

// When the bot does not understand (three levels, so the customer is never stuck)
const FALLBACK = {
  first: "Sorry, I didn't understand that 🤔 Please choose an option from the menu, or type words like *price*, *demo*, *WhatsApp API* or *address*.",
  second: "I want to make sure you get the right help. Would you like to talk to our team, or go back to the menu?",
  secondButtons: [
    { id: "human", title: "Talk to our team" },
    { id: "menu", title: "Main menu" },
    { id: "end", title: "End chat" }
  ],
  media: "Thanks! I can read *text messages* only. Please type your question, or tap *View menu*.",
  closedHint: "Type *Hi* to start a new chat with Amuwa's assistant."
};

// Words customers type, mapped to answers (English, Hindi and Marathi, as written in English letters too)
const KEYWORDS = [
  { id: "end", words: ["bye", "end", "end chat", "exit", "stop chat", "thank you", "thanks", "thx", "ok bye", "dhanyavad", "dhanyawad", "shukriya", "बाय", "धन्यवाद"] },
  { id: "menu", words: ["hi", "hii", "hello", "hey", "menu", "main menu", "start", "namaste", "namaskar", "hola", "your services", "services", "service", "नमस्ते", "नमस्कार", "मेनू"] },
  { id: "call", words: ["call us", "to call", "call you", "phone number", "contact number", "mobile number", "your number", "number", "phone", "contact", "call karo", "फोन", "नंबर"] },
  { id: "human", words: ["agent", "human", "person", "team", "executive", "talk to", "call me", "callback", "call back", "customer care", "support", "baat karni", "बात"] },
  { id: "demo", words: ["demo", "book", "appointment", "meeting", "consultation", "डेमो"] },
  { id: "pricing", words: ["price", "pricing", "cost", "charges", "rate", "plan", "plans", "fees", "kitna", "kitne", "kiti", "किंमत", "कितना", "दाम", "पैसे"] },
  { id: "meta_verify", words: ["blue tick", "green tick", "verification", "verified", "verify", "badge"] },
  { id: "wa_api", words: ["whatsapp api", "whatsapp business", "business api", "api", "chatbot", "bulk message", "broadcast", "whatsapp marketing"] },
  { id: "ai_calling", words: ["ai calling", "calling", "voice", "call agent", "ivr"] },
  { id: "meta_ads", words: ["ads", "advertis", "facebook", "instagram", "meta ads", "marketing", "leads"] },
  { id: "aiqr", words: ["aiqr", "qr", "qr code"] },
  { id: "office", words: ["address", "location", "office", "where", "map", "visit", "timing", "hours", "open", "pata", "पता", "ऑफिस"] },
  { id: "crocodial", words: ["crocodial", "croco dial", "call tracking", "call management", "call recording"] },
  { id: "more", words: ["rcs", "appointo", "crm", "automation", "social media", "shoot", "website", "other services", "more services"] }
];

module.exports = { BUSINESS, NEXT_BUTTONS, CALL_PROMPT, CALL_US, WELCOME, MENU, ANSWERS, PRICING, DEMO, HUMAN, FEEDBACK, FALLBACK, KEYWORDS };

  MODS.content = module.exports; })({ exports: {} });
  (function (module) {
/*
 * Amuwa Corporation WhatsApp chatbot: conversation logic.
 * Pure functions: handle(session, incoming, now) returns { session, replies, events }.
 * No network calls here, so the whole conversation can be tested without WhatsApp.
 */
"use strict";

const C = require("./content");

const MENU_IDS = C.MENU.sections.flatMap((s) => s.rows.map((r) => r.id)); // typed "1".."10" pick these
const HUMAN_PAUSE_MS = 12 * 60 * 60 * 1000; // bot stays quiet for 12 hours after "Talk to our team"
const SESSION_RESET_MS = 24 * 60 * 60 * 1000; // a new day starts with a fresh welcome

function newSession(channel) {
  return { channel: channel || "whatsapp", stage: "new", fails: 0, demo: {}, humanUntil: 0, feedbackAsked: false, lastSeen: 0 };
}

/* ---------- reply builders (turned into WhatsApp API messages in whatsapp.js) ---------- */
const text = (body) => ({ kind: "text", body });
const buttons = (body, btns) => ({ kind: "buttons", body, buttons: btns });
const list = (body, menu) => ({ kind: "list", body, ...menu });
const contact = () => ({ kind: "contact" });
const menuMsg = () => list(C.MENU.body, C.MENU);
const callPrompt = () => buttons(C.CALL_PROMPT.body, C.CALL_PROMPT.buttons);

/* ---------- understanding what the customer typed ---------- */
function normalise(s) {
  return String(s || "").toLowerCase().replace(/[’']/g, "").replace(/\s+/g, " ").trim();
}
function escapeRe(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }

// Returns the intent of the longest keyword found ("whatsapp api" beats "api"), or null
function matchIntent(input) {
  const t = normalise(input);
  if (!t) return null;
  if (/^\d{1,2}$/.test(t)) {                       // SBI-style: type the menu number
    const n = parseInt(t, 10);
    return n >= 1 && n <= MENU_IDS.length ? MENU_IDS[n - 1] : null;
  }
  let best = null, bestLen = 0;
  for (const k of C.KEYWORDS) {
    for (const w of k.words) {
      const latin = /^[\x00-\x7F]+$/.test(w);
      const re = latin
        ? new RegExp("(^|[^a-z0-9])" + escapeRe(w) + (w.length <= 4 ? "($|[^a-z0-9])" : ""), "i")
        : new RegExp(escapeRe(w));
      if (re.test(t) && w.length > bestLen) { best = k.id; bestLen = w.length; }
    }
  }
  return best;
}

function inOfficeHours(now) {
  // India time = UTC + 5:30
  const d = new Date(now + 330 * 60 * 1000);
  const day = d.getUTCDay(), hour = d.getUTCHours() + d.getUTCMinutes() / 60;
  return C.BUSINESS.hours.days.includes(day) && hour >= C.BUSINESS.hours.open && hour < C.BUSINESS.hours.close;
}

/* ---------- the conversation ---------- */
function answer(id, session, now, events) {
  switch (id) {
    case "menu":
      session.stage = "menu"; session.fails = 0;
      return [menuMsg()];
    case "demo":
      session.stage = "demo_name"; session.demo = {};
      return [text(C.DEMO.askName)];
    case "human":
      if (session.channel === "web") {                  // website chat: offer WhatsApp, a call or the menu
        session.stage = "answered"; session.fails = 0;
        events.push({ type: "handover", channel: "web" });
        return [buttons(C.HUMAN.web, C.HUMAN.webButtons)];
      }
      session.stage = "human"; session.humanUntil = now + HUMAN_PAUSE_MS;
      events.push({ type: "handover", inHours: inOfficeHours(now) });
      return [text(inOfficeHours(now) ? C.HUMAN.inHours : C.HUMAN.offHours)];
    case "end":
      return askFeedback(session);
    case "pricing":                                   // no prices in the chat: offer a demo or the team
      session.stage = "answered"; session.fails = 0;
      return [buttons(C.PRICING.body, C.PRICING.buttons), callPrompt()];
    case "call":                                      // "Call us": number, hours, email and a tap-to-call contact card
      session.stage = "answered"; session.fails = 0;
      return [buttons(C.CALL_US, [{ id: "menu", title: "Main menu" }, { id: "end", title: "End chat" }]), contact()];
    default:
      if (C.ANSWERS[id]) {
        session.stage = "answered"; session.fails = 0;
        return [buttons(C.ANSWERS[id], C.NEXT_BUTTONS), callPrompt()];   // 3 buttons + "Call us" (WhatsApp allows 3 per message)
      }
      return null;
  }
}

function askFeedback(session) {
  session.stage = "feedback"; session.feedbackAsked = true;
  return [buttons(C.FEEDBACK.ask, C.FEEDBACK.buttons)];
}

function fallback(session, now, events) {
  session.fails += 1;
  if (session.fails === 1) return [text(C.FALLBACK.first), menuMsg()];
  if (session.fails === 2) return [buttons(C.FALLBACK.second, C.FALLBACK.secondButtons)];
  session.fails = 0;
  return answer("human", session, now, events);      // third time: hand over to a person
}

/*
 * incoming = { type: "text"|"button"|"list"|"media", text?, id? }
 *   text   : what the customer typed
 *   button : tapped reply button (id)
 *   list   : tapped menu row (id)
 *   media  : image, voice note, sticker, document...
 */
function handle(sessionIn, incoming, now = Date.now()) {
  const session = { ...newSession(), ...(sessionIn || {}), demo: { ...((sessionIn && sessionIn.demo) || {}) } };
  const events = [];
  const replies = [];
  const tapped = incoming.type === "button" || incoming.type === "list" ? incoming.id : null;
  const typed = incoming.type === "text" ? incoming.text : null;
  const intent = tapped || matchIntent(typed);

  // Talking to the team: the bot stays quiet unless the customer asks for the menu
  if (session.stage === "human" && now < session.humanUntil) {
    if (intent === "menu" && (tapped || /\bmenu\b/i.test(typed || ""))) {
      session.lastSeen = now; return { session, replies: answer("menu", session, now, events), events };
    }
    session.lastSeen = now; events.push({ type: "message_for_team" });
    return { session, replies: [], events };
  }

  // New customer, or back after a long gap / after the chat was closed: welcome first
  const fresh = session.stage === "new" || session.stage === "closed" || now - session.lastSeen > SESSION_RESET_MS;
  session.lastSeen = now;
  if (fresh) {
    session.stage = "menu"; session.fails = 0; session.feedbackAsked = false;
    const direct = intent && intent !== "menu" && intent !== "end" ? answer(intent, session, now, events) : null;
    return { session, replies: [text(C.WELCOME), ...(direct || [menuMsg()])], events };
  }

  // Media messages
  if (incoming.type === "media") return { session, replies: [text(C.FALLBACK.media), menuMsg()], events };

  // Satisfaction question
  if (session.stage === "feedback") {
    if (tapped === "fb_yes" || /^(yes|y|haan|han|ha|ho|हाँ|हां|हो)(?=$|[\s!.,])/i.test(normalise(typed))) {
      session.stage = "closed"; events.push({ type: "feedback", satisfied: true });
      return { session, replies: [text(C.FEEDBACK.yes)], events };
    }
    if (tapped === "fb_no" || /^(no|n|nahi|nahin|nai|nako|नहीं|नाही|नको)(?=$|[\s!.,])/i.test(normalise(typed))) {
      session.stage = "closed"; events.push({ type: "feedback", satisfied: false });
      return { session, replies: [text(C.FEEDBACK.no), contact()], events };
    }
    // they asked something else instead of answering: carry on helping
  }

  // Booking a free demo: collect name → business → call time → confirm
  if (session.stage.startsWith("demo_") && !["menu", "end", "human"].includes(intent)) {
    const d = session.demo;
    if (session.stage === "demo_name") {
      const name = String(typed || "").replace(/[^\p{L}\p{M} .'-]/gu, "").trim().slice(0, 40);
      if (name.length < 2) return { session, replies: [text("Please type your *name* (for example: Rohan Desai).")], events };
      d.name = name.replace(/\b\p{L}/gu, (c) => c.toUpperCase());
      session.stage = "demo_business";
      return { session, replies: [list(C.DEMO.askBusiness(d.name), C.DEMO.businessMenu)], events };
    }
    if (session.stage === "demo_business") {
      const row = C.DEMO.businessMenu.sections[0].rows.find((r) => r.id === tapped);
      const biz = row ? row.title : String(typed || "").trim().slice(0, 40);
      if (!biz) return { session, replies: [list(C.DEMO.askBusiness(d.name), C.DEMO.businessMenu)], events };
      d.business = biz; session.stage = "demo_time";
      return { session, replies: [buttons(C.DEMO.askTime, C.DEMO.timeButtons)], events };
    }
    if (session.stage === "demo_time") {
      const b = C.DEMO.timeButtons.find((x) => x.id === tapped);
      const t = b ? b.title : String(typed || "").trim().slice(0, 30);
      if (!t) return { session, replies: [buttons(C.DEMO.askTime, C.DEMO.timeButtons)], events };
      d.time = t;
      if (session.channel === "web") { session.stage = "demo_phone"; return { session, replies: [text(C.DEMO.askPhone)], events }; }
      session.stage = "demo_confirm";
      return { session, replies: [buttons(C.DEMO.confirm(d), C.DEMO.confirmButtons)], events };
    }
    if (session.stage === "demo_phone") {                // website only
      let digits = String(typed || "").replace(/\D/g, "");
      if (digits.length === 12 && digits.startsWith("91")) digits = digits.slice(2);
      if (digits.length === 11 && digits.startsWith("0")) digits = digits.slice(1);
      if (!/^[6-9]\d{9}$/.test(digits)) return { session, replies: [text(C.DEMO.badPhone)], events };
      d.phone = "+91 " + digits.slice(0, 5) + " " + digits.slice(5); session.stage = "demo_confirm";
      return { session, replies: [buttons(C.DEMO.confirm(d), C.DEMO.confirmButtons)], events };
    }
    if (session.stage === "demo_confirm") {
      if (tapped === "demo_yes" || /^(yes|y|confirm|ok|okay|haan|han|ho|हाँ|हो)(?=$|[\s!.,])/i.test(normalise(typed))) {
        session.stage = "answered";
        events.push({ type: "demo_booked", name: d.name, business: d.business, time: d.time, ...(d.phone ? { phone: d.phone } : {}) });
        return { session, replies: [buttons(C.DEMO.done(d), [{ id: "menu", title: "Main menu" }, { id: "end", title: "End chat" }])], events };
      }
      if (tapped === "demo_edit") { session.stage = "demo_name"; session.demo = {}; return { session, replies: [text(C.DEMO.askName)], events }; }
      return { session, replies: [buttons(C.DEMO.confirm(d), C.DEMO.confirmButtons)], events };
    }
  }

  // Everything else: a menu choice, a button, or a typed question
  const r = intent ? answer(intent, session, now, events) : null;
  if (r) return { session, replies: r, events };
  return { session, replies: fallback(session, now, events), events };
}

/*
 * Called by the server when a customer has gone quiet for a while after the bot answered:
 * asks "Were you satisfied?" once (only if the chat is still open and not with the team).
 */
function onIdle(sessionIn) {
  const session = { ...sessionIn };
  if (!["answered", "menu"].includes(session.stage) || session.feedbackAsked) return { session, replies: [] };
  return { session, replies: askFeedback(session) };
}

/* Check the content against WhatsApp's limits (run at start-up and in the tests) */
function checkLimits() {
  const problems = [];
  const btnCheck = (where, btns) => {
    if (btns.length > 3) problems.push(where + ": more than 3 buttons");
    btns.forEach((b) => b.title.length > 20 && problems.push(where + ": button title over 20 characters: " + b.title));
  };
  const listCheck = (where, l) => {
    const rows = l.sections.flatMap((s) => s.rows);
    if (rows.length > 10) problems.push(where + ": more than 10 menu rows");
    if (l.button.length > 20) problems.push(where + ": menu button over 20 characters");
    rows.forEach((r) => {
      if (r.title.length > 24) problems.push(where + ": row title over 24 characters: " + r.title);
      if ((r.description || "").length > 72) problems.push(where + ": row description over 72 characters: " + r.title);
    });
    l.sections.forEach((s) => s.title && s.title.length > 24 && problems.push(where + ": section title over 24 characters"));
  };
  btnCheck("NEXT_BUTTONS", C.NEXT_BUTTONS); btnCheck("PRICING", C.PRICING.buttons); btnCheck("CALL_PROMPT", C.CALL_PROMPT.buttons); btnCheck("FEEDBACK", C.FEEDBACK.buttons); btnCheck("FALLBACK", C.FALLBACK.secondButtons);
  btnCheck("DEMO time", C.DEMO.timeButtons); btnCheck("HUMAN web", C.HUMAN.webButtons); btnCheck("DEMO confirm", C.DEMO.confirmButtons);
  listCheck("MENU", C.MENU); listCheck("DEMO business", C.DEMO.businessMenu);
  Object.entries(C.ANSWERS).forEach(([k, v]) => v.length > 1024 && problems.push("ANSWERS." + k + ": over 1024 characters (button message limit)"));
  // house rules: menu descriptions on one line, and no prices anywhere customers can see
  C.MENU.sections.flatMap((x) => x.rows).forEach((r) => (r.description || "").length > 40 && problems.push("MENU: description longer than one line (40 characters): " + r.title));
  const shown = JSON.stringify([C.WELCOME, C.MENU, C.ANSWERS, C.PRICING, C.CALL_PROMPT, C.CALL_US, C.DEMO.businessMenu, C.DEMO.askName, C.DEMO.askTime, C.HUMAN, C.FEEDBACK, C.FALLBACK, C.NEXT_BUTTONS]);
  if (/₹|\brs\.?\s?\d|\binr\b/i.test(shown)) problems.push("a price (₹ / Rs / INR) appears in a customer message");
  return problems;
}

module.exports = { handle, onIdle, newSession, matchIntent, inOfficeHours, checkLimits, MENU_IDS };

  MODS.bot = module.exports; })({ exports: {} });
  window.AmuwaBot = { bot: MODS.bot, C: MODS.content };
})();
