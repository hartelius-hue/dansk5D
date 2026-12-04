/* Visuel kontrol af julekalenderens 24 elevbesvarelser og skolens afleveringsknap. */
"use strict";
const assert=require("node:assert/strict"),cp=require("node:child_process"),fs=require("node:fs"),path=require("node:path"),{chromium}=require("playwright-core");
const binary=["/usr/bin/google-chrome","/usr/bin/chromium","/usr/bin/chromium-browser"].find(fs.existsSync);
if(!binary)throw Error("Chromium mangler");
const origin="http://127.0.0.1:8987";
const server=cp.spawn("python3",["-m","http.server","8987","--bind","127.0.0.1"],{cwd:path.resolve(__dirname,".."),stdio:"ignore"});
let browser;
async function ready(){for(let k=0;k<40;k++){try{const r=await fetch(origin+"/julekalender/");if(r.ok)return;}catch(e){}await new Promise(r=>setTimeout(r,150));}throw Error("Julekalenderserver ikke klar");}
async function prepare(page){
 await page.addInitScript(()=>{
  const Base=window.Date,now=Base.parse("2026-12-24T13:00:00+01:00");
  window.Date=class extends Base{constructor(...a){super(...(a.length?a:[now]))}static now(){return now}};
 });
}
async function answerTask(page,t,day){
 if(t.type==="write"){
  const full=(("Kære Mette. Vi er glade for at lære dansk og fortælle historier. Jeg forsøger at forklare mine tanker tydeligt og undersøge, hvordan ord og sætninger hænger sammen. ").repeat(6)+" Venlig hilsen fra 5.D");
  await page.locator("#write-answer").fill(full);
  await page.locator(".write-check").evaluateAll(els=>els.forEach(el=>{el.checked=true;el.dispatchEvent(new Event("change",{bubbles:true}))}));
  await page.locator("#write-form button[type=submit]").click();
 }else if(t.type==="choice")await page.locator('[data-action="choice"][data-index="'+t.answer+'"]').click();
 else if(t.type==="type"){
  await page.locator("#type-answer").fill(t.answers[0]);
  await page.locator("#type-form button[type=submit]").click();
 }else if(t.type==="order"){
  for(let i=0;i<t.parts.length;i++)await page.locator('[data-action="order-add"][data-index="'+i+'"]').click();
  await page.locator('[data-action="order-check"]').click();
 }else if(t.type==="match"){
  for(let i=0;i<t.pairs.length;i++){
   await page.locator('[data-action="match-left"][data-index="'+i+'"]').click();
   await page.locator('[data-action="match-right"][data-index="'+i+'"]').click();
  }
 }else if(t.type==="sort"){
  for(let i=0;i<t.items.length;i++){
   const j=t.groups.indexOf(t.items[i][1]);
   assert.ok(j>=0,day+" har manglende gruppe");
   await page.locator('[data-action="sort"][data-word="'+i+'"][data-group="'+j+'"]').click();
  }
  await page.locator('[data-action="sort-check"]').click();
 }else throw Error("Ukendt opgavetype "+t.type);
 await page.locator(".celebration").first().waitFor({state:"visible",timeout:6000});
 assert.ok((await page.locator("#dialog-content").innerText()).includes("Danskmissionen er løst"),"Låge "+day+" skal afsluttes");
}
async function main(){
 await ready();
 browser=await chromium.launch({executablePath:binary,headless:true,args:["--no-sandbox"]});
 const ctx=await browser.newContext({viewport:{width:1366,height:840},reducedMotion:"reduce"});
 const page=await ctx.newPage(),errors=[];
 await prepare(page);
 page.on("pageerror",e=>errors.push(e.message));
 await page.goto(origin+"/julekalender/",{waitUntil:"domcontentloaded"});
 const tasks=await page.evaluate(()=>TASKS.map(t=>t));
 assert.equal(tasks.length,24);
 let complete=0;
 for(let day=1;day<=24;day++){
  await page.locator('[data-day="'+day+'"]').click();
  await page.locator('[data-action="show-task"]').click();
  await answerTask(page,tasks[day-1],day);
  // Ingen data bliver sendt, før skolens domæne er konfigureret.
  assert.equal(await page.locator('[data-action="send-to-mette"]').count(),0,"Privat aflevering må ikke være aktiv uden skoleopsætning");
  await page.locator("#close-dialog").click();
  complete++;
 }
 assert.deepEqual(errors,[],"Ingen browserfejl ved alle 24 låger");
 await ctx.close();
 const cfg=await browser.newContext({viewport:{width:1120,height:840},reducedMotion:"reduce"});
 const privatePage=await cfg.newPage();await prepare(privatePage);
 await privatePage.route("**/julekalender/aflevering-config.js",route=>route.fulfill({
  status:200,contentType:"application/javascript",body:'window.METTE_DELIVERY_CONFIG={active:true,webAppUrl:"https://script.google.com/macros/s/TEST_DUMMY123456/exec"};'
 }));
 await privatePage.addInitScript(()=>{
   window.__sentToTeacher=null;
   const original=HTMLAnchorElement.prototype.click;
   HTMLAnchorElement.prototype.click=function(){
     if(String(this.href||"").startsWith("https://script.google.com/")){
       window.__sentToTeacher=this.href;return;
     }
     return original.call(this);
   };
 });
 await privatePage.goto(origin+"/julekalender/",{waitUntil:"domcontentloaded"});
 await privatePage.locator('[data-day="1"]').click();
 await privatePage.locator('[data-action="show-task"]').click();
 await answerTask(privatePage,tasks[0],1);
 assert.ok(await privatePage.locator('[data-action="send-to-mette"]').isVisible(),"Afleveringsknappen skal vises efter gennemført opgave, hvis skolen er tilsluttet");
 await privatePage.locator('[data-action="send-to-mette"]').click();
 const sent=await privatePage.evaluate(()=>window.__sentToTeacher);
 assert.ok(sent,"Afleveringen skal åbne skolens app");
 const url=new URL(sent),packet=JSON.parse(new URLSearchParams(url.hash.slice(1)).get("submission"));
 assert.equal(packet.day,1);
 assert.equal(packet.type,tasks[0].type);
 assert.ok(packet.answer.includes("Kære Mette"));
 assert.equal(url.search,"","Elevtekst skal ikke indgå i forespørgselsparametre");
 console.log("Kalenderbrowserkontrol OK: "+complete+" fulde danskmissioner, 6 opgavetyper, ingen falske afleveringer, frivillig privat læreraflevering og brevsvar intakt.");
 await cfg.close();
}
main().catch(e=>{console.error(e.stack||e);process.exitCode=1}).finally(async()=>{if(browser)await browser.close();server.kill("SIGTERM")});
