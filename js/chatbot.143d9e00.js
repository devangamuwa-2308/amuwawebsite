(function(){var w={};function L(f){return w[f.replace("./","")]}(function(f){"use strict";const e={name:"Amuwa Corporation",phone:"+91 99307 60924",phoneE164:"+919930760924",whatsapp:"+91 70390 85118",whatsappE164:"+917039085118",email:"ceo@amuwa.com",website:"https://amuwa.com",demoLink:"https://calendly.com/ceo-amuwa/30min",mapsLink:"https://maps.app.goo.gl/cXuB3MbxhtnVJq7EA",address:"1107 & 1108, Shagun Insignia, Sector 19, Ulwe, Navi Mumbai, Maharashtra 410206",hoursText:"Monday to Saturday, 10:00 AM to 7:00 PM (Sunday closed)",hours:{days:[1,2,3,4,5,6],open:10,close:19}},M=[{id:"demo",title:"Book a free demo"},{id:"menu",title:"Main menu"},{id:"end",title:"End chat"}],v={body:"\u{1F4DE} Prefer to talk? Call us on "+e.phone,buttons:[{id:"call",title:"Call us"}]},N=`*Call us* \u{1F4DE}

Tap the number to call: *`+e.phone+`*
\u{1F559} `+e.hoursText+`
\u2709\uFE0F `+e.email,A=`Namaste \u{1F64F} Welcome to *Amuwa Corporation*!

I'm Amuwa's virtual assistant. I can tell you about our services, book a free demo, or connect you with our team.

Tap *View menu* to choose, or type your question.`,m={header:"Amuwa Corporation",body:"How can I help you today? Choose an option from the menu.",footer:"Type MENU anytime to come back here",button:"View menu",sections:[{title:"Our services",rows:[{id:"wa_api",title:"WhatsApp Business API",description:"Official API, AI chatbot & team inbox"},{id:"ai_calling",title:"AI Calling",description:"AI voice agent answers calls 24/7"},{id:"aiqr",title:"AIQR",description:"Launching soon: QR to WhatsApp chats"},{id:"crocodial",title:"CrocoDial",description:"Track and manage your team's calls"},{id:"more",title:"More services",description:"Meta Ads, blue tick, RCS, CRM & more"}]},{title:"Help",rows:[{id:"demo",title:"Book a free demo",description:"See how it works for your business"},{id:"office",title:"Office address & hours",description:"Visit us in Ulwe, Navi Mumbai"},{id:"human",title:"Talk to our team",description:"Chat with a person from Amuwa"}]}]},c={wa_api:`*WhatsApp Business API* \u{1F4AC}

Reply to every customer in seconds with the official WhatsApp Business API, set up by an Official Meta Business Partner.

\u2022 AI chatbot that answers 24/7
\u2022 Shared team inbox on one number
\u2022 Broadcasts to customers who opted in
\u2022 Leads saved to your CRM

More: https://amuwa.com/whatsapp-business-api.html`,ai_calling:`*AI Calling* \u{1F4DE}

An AI voice agent answers and makes calls for your business 24/7, in all Indian languages, and saves every lead.

\u2022 Never miss a call, even after office hours
\u2022 Reports and call analytics

More: https://amuwa.com/ai-calling.html`,aiqr:`*AIQR* (launching soon) \u{1F533}

AIQR turns every QR scan into an AI-powered WhatsApp conversation and a saved lead, with scan analytics for every location. Made in Navi Mumbai.

Join the early-access list: https://amuwa.com/aiqr.html`,crocodial:`*CrocoDial* \u260E\uFE0F

CrocoDial tracks, manages and analyses your team's calls, connected with WhatsApp, so every conversation becomes an opportunity.

\u2022 Call tracking and recordings in one place
\u2022 Reports for every team member

More: https://amuwa.com/crocodial.html`,more:`*More services from Amuwa* \u2728

\u2022 *Meta Ads:* Facebook & Instagram ads, with Click-to-WhatsApp ads
\u2022 *Meta Verification:* business verification and the WhatsApp blue tick application
\u2022 *RCS Messaging:* branded, verified messages with images and buttons
\u2022 *AI CRM:* every lead saved, scored and followed up automatically
\u2022 *Appointo:* online appointment booking with WhatsApp reminders
\u2022 *Social Media Marketing:* content, posting and engagement
\u2022 *Business Automation:* automated replies, follow-ups and reports
\u2022 *Ad Content Shoot:* photos, reels and ad videos

All services: https://amuwa.com`,meta_ads:`*Meta Ads (Facebook & Instagram)* \u{1F4E3}

Campaign setup, audience targeting, ad creatives and optimisation, with Click-to-WhatsApp ads that bring customers straight into your chat, and a monthly performance report.

More: https://amuwa.com/meta-ads.html`,meta_verify:`*Meta Verification & Blue Tick* \u2705

We check your documents, fix name mismatches, set up your profile and apply for Meta Business Verification and the WhatsApp blue tick for you. Final approval and timing are Meta's decision.

Guide: https://amuwa.com/blog-whatsapp-blue-tick-meta-verification.html`,office:`*Visit us* \u{1F4CD}

Amuwa Corporation
`+e.address+`

\u{1F559} `+e.hoursText+`
\u{1F4DE} `+e.phone+`

Directions: `+e.mapsLink},k={body:`Our plans depend on your business and the features you need \u{1F642}

Book a *free demo* and our team will suggest the right plan for you, or talk to our team now.`,buttons:[{id:"demo",title:"Book a free demo"},{id:"human",title:"Talk to our team"},{id:"menu",title:"Main menu"}]},E={askName:`Great, let's book your *free demo* \u{1F5D3}\uFE0F

What is your *name*?`,askBusiness:p=>"Thanks, "+p+"! Which *business* are you in?",businessMenu:{button:"Choose business",sections:[{title:"Your business",rows:[{id:"biz_real_estate",title:"Real estate"},{id:"biz_jewellery",title:"Jewellery"},{id:"biz_education",title:"Education"},{id:"biz_healthcare",title:"Healthcare & clinics"},{id:"biz_restaurant",title:"Restaurants"},{id:"biz_retail",title:"Retail & e-commerce"},{id:"biz_travel",title:"Travel & hotels"},{id:"biz_beauty",title:"Beauty & wellness"},{id:"biz_manufacturing",title:"Manufacturing"},{id:"biz_other",title:"Other business"}]}]},askTime:"When should our team call you?",timeButtons:[{id:"time_morning",title:"Morning 10\u20131"},{id:"time_afternoon",title:"Afternoon 1\u20134"},{id:"time_evening",title:"Evening 4\u20137"}],askPhone:"What is your *mobile number*? Our team will call you on it.",badPhone:"Please type a 10-digit mobile number (for example 98765 43210).",confirm:p=>`Please confirm your demo request:

\u{1F464} *Name:* `+p.name+`
\u{1F3E2} *Business:* `+p.business+`
\u{1F559} *Call time:* `+p.time+`
\u{1F4F1} *Number:* `+(p.phone||"this WhatsApp number"),confirmButtons:[{id:"demo_yes",title:"Confirm"},{id:"demo_edit",title:"Change details"},{id:"menu",title:"Main menu"}],done:p=>"\u2705 Thank you, "+p.name+`! Your free demo request is booked.

Our team will call you on `+(p.phone||"this number")+" ("+p.time.toLowerCase()+`), Monday to Saturday.

Prefer to pick an exact slot yourself? `+e.demoLink},g={inHours:`Sure \u{1F642} I've told our team. A member of the Amuwa team will reply to you *here on WhatsApp* shortly.

You can also reach us directly:
\u{1F4DE} `+e.phone+`
\u2709\uFE0F `+e.email+`
\u{1F559} `+e.hoursText+`

Type *MENU* anytime to come back to me.`,offHours:`Sure \u{1F642} I've told our team. Our office is closed right now, so a member of the team will reply to you *here on WhatsApp* on the next working day.

You can also reach us directly:
\u{1F4DE} `+e.phone+`
\u2709\uFE0F `+e.email+`
\u{1F559} `+e.hoursText+`

Type *MENU* anytime to come back to me.`,web:`Our team is happy to help you personally \u{1F642}

\u{1F4AC} Chat with a person on WhatsApp: *`+e.whatsapp+`*
\u{1F4DE} Call: *`+e.phone+`*
\u2709\uFE0F `+e.email+`
\u{1F559} `+e.hoursText,webButtons:[{id:"open_wa",title:"Chat on WhatsApp"},{id:"call",title:"Call us"},{id:"menu",title:"Main menu"}]},C={ask:`Before you go \u{1F64F}

*Were you satisfied with our answers?*`,buttons:[{id:"fb_yes",title:"Yes"},{id:"fb_no",title:"No"}],yes:`Thank you for chatting with *Amuwa Corporation*! \u{1F60A} We're glad we could help.

This chat is now closed. Type *Hi* anytime to start again.`,no:`We're sorry we couldn't fully help you \u{1F64F}

Please *call us on `+e.phone+`* and our team will help you personally.
\u{1F559} `+e.hoursText+`

Type *Hi* anytime to start again.`},y={first:"Sorry, I didn't understand that \u{1F914} Please choose an option from the menu, or type words like *price*, *demo*, *WhatsApp API* or *address*.",second:"I want to make sure you get the right help. Would you like to talk to our team, or go back to the menu?",secondButtons:[{id:"human",title:"Talk to our team"},{id:"menu",title:"Main menu"},{id:"end",title:"End chat"}],media:"Thanks! I can read *text messages* only. Please type your question, or tap *View menu*.",closedHint:"Type *Hi* to start a new chat with Amuwa's assistant."},S=[{id:"end",words:["bye","end","end chat","exit","stop chat","thank you","thanks","thx","ok bye","dhanyavad","dhanyawad","shukriya","\u092C\u093E\u092F","\u0927\u0928\u094D\u092F\u0935\u093E\u0926"]},{id:"menu",words:["hi","hii","hello","hey","menu","main menu","start","namaste","namaskar","hola","your services","services","service","\u0928\u092E\u0938\u094D\u0924\u0947","\u0928\u092E\u0938\u094D\u0915\u093E\u0930","\u092E\u0947\u0928\u0942"]},{id:"call",words:["call us","to call","call you","phone number","contact number","mobile number","your number","number","phone","contact","call karo","\u092B\u094B\u0928","\u0928\u0902\u092C\u0930"]},{id:"human",words:["agent","human","person","team","executive","talk to","call me","callback","call back","customer care","support","baat karni","\u092C\u093E\u0924"]},{id:"demo",words:["demo","book","appointment","meeting","consultation","\u0921\u0947\u092E\u094B"]},{id:"pricing",words:["price","pricing","cost","charges","rate","plan","plans","fees","kitna","kitne","kiti","\u0915\u093F\u0902\u092E\u0924","\u0915\u093F\u0924\u0928\u093E","\u0926\u093E\u092E","\u092A\u0948\u0938\u0947"]},{id:"meta_verify",words:["blue tick","green tick","verification","verified","verify","badge"]},{id:"wa_api",words:["whatsapp api","whatsapp business","business api","api","chatbot","bulk message","broadcast","whatsapp marketing"]},{id:"ai_calling",words:["ai calling","calling","voice","call agent","ivr"]},{id:"meta_ads",words:["ads","advertis","facebook","instagram","meta ads","marketing","leads"]},{id:"aiqr",words:["aiqr","qr","qr code"]},{id:"office",words:["address","location","office","where","map","visit","timing","hours","open","pata","\u092A\u0924\u093E","\u0911\u092B\u093F\u0938"]},{id:"crocodial",words:["crocodial","croco dial","call tracking","call management","call recording"]},{id:"more",words:["rcs","appointo","crm","automation","social media","shoot","website","other services","more services"]}];f.exports={BUSINESS:e,NEXT_BUTTONS:M,CALL_PROMPT:v,CALL_US:N,WELCOME:A,MENU:m,ANSWERS:c,PRICING:k,DEMO:E,HUMAN:g,FEEDBACK:C,FALLBACK:y,KEYWORDS:S},w.content=f.exports})({exports:{}}),(function(f){"use strict";const e=L("./content"),M=e.MENU.sections.flatMap(s=>s.rows.map(n=>n.id)),v=720*60*1e3,N=1440*60*1e3;function A(s){return{channel:s||"whatsapp",stage:"new",fails:0,demo:{},humanUntil:0,feedbackAsked:!1,lastSeen:0}}const m=s=>({kind:"text",body:s}),c=(s,n)=>({kind:"buttons",body:s,buttons:n}),k=(s,n)=>({kind:"list",body:s,...n}),E=()=>({kind:"contact"}),g=()=>k(e.MENU.body,e.MENU),C=()=>c(e.CALL_PROMPT.body,e.CALL_PROMPT.buttons);function y(s){return String(s||"").toLowerCase().replace(/[’']/g,"").replace(/\s+/g," ").trim()}function S(s){return s.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")}function p(s){const n=y(s);if(!n)return null;if(/^\d{1,2}$/.test(n)){const a=parseInt(n,10);return a>=1&&a<=M.length?M[a-1]:null}let o=null,t=0;for(const a of e.KEYWORDS)for(const u of a.words)(/^[\x00-\x7F]+$/.test(u)?new RegExp("(^|[^a-z0-9])"+S(u)+(u.length<=4?"($|[^a-z0-9])":""),"i"):new RegExp(S(u))).test(n)&&u.length>t&&(o=a.id,t=u.length);return o}function O(s){const n=new Date(s+198e5),o=n.getUTCDay(),t=n.getUTCHours()+n.getUTCMinutes()/60;return e.BUSINESS.hours.days.includes(o)&&t>=e.BUSINESS.hours.open&&t<e.BUSINESS.hours.close}function _(s,n,o,t){switch(s){case"menu":return n.stage="menu",n.fails=0,[g()];case"demo":return n.stage="demo_name",n.demo={},[m(e.DEMO.askName)];case"human":return n.channel==="web"?(n.stage="answered",n.fails=0,t.push({type:"handover",channel:"web"}),[c(e.HUMAN.web,e.HUMAN.webButtons)]):(n.stage="human",n.humanUntil=o+v,t.push({type:"handover",inHours:O(o)}),[m(O(o)?e.HUMAN.inHours:e.HUMAN.offHours)]);case"end":return T(n);case"pricing":return n.stage="answered",n.fails=0,[c(e.PRICING.body,e.PRICING.buttons),C()];case"call":return n.stage="answered",n.fails=0,[c(e.CALL_US,[{id:"menu",title:"Main menu"},{id:"end",title:"End chat"}]),E()];default:return e.ANSWERS[s]?(n.stage="answered",n.fails=0,[c(e.ANSWERS[s],e.NEXT_BUTTONS),C()]):null}}function T(s){return s.stage="feedback",s.feedbackAsked=!0,[c(e.FEEDBACK.ask,e.FEEDBACK.buttons)]}function I(s,n,o){return s.fails+=1,s.fails===1?[m(e.FALLBACK.first),g()]:s.fails===2?[c(e.FALLBACK.second,e.FALLBACK.secondButtons)]:(s.fails=0,_("human",s,n,o))}function U(s,n,o=Date.now()){const t={...A(),...s||{},demo:{...s&&s.demo||{}}},a=[],u=[],d=n.type==="button"||n.type==="list"?n.id:null,i=n.type==="text"?n.text:null,h=d||p(i);if(t.stage==="human"&&o<t.humanUntil)return h==="menu"&&(d||/\bmenu\b/i.test(i||""))?(t.lastSeen=o,{session:t,replies:_("menu",t,o,a),events:a}):(t.lastSeen=o,a.push({type:"message_for_team"}),{session:t,replies:[],events:a});const P=t.stage==="new"||t.stage==="closed"||o-t.lastSeen>N;if(t.lastSeen=o,P){t.stage="menu",t.fails=0,t.feedbackAsked=!1;const l=h&&h!=="menu"&&h!=="end"?_(h,t,o,a):null;return{session:t,replies:[m(e.WELCOME),...l||[g()]],events:a}}if(n.type==="media")return{session:t,replies:[m(e.FALLBACK.media),g()],events:a};if(t.stage==="feedback"){if(d==="fb_yes"||/^(yes|y|haan|han|ha|ho|हाँ|हां|हो)(?=$|[\s!.,])/i.test(y(i)))return t.stage="closed",a.push({type:"feedback",satisfied:!0}),{session:t,replies:[m(e.FEEDBACK.yes)],events:a};if(d==="fb_no"||/^(no|n|nahi|nahin|nai|nako|नहीं|नाही|नको)(?=$|[\s!.,])/i.test(y(i)))return t.stage="closed",a.push({type:"feedback",satisfied:!1}),{session:t,replies:[m(e.FEEDBACK.no),E()],events:a}}if(t.stage.startsWith("demo_")&&!["menu","end","human"].includes(h)){const l=t.demo;if(t.stage==="demo_name"){const r=String(i||"").replace(/[^\p{L}\p{M} .'-]/gu,"").trim().slice(0,40);return r.length<2?{session:t,replies:[m("Please type your *name* (for example: Rohan Desai).")],events:a}:(l.name=r.replace(/\b\p{L}/gu,b=>b.toUpperCase()),t.stage="demo_business",{session:t,replies:[k(e.DEMO.askBusiness(l.name),e.DEMO.businessMenu)],events:a})}if(t.stage==="demo_business"){const r=e.DEMO.businessMenu.sections[0].rows.find(B=>B.id===d),b=r?r.title:String(i||"").trim().slice(0,40);return b?(l.business=b,t.stage="demo_time",{session:t,replies:[c(e.DEMO.askTime,e.DEMO.timeButtons)],events:a}):{session:t,replies:[k(e.DEMO.askBusiness(l.name),e.DEMO.businessMenu)],events:a}}if(t.stage==="demo_time"){const r=e.DEMO.timeButtons.find(B=>B.id===d),b=r?r.title:String(i||"").trim().slice(0,30);return b?(l.time=b,t.channel==="web"?(t.stage="demo_phone",{session:t,replies:[m(e.DEMO.askPhone)],events:a}):(t.stage="demo_confirm",{session:t,replies:[c(e.DEMO.confirm(l),e.DEMO.confirmButtons)],events:a})):{session:t,replies:[c(e.DEMO.askTime,e.DEMO.timeButtons)],events:a}}if(t.stage==="demo_phone"){let r=String(i||"").replace(/\D/g,"");return r.length===12&&r.startsWith("91")&&(r=r.slice(2)),r.length===11&&r.startsWith("0")&&(r=r.slice(1)),/^[6-9]\d{9}$/.test(r)?(l.phone="+91 "+r.slice(0,5)+" "+r.slice(5),t.stage="demo_confirm",{session:t,replies:[c(e.DEMO.confirm(l),e.DEMO.confirmButtons)],events:a}):{session:t,replies:[m(e.DEMO.badPhone)],events:a}}if(t.stage==="demo_confirm")return d==="demo_yes"||/^(yes|y|confirm|ok|okay|haan|han|ho|हाँ|हो)(?=$|[\s!.,])/i.test(y(i))?(t.stage="answered",a.push({type:"demo_booked",name:l.name,business:l.business,time:l.time,...l.phone?{phone:l.phone}:{}}),{session:t,replies:[c(e.DEMO.done(l),[{id:"menu",title:"Main menu"},{id:"end",title:"End chat"}])],events:a}):d==="demo_edit"?(t.stage="demo_name",t.demo={},{session:t,replies:[m(e.DEMO.askName)],events:a}):{session:t,replies:[c(e.DEMO.confirm(l),e.DEMO.confirmButtons)],events:a}}const D=h?_(h,t,o,a):null;return D?{session:t,replies:D,events:a}:{session:t,replies:I(t,o,a),events:a}}function R(s){const n={...s};return!["answered","menu"].includes(n.stage)||n.feedbackAsked?{session:n,replies:[]}:{session:n,replies:T(n)}}function W(){const s=[],n=(a,u)=>{u.length>3&&s.push(a+": more than 3 buttons"),u.forEach(d=>d.title.length>20&&s.push(a+": button title over 20 characters: "+d.title))},o=(a,u)=>{const d=u.sections.flatMap(i=>i.rows);d.length>10&&s.push(a+": more than 10 menu rows"),u.button.length>20&&s.push(a+": menu button over 20 characters"),d.forEach(i=>{i.title.length>24&&s.push(a+": row title over 24 characters: "+i.title),(i.description||"").length>72&&s.push(a+": row description over 72 characters: "+i.title)}),u.sections.forEach(i=>i.title&&i.title.length>24&&s.push(a+": section title over 24 characters"))};n("NEXT_BUTTONS",e.NEXT_BUTTONS),n("PRICING",e.PRICING.buttons),n("CALL_PROMPT",e.CALL_PROMPT.buttons),n("FEEDBACK",e.FEEDBACK.buttons),n("FALLBACK",e.FALLBACK.secondButtons),n("DEMO time",e.DEMO.timeButtons),n("HUMAN web",e.HUMAN.webButtons),n("DEMO confirm",e.DEMO.confirmButtons),o("MENU",e.MENU),o("DEMO business",e.DEMO.businessMenu),Object.entries(e.ANSWERS).forEach(([a,u])=>u.length>1024&&s.push("ANSWERS."+a+": over 1024 characters (button message limit)")),e.MENU.sections.flatMap(a=>a.rows).forEach(a=>(a.description||"").length>40&&s.push("MENU: description longer than one line (40 characters): "+a.title));const t=JSON.stringify([e.WELCOME,e.MENU,e.ANSWERS,e.PRICING,e.CALL_PROMPT,e.CALL_US,e.DEMO.businessMenu,e.DEMO.askName,e.DEMO.askTime,e.HUMAN,e.FEEDBACK,e.FALLBACK,e.NEXT_BUTTONS]);return/₹|\brs\.?\s?\d|\binr\b/i.test(t)&&s.push("a price (\u20B9 / Rs / INR) appears in a customer message"),s}f.exports={handle:U,onIdle:R,newSession:A,matchIntent:p,inOfficeHours:O,checkLimits:W,MENU_IDS:M},w.bot=f.exports})({exports:{}}),window.AmuwaBot={bot:w.bot,C:w.content}})();
