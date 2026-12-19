"use strict";
const fs=require("fs"), vm=require("vm"), assert=require("assert");
// --- Code.gs notificationsFor_ avec stubs Apps Script minimaux
let code=fs.readFileSync("apps-script/Code.gs","utf8");
const ctx={console, Utilities:{formatDate:(d,tz,f)=>new Intl.DateTimeFormat("fr-FR",{hour:"2-digit",minute:"2-digit",hour12:false,timeZone:tz}).format(d)}};
vm.createContext(ctx); vm.runInContext(code,ctx);
const now=Date.now();
const data={love:[{id:"l1",type:"heart",from:"jenn",to:"nico",createdAt:now},{id:"l2",type:"message",text:"Tu me manques",from:"nico",to:"jenn",createdAt:now}],
relay:[{id:"r1",from:"jenn",to:"nico",text:"Attention je suis en surcharge mentale",icon:"🤯",createdAt:now}],
groceryAlerts:[{id:"g1",from:"nico",to:"jenn",text:"Il manque du lait",createdAt:now}],
tell:[{id:"t1",from:"jenn",to:"nico",createdAt:now}],
photoMoments:[{id:"2026-12-19",entries:{nico:{at:now}}}]};
let notes=ctx.notificationsFor_({},data);
assert.strictEqual(notes.length,6,JSON.stringify(notes));
notes.forEach(n=>{assert(/à \d{2}:\d{2}$/.test(n.body),n.body); assert.strictEqual(n.at,now);});
assert.strictEqual(notes.find(n=>n.type==="relay").urgent,true);
// relais pris + réponse tell
notes=ctx.notificationsFor_({relay:[{id:"r1"}],tell:[{id:"t1"}]},
 {relay:[{id:"r1",from:"jenn",ackBy:"nico",ackAt:now}],tell:[{id:"t1",from:"jenn",reply:"oui",replyAt:now}]});
assert.strictEqual(notes.length,2); notes.forEach(n=>assert(/à \d{2}:\d{2}$/.test(n.body)));
// --- SW push simulé, payload ancien sans heure dans le corps
let shown=null, handlers={};
const swCtx={console,URL,Date,JSON,Promise,caches:{open:async()=>({addAll:async()=>{},put:async()=>{}}),keys:async()=>[],delete:async()=>{},match:async()=>null},
 self:{addEventListener:(t,f)=>handlers[t]=f,registration:{showNotification:async(t,o)=>{shown={t,o}}},location:{origin:"https://x",href:"https://x/"},skipWaiting:()=>{},clients:{claim:async()=>{},matchAll:async()=>[],openWindow:async()=>{}}}};
swCtx.self.registration.showNotification=async(t,o)=>{shown={t,o}};
vm.createContext(swCtx); vm.runInContext(fs.readFileSync("sw.js","utf8"),swCtx);
(async()=>{ let p; handlers.push({data:{json:()=>({notification:{title:"💜 Un cœur",body:"Jenn pense à toi"},data:{type:"love",id:"1",at:String(now)}})},waitUntil:x=>p=x});
 await p; assert(/à \d{2}:\d{2}$/.test(shown.o.body),shown.o.body); assert.strictEqual(shown.o.timestamp,now);
 console.log("notifications.test.js OK"); })().catch(e=>{console.error(e);process.exit(1)});
