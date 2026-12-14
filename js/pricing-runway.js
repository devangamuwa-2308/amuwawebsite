/* Pricing page runway sections. Built by tools/make_pricing_runway.py: edit prices there, not here. */
(function(){
"use strict";
var ICON={
  chat:'<path d="M21 11.5a8.4 8.4 0 0 1-12.3 7.4L3 21l1.9-5.7A8.4 8.4 0 1 1 21 11.5z"/>',
  msg:'<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/><path d="M8 9h8M8 13h5"/>',
  badge:'<path d="M12 2l2.4 1.8 3-.2.9 2.9 2.5 1.7-1 2.8 1 2.8-2.5 1.7-.9 2.9-3-.2L12 22l-2.4-1.8-3 .2-.9-2.9-2.5-1.7 1-2.8-1-2.8 2.5-1.7.9-2.9 3 .2z"/><path d="m8.5 12 2.5 2.5 4.5-5"/>',
  phone:'<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.9.6 2.8.7a2 2 0 0 1 1.7 2z"/>',
  gear:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>',
  qr:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM21 14v.01M14 21h.01M17 21h4v-4"/>',
  globe:'<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/>',
  users:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>',
  dial:'<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M19 10v2a7 7 0 0 1-14 0v-2M12 19v3"/>',
  cal:'<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18M9 16l2 2 4-4"/>',
  bolt:'<path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"/>',
  video:'<rect x="2" y="5" width="14" height="14" rx="2"/><path d="m16 10 6-3v10l-6-3"/>',
  spark:'<path d="M12 3l1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2z"/>',
  cam:'<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3z"/><circle cx="12" cy="13" r="3"/>',
  target:'<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>'
};
function qr(){var s="",seed=11;for(var r=0;r<13;r++)for(var c=0;c<13;c++){var f=(r<4&&c<4)||(r<4&&c>8)||(r>8&&c<4);var e=f&&(r===0||r===3||c===0||c===3||c===9||c===12||r===9||r===12||((r===1||r===2)&&(c===1||c===2||c===10||c===11))||((r===10||r===11)&&(c===1||c===2)));
  seed=(seed*9301+49297)%233280;s+='<i'+((f?e:seed/233280>.5)?'':' class="o"')+'></i>';}return s;}
var W8=function(c){var d=[-.1,-.5,-.2,-.8,-.3,-.6,-.15,-.7];return '<div class="wave">'+d.map(function(x){return '<i style="background:'+c+';animation-delay:'+x+'s"></i>';}).join("")+'</div>';};

/* phone screens: each one explains its service in pictures */
var S={
wa:'<div class="scr" style="background:#ECE5DD"><div style="background:#0F7A6C;color:#fff;padding:3.4em 1.1em .9em"><div class="row"><span class="av" style="background:#36B37E">YS</span><div><b>Your Store</b> <span class="chip" style="background:rgba(255,255,255,.2);color:#fff">✓ Verified</span><br><small style="opacity:.8;font-size:.8em">Replies instantly</small></div></div></div>'+
   '<div class="pad" style="padding-top:.9em;gap:.45em"><div class="bub outb">Hi! Is this available in gold?</div><div class="bub in">Yes! Here’s our catalogue ✨<br><small style="color:#6B7080">Auto-reply · 2 sec</small></div>'+
   '<div class="box" style="padding:0;overflow:hidden;width:80%"><i style="display:block;height:6em;background:linear-gradient(135deg,#F7D88B,#E8A93B 60%,#C77F1A)"></i><div style="padding:.5em .7em;font-size:.9em"><b>22K Gold Chain</b><br><span class="mut">View catalogue</span></div></div>'+
   '<div style="display:grid;gap:.3em;width:80%"><span class="sbtn" style="background:#fff;color:#0F7A6C">Book a store visit</span><span class="sbtn" style="background:#fff;color:#0F7A6C">Talk to the team</span></div></div></div>',
rcs:'<div class="scr" style="background:#F4F6FB"><div class="pad"><div class="row"><span class="av" style="background:#0277BD">YB</span><div><b>YourBrand</b><br><span style="color:#3B5BC4;font-size:.8em;font-weight:600">✓ Verified business</span></div></div>'+
   '<p class="mut" style="text-align:center">In the normal Messages app · no app download</p>'+
   '<div class="box" style="padding:0;overflow:hidden;width:86%"><i style="display:block;height:7.5em;background:linear-gradient(135deg,#B9E4FF,#039BE5 55%,#3B5BC4)"></i><div style="padding:.6em .8em"><b>Weekend offer</b><br><span class="mut">Images, carousels and buttons</span></div>'+
   '<span class="sbtn" style="color:#3B5BC4;border-top:1px solid #EEF0F5;border-radius:0">Shop now</span><span class="sbtn" style="color:#3B5BC4;border-top:1px solid #EEF0F5;border-radius:0">Call us</span></div>'+
   '<div class="row" style="justify-content:flex-end;font-size:.8em;color:#3B5BC4;font-weight:600">Read ✓✓</div></div></div>',
tick:'<div class="scr" style="background:linear-gradient(180deg,#FFF4E6,#fff 55%)"><div class="pad" style="align-items:center;text-align:center"><span class="lab">Business profile</span>'+
   '<span class="av" style="width:5em;height:5em;font-size:1.4em;background:linear-gradient(135deg,#FB8C00,#E53935);margin-top:.4em">YB</span><div class="h">YourBrand <span style="color:#1D9BF0">●✓</span></div><p class="mut">Verified business · trusted brand</p>'+
   '<div class="box" style="width:100%;text-align:left;display:grid;gap:.6em;margin-top:.4em">'+
   '<div class="step"><b style="background:#2E9E6B">✓</b><div><b>Meta Business Verification</b><br><span class="mut">Documents checked</span></div></div>'+
   '<div class="step"><b style="background:#2E9E6B">✓</b><div><b>Blue tick application</b><br><span class="mut">We handle it for you</span></div></div>'+
   '<div class="step"><b style="background:#FB8C00">3</b><div><b>Meta decides</b><br><span class="mut">Final approval is Meta’s</span></div></div></div></div></div>',
call:'<div class="scr" style="background:linear-gradient(180deg,#E7F6EE,#fff 60%)"><div class="pad" style="align-items:center;text-align:center"><span class="lab">AI agent on a call</span>'+
   '<span class="av" style="width:6em;height:6em;font-size:1.5em;background:linear-gradient(135deg,#2E9E6B,#1F7A4F);box-shadow:0 0 0 .8em rgba(46,158,107,.12);margin-top:.8em">AI</span>'+
   '<div class="h" style="margin-top:.6em">Calling a new enquiry</div><p class="mut">01:24 · Hindi</p>'+W8("#2E9E6B")+
   '<div class="box" style="width:100%;text-align:left"><b style="font-size:.9em">Call summary</b><p class="mut" style="margin-top:.2em">Interested in 2BHK · site visit Saturday 11 AM</p><span class="chip ok" style="margin-top:.4em">Saved to CRM</span></div>'+
   '<div class="row" style="flex-wrap:wrap;justify-content:center;gap:.3em">'+["Hindi","Marathi","English","Tamil","+4"].map(function(l){return '<span class="chip" style="background:#fff;color:#16181D;box-shadow:inset 0 0 0 1px rgba(0,0,0,.08)">'+l+'</span>';}).join("")+'</div></div></div>',
aiqr:'<div class="scr" style="background:linear-gradient(180deg,#EEF1FA,#fff 60%)"><div class="pad" style="text-align:center"><span class="lab">At your counter</span><div class="h">Scan &amp; save</div>'+
   '<div class="qrc">'+qr()+'</div><p class="mut" style="font-size:.75em">Sample design</p>'+
   '<div class="box row" style="text-align:left"><span class="spinw"></span><div><b style="font-size:.95em">Spin the wheel</b><br><span class="mut">Coupon sent on WhatsApp</span></div></div>'+
   '<div class="box row" style="text-align:left"><span class="chip ok">+1</span><div style="font-size:.9em"><b>Customer saved</b><br><span class="mut">Name and number in your list</span></div></div></div></div>',
web:'<div class="scr" style="background:#FFF8F3"><div class="row" style="justify-content:space-between;padding:3.6em 1.1em .7em;font-weight:600;font-size:.9em">yourstore.in<span class="chip ok">Google ✓</span></div>'+
   '<div style="margin:0 1em;border-radius:1em;height:9.5em;background:linear-gradient(150deg,#FFD9D2,#F6A6B8 50%,#C985E6);padding:1em;display:flex;align-items:flex-end;color:#fff"><b style="font-size:1.3em;line-height:1.15">Fresh flowers,<br>delivered today</b></div>'+
   '<span class="sbtn" style="margin:.8em 1em 0;background:#16181D;color:#fff">Order on WhatsApp</span><div class="grid2" style="margin:.7em 1em"><i style="height:3.6em;border-radius:.8em;background:#F1E6DE"></i><i style="height:3.6em;border-radius:.8em;background:#E8E2F7"></i></div>'+
   '<div class="box" style="position:absolute;right:.9em;bottom:1em;left:3em;font-size:.85em"><b style="display:flex;gap:.4em;align-items:center"><i style="width:.6em;height:.6em;border-radius:50%;background:#2E9E6B"></i>AI sales agent · 24x7</b>Hi! Want same-day delivery to Vashi?</div></div>',
crm:'<div class="scr" style="background:#F6F5FD"><div class="pad"><span class="lab">Your CRM today</span><div class="grid2"><div class="kpi"><b>38</b><span>New leads</span></div><div class="kpi"><b>12</b><span>Follow-ups due</span></div></div>'+
   '<div class="box" style="display:grid;gap:.5em"><b style="font-size:.9em">Pipeline</b>'+[["New","#3B5BC4","80%"],["Contacted","#6D3FD0","55%"],["Demo","#FB8C00","35%"],["Won","#2E9E6B","20%"]].map(function(r){return '<div style="font-size:.8em"><div class="row" style="justify-content:space-between"><span>'+r[0]+'</span></div><div class="mbar"><i style="width:'+r[2]+';background:'+r[1]+'"></i></div></div>';}).join("")+'</div>'+
   '<div class="box row"><span class="av" style="background:#6D3FD0">R</span><div style="font-size:.85em"><b>Reminder · Bhishi</b><br><span class="mut">Due tomorrow, auto-sent</span></div></div></div></div>',
dial:'<div class="scr"><div class="pad"><span class="lab">Business calls</span><div class="box row" style="justify-content:space-between"><div><b style="font-size:1.1em">+91 98XXX XX210</b><br><span class="mut">Incoming · new enquiry</span></div><span class="av" style="background:#2E9E6B">☎</span></div>'+
   [["Missed","Called back in 2 min","#E53935"],["Answered","Recording saved","#2E9E6B"],["Answered","Follow-up set for Mon","#2E9E6B"],["Outgoing","4 min 12 s","#3B5BC4"]].map(function(r){return '<div class="row" style="justify-content:space-between;font-size:.88em;padding:.35em 0;border-bottom:1px solid #F0F1F5"><span class="row"><i style="width:.55em;height:.55em;border-radius:50%;background:'+r[2]+'"></i>'+r[0]+'</span><span class="mut">'+r[1]+'</span></div>';}).join("")+
   '<div class="grid2" style="margin-top:auto"><div class="kpi"><b>0</b><span>Missed today</span></div><div class="kpi"><b>27</b><span>Calls tracked</span></div></div></div></div>',
appt:'<div class="scr" style="background:#FDF3F7"><div class="pad"><span class="lab">Book an appointment</span><div class="h">Thursday, 11 Dec</div>'+
   '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:.4em">'+["10:00","11:30","12:00","2:00","3:30","5:00"].map(function(t,i){return '<span class="sbtn" style="padding:.5em;font-size:.85em;'+(i===3?'background:#D81B60;color:#fff':'background:#fff;box-shadow:inset 0 0 0 1px rgba(0,0,0,.08)')+'">'+t+'</span>';}).join("")+'</div>'+
   '<div class="box"><b style="font-size:.9em">Confirmed ✓</b><p class="mut">Thu 2:00 PM · Dr. Rao Clinic</p></div>'+
   '<div class="bub in" style="background:#DCF8C6;max-width:90%">Reminder: your appointment is tomorrow at 2:00 PM</div><span class="mut" style="font-size:.75em">Sent automatically on WhatsApp</span></div></div>',
auto:'<div class="scr" style="background:#F7F8FC"><div class="pad"><span class="lab">One workflow</span>'+
   [["New enquiry arrives","#3B5BC4","msg"],["Lead saved and tagged","#6D3FD0","users"],["WhatsApp reply sent","#2E9E6B","chat"],["Team task created","#FB8C00","cal"],["Daily report emailed","#D81B60","bolt"]].map(function(r,i){return (i?'<i style="display:block;width:2px;height:.9em;background:#D6DAE6;margin-left:1.55em"></i>':'')+'<div class="box row" style="padding:.55em .7em"><span class="av" style="width:2em;height:2em;border-radius:.6em;background:'+r[1]+'"><svg viewBox="0 0 24 24" style="width:1.1em;height:1.1em;fill:none;stroke:#fff;stroke-width:2">'+ICON[r[2]]+'</svg></span><span style="font-size:.88em;font-weight:500">'+r[0]+'</span></div>';}).join("")+
   '<span class="chip ok" style="align-self:flex-start">Runs by itself</span></div></div>',
vid:'<div class="scr" style="background:#0F1020"><div style="flex:1;position:relative;background:radial-gradient(70% 50% at 50% 40%,#3B5BC4,#1A1C3A 70%);display:grid;place-items:center">'+
   '<div style="position:absolute;top:4em;left:1em;right:1em;color:#fff"><span class="chip" style="background:rgba(255,255,255,.15);color:#fff">AI video · 0:45</span></div>'+
   '<div style="width:7em;height:7em;border-radius:1.4em;background:linear-gradient(135deg,#FDD835,#FB8C00);transform:perspective(20em) rotateY(-25deg) rotateX(10deg);box-shadow:1.2em 1.4em 2.4em rgba(0,0,0,.45);display:grid;place-items:center;text-align:center;color:#16181D;font-weight:700;font-size:1.3em;line-height:1.1">NEW<br>IN</div>'+
   '<div class="play" style="position:absolute;left:1em;bottom:4.2em"></div>'+
   '<div style="position:absolute;left:1em;right:1em;bottom:1.2em;color:#fff"><b style="font-size:1.1em">Your offer, in 3D</b><div class="mbar" style="background:rgba(255,255,255,.2);margin-top:.5em"><i style="width:45%;background:#fff"></i></div></div></div></div>',
soc:'<div class="scr"><div class="pad" style="gap:.6em"><div class="row"><span class="av" style="background:#6D3FD0">YB</span><div><b style="font-size:.95em">yourbrand</b><br><span class="mut">Facebook + Instagram</span></div></div>'+
   '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:.25em">'+["#3B5BC4","#D81B60","#FB8C00","#2E9E6B","#6D3FD0","#039BE5","#E53935","#FDD835","#43A047"].map(function(c,i){return '<i style="aspect-ratio:1;border-radius:.4em;background:linear-gradient(135deg,'+c+','+c+'99);position:relative">'+(i%3===0?'<span style="position:absolute;right:.3em;top:.3em;width:0;height:0;border-left:.5em solid #fff;border-top:.3em solid transparent;border-bottom:.3em solid transparent"></span>':'')+'</i>';}).join("")+'</div>'+
   '<div class="box"><b style="font-size:.9em">This week</b><div class="row" style="justify-content:space-between;margin-top:.4em">'+["M","T","W","T","F","S","S"].map(function(d){return '<span style="text-align:center;font-size:.75em"><i style="display:block;width:1.4em;height:1.4em;border-radius:50%;background:#2E9E6B;margin-bottom:.2em"></i>'+d+'</span>';}).join("")+'</div><p class="mut" style="margin-top:.4em">Posted every day ✓</p></div></div></div>',
shoot:'<div class="scr" style="background:#111"><div style="flex:1;position:relative;background:linear-gradient(160deg,#F6E7D7,#E7C9A9 50%,#B98A63)">'+
   '<div style="position:absolute;inset:3.6em 1em 6em;border:1.5px solid rgba(255,255,255,.85);border-radius:.6em"><i style="position:absolute;left:33%;top:0;bottom:0;border-left:1px solid rgba(255,255,255,.45)"></i><i style="position:absolute;left:66%;top:0;bottom:0;border-left:1px solid rgba(255,255,255,.45)"></i><i style="position:absolute;top:33%;left:0;right:0;border-top:1px solid rgba(255,255,255,.45)"></i><i style="position:absolute;top:66%;left:0;right:0;border-top:1px solid rgba(255,255,255,.45)"></i>'+
   '<span style="position:absolute;left:50%;top:50%;width:5em;height:6.5em;transform:translate(-50%,-45%);border-radius:1em 1em .6em .6em;background:linear-gradient(180deg,#fff,#EDE3D8);box-shadow:0 1em 1.6em rgba(0,0,0,.25)"></span></div>'+
   '<span class="chip" style="position:absolute;top:3.8em;left:1.4em;background:#E53935;color:#fff">● REC · Reel</span>'+
   '<div class="row" style="position:absolute;left:0;right:0;bottom:1.4em;justify-content:center;gap:1.6em"><span style="color:#fff;font-size:.8em">PHOTO</span><span style="width:3.4em;height:3.4em;border-radius:50%;border:.3em solid #fff;background:#E53935"></span><span style="color:#fff;font-size:.8em;font-weight:600">VIDEO</span></div></div></div>',
ads:'<div class="scr" style="background:#F4F6FB"><div class="pad" style="gap:.55em"><span class="lab">Your campaign</span>'+
   '<div class="box" style="padding:0;overflow:hidden"><div class="row" style="padding:.5em .7em"><span class="av" style="width:1.8em;height:1.8em;background:#D81B60">YB</span><div style="font-size:.85em"><b>yourbrand</b> · <span class="mut">Sponsored</span></div></div><i style="display:block;height:6.2em;background:linear-gradient(135deg,#1D2B64,#3B5BC4 50%,#D81B60)"></i><span class="sbtn" style="background:#E7F6EE;color:#1F7A4F;border-radius:0">Send WhatsApp message</span></div>'+
   '<div class="grid2"><div class="kpi"><b>10,000</b><span>Local reach*</span></div><div class="kpi"><b>100</b><span>Leads*</span></div></div>'+
   '<div class="box" style="font-size:.82em"><div class="row" style="justify-content:space-between"><b>Awareness → Leads → Sales</b></div><div class="mbar" style="margin-top:.45em"><i style="width:66%;background:linear-gradient(90deg,#3B5BC4,#D81B60)"></i></div></div>'+
   '<span class="mut" style="font-size:.72em">*Up to. Depends on your product and service.</span></div></div>'
};

var SECTIONS=[{"id":"channel","no":"01","name":"Channel","col":"#E53935","title":"Reach customers where they already are","sub":"WhatsApp, RCS and a verified brand.","items":[{"name":"WhatsApp Business API","anchor":"whatsapp-business-api","screen":"wa","tone":"rgba(15,122,108,.24)","col":"#0F7A6C","tint":"#E3F3F0","ic":"chat","tag":"Flexible plans for every business. Official WhatsApp Business API with automation, set up and supported by our team.","plans":[{"n":"Monthly","p":2000,"u":"per month · pay month by month","badge":"Monthly"},{"n":"6 Months","p":8000,"u":"for 6 months · save ₹4,000"},{"n":"12 Months","p":12000,"u":"for 12 months · save ₹12,000","best":1}],"inc":["Official WhatsApp Business API","Automation built in","Support on phone, WhatsApp and email","Enterprise plans available on request"],"note":"WhatsApp conversation charges are billed by Meta at Meta's rates.","pins":[[0.62,0.15,"Verified business name","Customers see your brand, not a number."],[0.4,0.37,"Instant auto-replies","Answers questions even when your team is busy."],[0.58,0.74,"Buttons and catalogue","Customers book, buy or talk to the team in one tap."]]},{"name":"RCS Messaging","anchor":"rcs-messaging","screen":"rcs","tone":"rgba(3,155,229,.24)","col":"#0277BD","tint":"#E6F5FC","ic":"msg","tag":"Branded, verified rich messages in the SMS inbox.","plans":[{"n":"Yearly plan","p":8000,"u":"per year · 1 year of access","badge":"1 year","best":1}],"inc":["Your logo and verified brand name","Images, carousels and buttons","Read receipts and delivery reports"],"note":"Billed once a year.","pins":[[0.36,0.15,"Logo and verified name","Your brand shows at the top of every message."],[0.62,0.45,"Rich cards","Images, offers and carousels, right in Messages."],[0.4,0.83,"Read receipts","See who opened your message."]]},{"name":"Meta Verification & Blue Tick","anchor":"meta-verification-blue-tick","screen":"tick","tone":"rgba(251,140,0,.24)","col":"#E67C00","tint":"#FFF4E6","ic":"badge","tag":"Verified business, trusted brand.","plans":[{"n":"One-time payment","p":35000,"u":"pay once · verification + blue tick application","badge":"One-time","best":1}],"inc":["Meta Business Verification","Blue tick application handled for you","Final approval is Meta's decision"],"note":"One-time payment.","pins":[[0.6,0.33,"The blue tick","Shows customers you are the real business."],[0.38,0.6,"We do the paperwork","Verification and application handled for you."],[0.62,0.8,"Meta decides","Approval is Meta's final decision."]]}]},{"id":"ai-system","no":"02","name":"AI System","col":"#039BE5","title":"Automate replies, calls, bookings and follow-ups","sub":"Seven AI tools that keep working when your team is busy.","items":[{"name":"AI Calling","anchor":"ai-calling","screen":"call","tone":"rgba(46,158,107,.26)","col":"#1F7A4F","tint":"#E7F6EE","ic":"phone","tag":"Smart calls. Real results. All Indian languages.","plans":[{"n":"Monthly plan","p":8000,"u":"per month · unlimited call handling","badge":"Monthly plan","best":1},{"n":"One-time setup","p":10000,"u":"once, to start · tailored to your business","badge":"Setup"}],"inc":["AI Calling platform access","All Indian languages","Reports and analytics","Priority support"],"note":"Call charges: ₹5 per minute, pay only for what you use. Setup is ₹10,000 once.","pins":[[0.62,0.27,"Calls every new enquiry","Your AI agent calls in seconds, day or night."],[0.38,0.49,"Speaks their language","Hindi, Marathi, English, Tamil and more."],[0.6,0.66,"Saves the summary","Each call's result goes straight to your CRM."]]},{"name":"AIQR","anchor":"aiqr","soon":"Launching soon","screen":"aiqr","tone":"rgba(59,91,196,.26)","col":"#3B5BC4","tint":"#EEF1FA","ic":"qr","tag":"One QR. Every customer saved. Up to 15 days free trial on every plan.","plans":[{"n":"Basic","p":5000,"u":"per year · up to 100 customers"},{"n":"Startup","p":10000,"u":"per year · unlimited scans, Meta-verified WhatsApp","best":1},{"n":"Enterprise combo","p":25000,"u":"per year · AIQR + WebTara website","badge":"Best value","hl":1}],"inc":["Coupon codes and Spin the Wheel","5,000 to 10,000 WhatsApp messages","Client dashboard and links","Up to 15 days free trial"],"note":"Yearly plans. Want call tracking too? Add CrocoDial for ₹3,000 setup.","pins":[[0.62,0.3,"One QR at your counter","Customers scan with their phone camera."],[0.38,0.62,"Spin the wheel","A fun coupon arrives on WhatsApp."],[0.6,0.79,"Every customer saved","Names and numbers build your own list."]]},{"name":"AI Website (WebTara)","anchor":"ai-website","soon":"Coming soon","screen":"web","tone":"rgba(216,27,96,.18)","col":"#C2185B","tint":"#FCE8F0","ic":"globe","tag":"An AI-built website with a 24x7 AI sales agent.","plans":[{"n":"WebTara add-on","p":10000,"u":"add-on · also in the AIQR Enterprise combo","badge":"Add-on","best":1}],"inc":["AI-built website with your business info","24x7 AI sales agent on your site","SEO, AEO and GEO friendly","Get found on Google and Google Business Profile"],"note":"Add-on to any plan.","pins":[[0.4,0.3,"Your own website","Built for you with your business details."],[0.62,0.5,"Orders on WhatsApp","Visitors message you in one tap."],[0.58,0.86,"24x7 AI sales agent","Answers visitors even at midnight."]]},{"name":"AI CRM","anchor":"ai-crm","screen":"crm","tone":"rgba(109,63,208,.22)","col":"#6D3FD0","tint":"#F2EEFC","ic":"users","tag":"Smarter relationships. Better business.","plans":[{"n":"Custom plan","p":10000,"u":"starting price","badge":"Custom plan","hl":1,"from":1,"best":1}],"hlnote":"Starting price · Final price is custom as per your business and industry","inc":["We study how your business works and build a custom CRM module","Track employees, accounts and billing","Order management and service records","Reminders such as Bhishi and car washing"],"note":"Custom price for your business, starting from ₹10,000.","pins":[[0.38,0.22,"Today at a glance","New leads and follow-ups due."],[0.62,0.46,"Your sales pipeline","See where every lead stands."],[0.4,0.8,"Automatic reminders","Bhishi, service and payment reminders go out by themselves."]]},{"name":"CrocoDial","anchor":"crocodial","screen":"dial","tone":"rgba(229,57,53,.20)","col":"#C62828","tint":"#FDECEC","ic":"dial","tag":"Simplify. Automate. Grow.","plans":[{"n":"Call dialer setup","p":3000,"u":"one-time setup · for your business number","badge":"Setup","best":1}],"inc":["Call dialer for your business number","Track every business call so no enquiry is missed","Pairs with Appointo and the Enterprise combo"],"note":"One-time setup add-on.","pins":[[0.4,0.23,"Every call logged","Incoming, outgoing and missed calls in one place."],[0.62,0.44,"Missed calls called back","No enquiry slips through."],[0.4,0.82,"Daily numbers","See calls tracked and missed today."]]},{"name":"Appointo","anchor":"appointo","screen":"appt","tone":"rgba(216,27,96,.20)","col":"#C2185B","tint":"#FCE8F0","ic":"cal","tag":"Smart scheduling. Seamless appointments.","plans":[{"n":"Appointo add-on","p":10000,"u":"add-on · calls and appointments","badge":"Add-on","best":1}],"inc":["AI appointment system, online and offline","Track incoming call enquiries","Appointment schedules sent automatically","Works with the CrocoDial call dialer"],"note":"Add-on to any plan.","pins":[[0.62,0.33,"Pick a slot","Customers book a free time in seconds."],[0.38,0.56,"Instant confirmation","Booking confirmed straight away."],[0.6,0.73,"Automatic reminders","Sent on WhatsApp before the visit."]]},{"name":"Business Automation","anchor":"business-automation","screen":"auto","tone":"rgba(216,27,96,.18)","col":"#AD1457","tint":"#FCE8F0","ic":"bolt","tag":"Automate. Streamline. Grow.","plans":[{"n":"Basic plan","p":5000,"u":"one-time setup · depends on your business requirements","badge":"Basic plan","from":1,"best":1}],"inc":["Task automation","Workflow optimization","Insights and reporting"],"note":"Starts from a one-time setup of ₹5,000.","pins":[[0.62,0.24,"Starts by itself","A new enquiry triggers the workflow."],[0.38,0.52,"Steps run in order","Save, reply, assign, with no manual work."],[0.6,0.86,"Report at the end","Your daily summary, automatically."]]}]},{"id":"social-media","no":"03","name":"Social Media","col":"#D81B60","title":"Content and credibility that build trust","sub":"Videos, daily posting, shoots and ads.","items":[{"name":"AI Video","anchor":"ai-video","screen":"vid","tone":"rgba(59,91,196,.24)","col":"#3B5BC4","tint":"#EEF1FA","ic":"video","tag":"One AI video made around your offer, ready to post.","plans":[{"n":"One video for your offer","p":2000,"u":"per video · up to 1 minute","best":1}],"inc":["AI video up to 1 minute","Your offers shown with 3D effects"],"note":"Priced per video.","pins":[[0.4,0.22,"Up to 1 minute","Short and ready for Reels and Status."],[0.62,0.46,"Your offer in 3D","Eye-catching product and offer visuals."],[0.38,0.86,"Ready to post","Share it anywhere straight away."]]},{"name":"Social Media Marketing","anchor":"social-media-marketing","screen":"soc","tone":"rgba(109,63,208,.22)","col":"#6D3FD0","tint":"#F2EEFC","ic":"spark","tag":"Stay in front of your customers, every day. Amuwa runs your Facebook and Instagram.","plans":[{"n":"Startup Social Media","p":10000,"u":"per month · 10 AI videos every month","best":1},{"n":"Advance Social Media","p":25000,"u":"per month · 15 AI videos + WebTara website"}],"inc":["Everyday Facebook and Instagram posting","10 or 15 AI videos every month","WebTara website included in Advance"],"note":"Monthly plans. Not sure which fits? Talk to our team.","pins":[[0.6,0.18,"Facebook + Instagram","Both pages run for you."],[0.4,0.4,"Fresh videos every month","10 or 15 AI videos, depending on plan."],[0.62,0.76,"Posted every day","Your brand stays in front of customers."]]},{"name":"Ad Content Shoot","anchor":"ad-content-shoot","screen":"shoot","tone":"rgba(201,151,0,.22)","col":"#A67C00","tint":"#FFF8DB","ic":"cam","tag":"Scroll-stopping photos, reels and videos.","plans":[{"n":"Custom quote","p":null,"u":"priced to your requirements after a free demo","badge":"Custom quote","best":1}],"inc":["Product and brand photography","Reels and ad videos","Content made for Meta Ads"],"note":"Priced per shoot after a free demo.","pins":[[0.38,0.2,"Reels and videos","Made for Instagram, Facebook and ads."],[0.6,0.48,"Your product, styled","Photos that make people stop scrolling."],[0.4,0.86,"Photo and video","Both in one shoot."]]},{"name":"Meta Ads","anchor":"meta-ads","screen":"ads","tone":"rgba(216,27,96,.20)","col":"#C2185B","tint":"#FCE8F0","ic":"target","tag":"Drive more reach. Generate more leads.","plans":[{"n":"Awareness","p":10000,"u":"per campaign · up to 10,000 reach in the local area"},{"n":"Leads","p":25000,"u":"per campaign · up to 100 leads*","best":1},{"n":"Sales","p":50000,"u":"per campaign · up to 100 sales* + landing and sales page"}],"inc":["1-minute AI video free with Awareness","2 AI videos + creatives with Leads and Sales","*Depends on the client's product and service"],"note":"Priced per campaign. Not sure which goal fits? Talk to our team.","pins":[[0.62,0.3,"Ads that start chats","People message you on WhatsApp straight from the ad."],[0.38,0.58,"Clear results","Reach and leads you can count."],[0.6,0.74,"Three goals","Awareness, Leads or Sales."]]}]}];
var root=document.getElementById("prw-root");
if(!root)return;
var WA="917039085118";
var inr=function(n){return "₹"+Math.round(n).toLocaleString("en-IN");};
var price=function(P){return P.p==null?"Custom quote":(P.from?"From ":"")+inr(P.p);};
var $=function(s,r){return (r||document).querySelector(s);};
var $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s));};
var esc=function(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});};
var still=matchMedia("(prefers-reduced-motion: reduce)").matches;

/* shared: quote list, toast, flyer, VIEW cursor */
var quote={},count=0,RW=[];
var view=document.createElement("div");view.id="prwView";view.textContent="VIEW";view.setAttribute("aria-hidden","true");document.body.appendChild(view);
var toastEl=document.createElement("div");toastEl.id="prwToast";toastEl.setAttribute("role","status");toastEl.setAttribute("aria-live","polite");document.body.appendChild(toastEl);
var toastT;function toast(t){if($(".prw-quote.prw-open"))return;toastEl.textContent=t;toastEl.classList.add("prw-on");clearTimeout(toastT);toastT=setTimeout(function(){toastEl.classList.remove("prw-on");},1800);}
function qkey(it,P){return it.name+" · "+P.n;}
function quoteHtml(){
  var items=Object.keys(quote).map(function(k){return {k:k,P:quote[k]};});
  if(!items.length)return '<h5>My quote</h5><p class="prw-empty">Nothing added yet. Tap + on a plan, or “Add to my quote”.</p>';
  var sum=items.reduce(function(s,x){return s+(x.P.p||0);},0),custom=items.some(function(x){return x.P.p==null;});
  var msg="Hi Amuwa, I'd like a quote for:\n"+items.map(function(x){return "• "+x.k+" ("+price(x.P)+")";}).join("\n")+"\nStarting total: "+inr(sum)+(custom?" + custom items":"");
  return '<h5>My quote</h5><ul>'+items.map(function(x){return '<li>'+esc(x.k)+'<span>'+price(x.P)+'</span></li>';}).join("")+'</ul><div class="prw-qt">Starting total<span>'+inr(sum)+(custom?" + custom":"")+'</span></div>'+
    '<a class="prw-wa" href="https://wa.me/'+WA+'?text='+encodeURIComponent(msg)+'" target="_blank" rel="noopener">Send this quote on WhatsApp</a><small>One-time, monthly and yearly prices added together, before GST. Our team confirms the final quote after a free demo.</small>';
}
function setCount(n){count=n;$$(".prw-stq i",root).forEach(function(i){i.textContent=n;i.classList.toggle("prw-on",n>0);});$$(".prw-qb b",root).forEach(function(b){b.textContent=n;b.classList.toggle("prw-on",n>0);b.classList.remove("prw-bump");void b.offsetWidth;b.classList.add("prw-bump");});
  $$(".prw-quote",root).forEach(function(q){q.innerHTML=quoteHtml();});}
function fly(el,target,delay){if(still)return;setTimeout(function(){var r=el.getBoundingClientRect(),t=target.getBoundingClientRect(),f=el.cloneNode(true);f.className="prw-flyer";
  f.style.cssText+=";left:"+r.left+"px;top:"+r.top+"px;width:"+r.width+"px;height:"+r.height+"px;background:"+el.style.background;document.body.appendChild(f);
  requestAnimationFrame(function(){requestAnimationFrame(function(){f.style.left=(t.left+16)+"px";f.style.top=(t.top+t.height/2-6)+"px";f.style.width="12px";f.style.height="12px";f.style.borderRadius="50%";f.style.opacity=".6";});});
  setTimeout(function(){f.remove();},800);},delay||0);}
document.addEventListener("click",function(e){if(!e.target.closest(".prw-quote,.prw-qb"))$$(".prw-quote.prw-open",root).forEach(function(q){q.classList.remove("prw-open");});$$(".prw-qb",root).forEach(function(b){if(!e.target.closest(".prw-qb"))b.setAttribute("aria-expanded","false");});});

/* depth table from the runway design: a, x offset, scale, feet lift, blur, brightness, opacity */
var T=[[0,0,1,0,0,1,1],[1,160,.94,12,1.2,.90,1],[2,284,.85,59,4,.72,1],[3,362,.78,95,8,.55,.55],[3.6,392,.74,110,11,.48,0]];
function rowAt(a){for(var k=0;k<T.length-1;k++){if(a<=T[k+1][0]){var t=(a-T[k][0])/(T[k+1][0]-T[k][0]);return T[k].map(function(v,j){return v+(T[k+1][j]-v)*t;});}}return T[T.length-1];}
var ease=function(t){return 1-Math.pow(1-t,4.2);};
var tweening=0,dragging=null;
var ARW='<svg viewBox="0 0 22 14" aria-hidden="true"><path d="M21 7H1M7 1 1 7l6 6"/></svg>',ARWN='<svg viewBox="0 0 22 14" aria-hidden="true"><path d="M1 7h20M15 1l6 6-6 6"/></svg>';
var PAUSE='<rect x="2" y="1" width="3.4" height="12" rx="1"/><rect x="8.6" y="1" width="3.4" height="12" rx="1"/>',PLAY='<path d="M3 1.5v11l9.5-5.5z"/>';
var QICON='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M9 10h6M9 14h6M9 18h3"/></svg>';

function Runway(sec){
  var self=this,N=sec.items.length,el=document.createElement("section");
  el.className="prw";el.id=sec.id;el.style.setProperty("--sc",sec.col);el.setAttribute("aria-labelledby",sec.id+"-h");
  el.innerHTML='<div class="prw-run"><div class="prw-floor"></div>'+sec.items.map(function(it){return '<span id="'+it.anchor+'" class="prw-anc" aria-hidden="true"></span>';}).join("")+
    '<div class="prw-ttl"><small><i></i>'+sec.no+' · '+sec.name.toUpperCase()+'</small><h3 id="'+sec.id+'-h">'+esc(sec.title)+'</h3><p>'+esc(sec.sub)+' Tap a pin to see how it works.</p></div>'+
    '<div class="prw-models"></div><div class="prw-pins"></div><div class="prw-cap" role="status" aria-live="polite"></div><div class="prw-ctrl"><button class="prw-arw prw-prev" type="button" aria-label="Previous service">'+ARW+'</button><div class="prw-tl" role="tablist" aria-label="'+sec.name+' services"></div>'+
    '<button class="prw-arw prw-pp" type="button" aria-label="Pause autoplay"><svg viewBox="0 0 14 14">'+PAUSE+'</svg></button><button class="prw-arw prw-next" type="button" aria-label="Next service">'+ARWN+'</button></div>'+'<div class="prw-strip" aria-label="Selected service and price"><div class="prw-st1"><b class="prw-stn"></b><button class="prw-stq" type="button" aria-label="Open my quote">'+QICON+'Quote <i>0</i></button></div>'+'<div class="prw-st2"><div class="prw-stv" aria-live="polite"><span class="prw-stp"></span><small class="prw-stu"></small></div><button class="prw-sta" type="button"></button></div><div class="prw-stc" role="radiogroup" aria-label="Plans"></div></div></div>'+
    '<aside class="prw-side" aria-label="'+sec.name+' prices" style="position:relative"><div class="prw-sh"><h4 class="prw-name"></h4><button class="prw-qb" type="button" aria-expanded="false" aria-label="My quote">'+QICON+'My quote<b>0</b></button></div>'+
    '<div class="prw-quote" role="dialog" aria-label="My quote"></div><p class="prw-tag"></p><div class="prw-plans" role="radiogroup" aria-label="Plans"></div><p class="prw-hl" hidden></p><ul class="prw-inc"></ul>'+
    '<div class="prw-sum"><div><b>Selected plan</b><small class="prw-sn"></small></div><div class="prw-pr"><s class="prw-nt"></s><span class="prw-tot">₹0</span></div></div>'+
    '<button class="prw-cta" type="button"><span class="prw-cl">ADD TO MY QUOTE</span><svg viewBox="0 0 22 12" aria-hidden="true"><path d="M1 6h20M16 1l5 5-5 5"/></svg></button><p class="prw-fine"></p></aside>';
  root.appendChild(el);
  var run=$(".prw-run",el),modelsEl=$(".prw-models",el),pinsEl=$(".prw-pins",el),side=$(".prw-side",el),qb=$(".prw-qb",el),qp=$(".prw-quote",el);
  qp.innerHTML=quoteHtml();
  qb.addEventListener("click",function(e){e.stopPropagation();toastEl.classList.remove("prw-on");var o=!qp.classList.contains("prw-open");$$(".prw-quote.prw-open",root).forEach(function(q){q.classList.remove("prw-open");});qp.classList.toggle("prw-open",o);qb.setAttribute("aria-expanded",o);});
  qp.addEventListener("click",function(e){e.stopPropagation();});
  this.el=el;this.pos=0;this.active=0;this.tw=null;this.playing=!still;this.visible=false;this.sel=0;this.cards=[];
  this.models=sec.items.map(function(it,i){var m=document.createElement("div");m.className="model";
    m.innerHTML='<div class="fig"><div class="phone">'+S[it.screen]+'</div></div><div class="hit" data-i="'+i+'" aria-hidden="true"></div>';modelsEl.appendChild(m);return m;});
  this.segs=sec.items.map(function(it,i){var b=document.createElement("button");b.type="button";b.className="prw-seg";b.setAttribute("role","tab");b.setAttribute("aria-label",it.name);
    b.innerHTML='<span class="prw-sbar"><i></i></span><span class="prw-lb">0'+(i+1)+'<em>'+esc(it.name)+'</em></span>';b.addEventListener("click",function(){self.go(i);});$(".prw-tl",el).appendChild(b);return b;});
  this.pins=[0,1,2].map(function(_,k){var p=document.createElement("button");p.type="button";p.className="prw-pin";p.innerHTML='<span class="prw-pn">'+(k+1)+'</span><span class="prw-tip"></span>';
    p.addEventListener("click",function(e){e.stopPropagation();self.cap(self.capK===k?-1:k);});pinsEl.appendChild(p);return p;});
  var capEl=$(".prw-cap",el);this.capK=-1;
  this.cap=function(k){var it=sec.items[self.active],f=k>=0&&it.pins[k];self.capK=f?k:-1;self.pins.forEach(function(p,j){p.classList.toggle("prw-sel",j===self.capK);});
    if(!f){capEl.classList.remove("prw-on");return;}capEl.innerHTML='<i>'+(k+1)+'</i><div><b>'+esc(f[2])+'</b>'+esc(f[3])+'</div>';capEl.classList.add("prw-on");
    clearTimeout(autoT);var bar=self.segs[self.active]&&$(".prw-sbar i",self.segs[self.active]);if(bar){bar.style.transition="none";bar.style.width="0";}};
  run.addEventListener("click",function(e){if(self.capK>=0&&!e.target.closest(".prw-pin,.prw-cap"))self.cap(-1);});
  var wrap=function(x){return ((x+N/2)%N+N)%N-N/2;};
  this.measure=function(){var W=run.clientWidth,H=run.clientHeight,narrow=innerWidth<=820;if(!W||!H)return;
    /* one big phone on every screen; on phones the price strip sits under it */
    var sh=narrow?strip.offsetHeight:0,top=$(".prw-ctrl",el).offsetTop+$(".prw-ctrl",el).offsetHeight+(narrow?12:16),ph=H-(narrow?sh+24:34)-top,pw=Math.min(W*.8,ph*(narrow?.56:.5),narrow?9999:380);ph=Math.min(ph,pw/.47);
      var MW=pw/.62,MH=ph/.88;el.style.setProperty("--sth",sh+"px");self.G={MH:MH,MW:MW,U:MH/634,CX:W/2,FEET:top+.9*MH,W:W,narrow:1,PH:ph,PW:pw,PT:top};
      capEl.style.left=(W/2-pw/2+10)+"px";capEl.style.width=(pw-20)+"px";capEl.style.bottom=(H-top-ph+12)+"px";
    MH=self.G.MH;el.style.setProperty("--mh",MH+"px");el.style.setProperty("--mw",self.G.MW+"px");self.render();self.placePins();};
  this.render=function(){var G=self.G;if(!G)return;
    if(G.narrow){self.models.forEach(function(m,i){var d=wrap(i-self.pos),a=Math.abs(d);
      m.style.transform="translate3d("+(G.CX+d*G.W*.92)+"px,"+(G.FEET-G.MH)+"px,0) scale("+(1-Math.min(a,1)*.06)+")";m.style.filter="none";m.style.opacity=a>=1?0:1-a*.5;
      m.style.visibility=a>=1.2?"hidden":"visible";m.style.zIndex=100-Math.round(a*10);m.classList.toggle("c",a<.5);});return;}
    self.models.forEach(function(m,i){m.style.visibility="";var d=wrap(i-self.pos),a=Math.abs(d),r=rowAt(a);
    m.style.transform="translate3d("+(G.CX+Math.sign(d)*r[1]*G.U)+"px,"+(G.FEET-r[3]*G.U-G.MH)+"px,0) scale("+r[2]+")";
    m.style.filter=a<.01?"none":"blur("+(r[4]*Math.max(.6,G.U)).toFixed(2)+"px) brightness("+r[5].toFixed(3)+")";m.style.opacity=r[6];m.style.zIndex=100-Math.round(a*10);m.classList.toggle("c",a<.5);});};
  this.placePins=function(){var G=self.G,it=sec.items[self.active];if(!G)return;self.pins.forEach(function(p,k){var f=it.pins[k];p.hidden=!f;if(!f)return;
    p.style.left=(G.CX-G.MW/2+f[0]*G.MW)+"px";p.style.top=(G.FEET-G.MH+f[1]*G.MH)+"px";p.classList.toggle("prw-left",f[0]>.55);
    $(".prw-tip",p).innerHTML="<b>"+esc(f[2])+"</b>"+esc(f[3]);p.setAttribute("aria-label",f[2]+": "+f[3]);});};
  var pinT=[];
  this.hidePins=function(){pinT.forEach(clearTimeout);if(self.capK>=0)self.cap(-1);self.pins.forEach(function(p){p.classList.remove("prw-on","prw-show");});};
  this.showPins=function(){self.placePins();self.pins.forEach(function(p,k){pinT.push(setTimeout(function(){p.classList.add("prw-on");},120+k*120));});};
  this.go=function(i,dir,instant){i=((i%N)+N)%N;var d=wrap(i-self.pos);if(dir&&Math.abs(Math.abs(d)-N/2)<1e-6)d=N/2*dir;
    if(Math.abs(d)<1e-6&&!self.tw)return;var from=self.pos,to=self.pos+d,dur=instant||still?0:760+(Math.max(1,Math.abs(Math.round(d)))-1)*140,t0=performance.now();
    if(self.tw){cancelAnimationFrame(self.tw.raf);tweening--;}var changed=i!==self.active;self.active=i;self.hidePins();
    if(changed){self.sel=Math.max(0,sec.items[i].plans.findIndex(function(p){return p.best;}));self.strip();self.swap();}self.timeline();self.auto();$(".prw-floor",el).style.background="radial-gradient(closest-side,"+sec.items[i].tone+",transparent)";
    self.tw={raf:0};tweening++;
    (function step(t){var k=dur?Math.min(1,(t-t0)/dur):1;self.pos=from+(to-from)*ease(k);self.render();if(k<1)self.tw.raf=requestAnimationFrame(step);else{self.pos=to;self.render();self.tw=null;tweening--;self.showPins();}})(t0);};
  /* price panel */
  this.fill=function(){var it=sec.items[self.active];
    $(".prw-name",side).innerHTML=esc(it.name)+(it.soon?'<span class="prw-soon">'+esc(it.soon)+'</span>':'');
    $(".prw-tag",side).textContent=it.tag;var hl=$(".prw-hl",side);hl.hidden=!it.hlnote;hl.textContent=it.hlnote||"";
    $(".prw-inc",side).innerHTML=it.inc.map(function(x){return "<li>"+esc(x)+"</li>";}).join("");$(".prw-fine",side).textContent=it.note+" Prices are in Indian rupees, before GST.";
    var box=$(".prw-plans",side);box.innerHTML="";self.sel=Math.max(0,it.plans.findIndex(function(p){return p.best;}));
    self.cards=it.plans.map(function(P,k){var c=document.createElement("div");c.className="prw-pc prw-out"+(P.hl?" prw-best":"");c.setAttribute("role","radio");c.tabIndex=0;
      c.innerHTML='<div class="prw-th" style="background:'+it.tint+'"><svg viewBox="0 0 24 24" style="stroke:'+it.col+'" aria-hidden="true">'+ICON[it.ic]+'</svg><span class="prw-ix">'+(k+1)+'</span></div><div class="prw-pt"><b>'+esc(P.n)+
        (P.badge&&(P.hl||P.n.toLowerCase().indexOf(P.badge.toLowerCase())<0)?'<span class="prw-pbadge'+(P.hl?' prw-hlb':'')+'">'+esc(P.badge)+'</span>':'')+'</b><span class="prw-pz">'+price(P)+'</span><small>'+esc(P.u)+'</small></div>'+
        '<button class="prw-plus" type="button" aria-label="Add '+esc(it.name+" "+P.n)+' to quote"><svg viewBox="0 0 14 14" aria-hidden="true"><path d="M7 1v12M1 7h12"/></svg></button><div class="prw-sk" aria-hidden="true"><i></i><div><em></em><em></em></div></div>';
      c.addEventListener("click",function(){self.pick(k);});c.addEventListener("keydown",function(e){if(e.target===c&&(e.key==="Enter"||e.key===" ")){e.preventDefault();self.pick(k);}});
      $(".prw-plus",c).addEventListener("click",function(e){e.stopPropagation();self.toggle(k);});box.appendChild(c);return c;});
    self.cards.forEach(function(c,k){setTimeout(function(){c.classList.remove("prw-out");},still?0:180+k*140);});
    self.pick(self.sel);};
  this.swap=function(){side.classList.add("prw-swap");self.cards.forEach(function(c){c.classList.add("prw-out");});setTimeout(function(){self.fill();side.classList.remove("prw-swap");},still?0:420);};
  var shown=0,craf=0;
  this.count=function(v,pre){cancelAnimationFrame(craf);var a=shown,t0=performance.now(),tot=$(".prw-tot",side);
    (function f(t){var k=still?1:Math.min(1,(t-t0)/600),e=1-Math.pow(1-k,3);shown=a+(v-a)*e;tot.textContent=pre+inr(shown);if(k<1)craf=requestAnimationFrame(f);})(t0);};
  var strip=$(".prw-strip",el),stc=$(".prw-stc",strip);
  this.strip=function(){var it=sec.items[self.active],P=it.plans[self.sel]||it.plans[0];
    $(".prw-stn",strip).innerHTML=esc(it.name)+(it.soon?'<span class="prw-soon">'+esc(it.soon)+'</span>':'');
    $(".prw-stp",strip).textContent=price(P);$(".prw-stu",strip).textContent=P.u.split(" · ")[0];
    var key=it.name+"|"+it.plans.length;if(stc.dataset.k!==key){stc.dataset.k=key;stc.innerHTML=it.plans.length<2?'':it.plans.map(function(Q,k){return '<button type="button" role="radio" class="prw-chip" data-k="'+k+'">'+esc(Q.n)+' <span>'+price(Q)+'</span></button>';}).join("");}
    stc.hidden=it.plans.length<2;$$(".prw-chip",stc).forEach(function(c,k){c.setAttribute("aria-checked",k===self.sel);});
    var cc=$$(".prw-chip",stc)[self.sel];if(cc){var l=cc.offsetLeft-12;if(l<stc.scrollLeft||cc.offsetLeft+cc.offsetWidth>stc.scrollLeft+stc.clientWidth)stc.scrollTo({left:Math.max(0,l),behavior:still?"auto":"smooth"});}
    var on=!!quote[qkey(it,P)],a=$(".prw-sta",strip);a.classList.toggle("prw-on",on);a.textContent=on?"✓ Added":"+ Add";a.setAttribute("aria-label",(on?"Remove ":"Add ")+it.name+" "+P.n+(on?" from":" to")+" my quote");};
  stc.addEventListener("click",function(e){var c=e.target.closest(".prw-chip");if(!c)return;var k=+c.dataset.k;if(side.classList.contains("prw-swap")){self.sel=k;self.strip();return;}self.pick(k);});
  // the site's floating WhatsApp button would sit on the strip's + Add: hide it while a strip is on screen
  if("IntersectionObserver" in window)new IntersectionObserver(function(es){es.forEach(function(e){self.stripSeen=e.isIntersecting;});document.documentElement.classList.toggle("prw-strip-on",innerWidth<=820&&RW.some(function(r){return r.stripSeen;}));},{threshold:0.01}).observe(strip);
  $(".prw-sta",strip).addEventListener("click",function(){self.toggle(self.sel);});
  $(".prw-stq",strip).addEventListener("click",function(e){e.stopPropagation();side.scrollIntoView({behavior:still?"auto":"smooth",block:"start"});setTimeout(function(){qp.classList.add("prw-open");qb.setAttribute("aria-expanded","true");},still?0:450);});
  this.pick=function(k){var it=sec.items[self.active],P=it.plans[k];self.sel=k;self.cards.forEach(function(c,j){c.classList.toggle("prw-sel",j===k);c.setAttribute("aria-checked",j===k);});
    $(".prw-sn",side).textContent=it.name+" · "+P.n;$(".prw-nt",side).textContent=P.u.split(" · ")[0];
    if(P.p==null){cancelAnimationFrame(craf);$(".prw-tot",side).textContent="Custom";}else self.count(P.p,P.from?"From ":"");self.sync();self.strip();};
  this.sync=function(){var it=sec.items[self.active];self.cards.forEach(function(c,k){var on=!!quote[qkey(it,it.plans[k])];$(".prw-plus",c).classList.toggle("prw-on",on);});
    $(".prw-cl",side).textContent=quote[qkey(it,it.plans[self.sel])]?"IN YOUR QUOTE":"ADD TO MY QUOTE";self.strip();};
  this.toggle=function(k){var it=sec.items[self.active],P=it.plans[k],kk=qkey(it,P);
    if(quote[kk]){delete quote[kk];setCount(count-1);toast("Removed from your quote");}else{quote[kk]=P;if(innerWidth>820)fly($(".prw-th",self.cards[k]),qb);setTimeout(function(){setCount(count+1);},still?0:700);toast(kk+" added to your quote");}
    RW.forEach(function(r){r.sync();});};
  $(".prw-cta",side).addEventListener("click",function(){var c=this;c.classList.remove("prw-sweep");void c.offsetWidth;c.classList.add("prw-sweep");var it=sec.items[self.active],P=it.plans[self.sel],kk=qkey(it,P);
    if(quote[kk]){toast("Already in your quote");return;}quote[kk]=P;fly($(".prw-th",self.cards[self.sel]),qb);setTimeout(function(){setCount(count+1);},still?0:700);toast(kk+" added to your quote");RW.forEach(function(r){r.sync();});});
  /* timeline + autoplay (only while this section is on screen) */
  var autoT=null;
  this.timeline=function(){self.segs.forEach(function(s,i){s.classList.toggle("prw-act",i===self.active);s.classList.toggle("prw-done",i<self.active);s.setAttribute("aria-selected",i===self.active);var f=$(".prw-sbar i",s);f.style.transition="none";f.style.width=i<self.active?"100%":"0";});};
  this.auto=function(){clearTimeout(autoT);var f=$(".prw-sbar i",self.segs[self.active]);f.style.transition="none";f.style.width="0";
    if(!self.playing||!self.visible||dragging===self||document.hidden)return;void f.offsetWidth;f.style.transition="width 5200ms linear";f.style.width="100%";autoT=setTimeout(function(){self.go(self.active+1,1);},5200);};
  this.setPlay=function(p){self.playing=p;$(".prw-pp svg",el).innerHTML=p?PAUSE:PLAY;$(".prw-pp",el).setAttribute("aria-label",p?"Pause autoplay":"Play autoplay");self.auto();};
  $(".prw-pp",el).addEventListener("click",function(){self.setPlay(!self.playing);});
  $(".prw-prev",el).addEventListener("click",function(){self.go(self.active-1,-1);});
  $(".prw-next",el).addEventListener("click",function(){self.go(self.active+1,1);});
  /* drag, swipe and click */
  var sx=0,sp=0,moved=false,swallow=false;
  modelsEl.addEventListener("pointerdown",function(e){if(e.button!==0)return;dragging=self;moved=false;sx=e.clientX;sp=self.pos;if(self.tw){cancelAnimationFrame(self.tw.raf);self.tw=null;tweening--;}clearTimeout(autoT);});
  addEventListener("pointermove",function(e){if(dragging!==self)return;var dx=e.clientX-sx;if(Math.abs(dx)>6){moved=true;self.hidePins();}if(moved){self.pos=sp-dx/(self.G.narrow?self.G.W*.8:170*self.G.U);self.render();}});
  addEventListener("pointerup",function(){if(dragging!==self)return;dragging=null;if(moved){swallow=true;setTimeout(function(){swallow=false;},50);self.go(Math.round(self.pos));}else self.auto();});
  addEventListener("pointercancel",function(){if(dragging===self){dragging=null;self.go(Math.round(self.pos));}});
  modelsEl.addEventListener("click",function(e){if(swallow){e.stopPropagation();return;}var h=e.target.closest(".hit");if(!h)return;var i=+h.dataset.i;if(i!==self.active)self.go(i);},true);
  if(window.ResizeObserver)new ResizeObserver(function(){self.measure();}).observe(run);
  this.measure();this.fill();this.timeline();$(".prw-floor",el).style.background="radial-gradient(closest-side,"+sec.items[0].tone+",transparent)";
  this.indexOf=function(anchor){for(var i=0;i<N;i++)if(sec.items[i].anchor===anchor)return i;return -1;};
}
/* prices saved in the admin panel (js/cms.js puts them in window.AMUWA_PRICING); checked field by field so nothing
   saved there can break the page or add code to it. Anything that does not pass falls back to the built-in prices. */
var DEFAULT=SECTIONS;
function cleanPricing(o){
  if(!o||!Array.isArray(o.sections))return null;
  var str=function(v,n){return v==null?"":String(v).replace(/[<>"`]/g,"").slice(0,n||300);},
      hex=function(v,f){return /^#[0-9a-f]{3,8}$/i.test(v)?v:f;},rgba=function(v,f){return /^rgba\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*(0|1|0?\.\d+)\s*\)$/.test(v)?v:f;},
      seen={},out=[];
  o.sections.slice(0,8).forEach(function(sec,si){
    if(!sec||!Array.isArray(sec.items))return;var base=DEFAULT[si]||DEFAULT[0];
    var items=[];sec.items.slice(0,40).forEach(function(it){
      if(!it||it.hide||!Array.isArray(it.plans)||!it.plans.length)return;
      var anchor=String(it.anchor||"").toLowerCase();if(!/^[a-z0-9-]{1,60}$/.test(anchor)||seen[anchor])return;seen[anchor]=1;
      var plans=it.plans.slice(0,8).map(function(P){var p=P&&P.p;p=p===null||p===""||p===undefined?null:Number(p);if(p!==null&&!(isFinite(p)&&p>=0&&p<1e9))p=null;
        var q={n:str(P&&P.n,80)||"Plan",p:p,u:str(P&&P.u,160)};if(P&&P.badge)q.badge=str(P.badge,40);if(P&&P.best)q.best=1;if(P&&P.hl)q.hl=1;if(P&&P.from)q.from=1;return q;});
      if(!plans.some(function(P){return P.best;}))plans[0].best=1;
      var pins=(Array.isArray(it.pins)?it.pins:[]).slice(0,3).filter(function(f){return Array.isArray(f)&&isFinite(f[0])&&isFinite(f[1]);}).map(function(f){return [Math.min(1,Math.max(0,+f[0])),Math.min(1,Math.max(0,+f[1])),str(f[2],80),str(f[3],160)];});
      var x={name:str(it.name,80)||"Service",anchor:anchor,screen:S[it.screen]?it.screen:"wa",tone:rgba(it.tone,"rgba(59,91,196,.24)"),col:hex(it.col,"#3B5BC4"),tint:hex(it.tint,"#EEF1FA"),
        ic:ICON[it.ic]?it.ic:"spark",tag:str(it.tag,300),plans:plans,inc:(Array.isArray(it.inc)?it.inc:[]).slice(0,12).map(function(v){return str(v,200);}).filter(Boolean),note:str(it.note,300),pins:pins};
      if(it.soon)x.soon=str(it.soon,30);if(it.hlnote)x.hlnote=str(it.hlnote,200);items.push(x);});
    if(!items.length)return;
    out.push({id:/^[a-z0-9-]{1,40}$/.test(sec.id)?sec.id:base.id,no:str(sec.no,4)||("0"+(out.length+1)),name:str(sec.name,40)||base.name,col:hex(sec.col,base.col),title:str(sec.title,160),sub:str(sec.sub,200),items:items});});
  return out.length?out:null;
}
/* the plain list under the runways (also what search engines and screen readers read) */
function priceTable(){var list=$(".prw-list tbody");if(!list)return;var rows=[];
  SECTIONS.forEach(function(sec){rows.push('<tr class="grp"><td colspan="3">'+esc(sec.name)+'</td></tr>');
    sec.items.forEach(function(it){it.plans.forEach(function(P,k){rows.push("<tr>"+(k?"":'<th scope="row" rowspan="'+it.plans.length+'">'+esc(it.name)+(it.soon?' <span class="soon-tag">'+esc(it.soon)+'</span>':"")+"</th>")+
      "<td>"+esc(P.n)+(P.badge&&P.hl?' <span class="pbadge-s">'+esc(P.badge)+"</span>":"")+"</td><td><b>"+price(P)+"</b> "+esc(P.u)+"</td></tr>");});
      if(it.anchor==="ai-calling"&&/₹\s*5\b/.test(it.note))rows.push('<tr><th scope="row">AI Calling call charges</th><td>Pay only for what you use</td><td><b>₹5</b> per minute</td></tr>');});});
  list.innerHTML=rows.join("");}
var io=null,built=null;
var built0=0;
function build(){var o=window.AMUWA_PRICING,c=cleanPricing(o),key=JSON.stringify(c);if(key===built)return;built=key;
  RW.forEach(function(r){r.visible=false;r.setPlay(false);r.el.remove();});RW.length=0;
  SECTIONS=c||DEFAULT;SECTIONS.forEach(function(s){RW.push(new Runway(s));});
  if(io)RW.forEach(function(r){io.observe(r.el);});
  if(c||built0)priceTable();built0=1;
  setTimeout(function(){RW.forEach(function(r){r.showPins();});},300);}
build();
document.addEventListener("amuwa:pricing",function(){build();openHash();});
addEventListener("resize",function(){RW.forEach(function(r){r.measure();});});
document.addEventListener("visibilitychange",function(){RW.forEach(function(r){r.auto();});});

/* links such as pricing.html#ai-calling open the right section with that service in front */
function openHash(){var h=decodeURIComponent((location.hash||"").slice(1));if(!h)return;
  RW.forEach(function(r){var i=r.indexOf(h);if(i>=0){r.go(i,0,true);r.el.scrollIntoView({block:"start"});}});}
addEventListener("hashchange",openHash);openHash();

io=new IntersectionObserver(function(es){es.forEach(function(e){var r=RW.filter(function(x){return x.el===e.target;})[0];r.visible=e.intersectionRatio>.5;r.auto();});},{threshold:[0,.5,1]});
RW.forEach(function(r){io.observe(r.el);});
addEventListener("keydown",function(e){if(/input|textarea|select/i.test(e.target.tagName)||e.target.isContentEditable)return;var r=RW.filter(function(x){return x.visible;})[0];if(!r)return;
  if(e.key==="ArrowLeft"){r.go(r.active-1,-1);}else if(e.key==="ArrowRight"){r.go(r.active+1,1);}});

/* VIEW cursor: shown over a side phone */
var last={x:-1,y:-1},fine=matchMedia("(hover:hover) and (pointer:fine)").matches;
if(fine){addEventListener("pointermove",function(e){last={x:e.clientX,y:e.clientY};});document.addEventListener("pointerleave",function(){last={x:-1,y:-1};});
  (function loop(){view.style.left=last.x+"px";view.style.top=last.y+"px";
    if(last.x>=0&&!tweening&&!dragging){var t=document.elementFromPoint(last.x,last.y),h=t&&t.closest&&t.closest(".prw .hit");view.classList.toggle("prw-on",!!h&&!h.parentNode.classList.contains("c"));}
    else view.classList.remove("prw-on");requestAnimationFrame(loop);})();}

})();
