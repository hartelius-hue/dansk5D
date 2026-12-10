(function browserNewYearQA(){
"use strict";
const fs=require("node:fs"),path=require("node:path"),cp=require("node:child_process"),assert=require("node:assert/strict"),{chromium}=require("playwright-core");
const chrome=["/usr/bin/google-chrome","/usr/bin/chromium","/usr/bin/chromium-browser"].find(fs.existsSync);
if(!chrome)throw Error("Chromium mangler");
const origin="http://127.0.0.1:8995",site=origin+"/nytaarstalen/",key="dansk5d-nytaarstalen-progress-v1";
const server=cp.spawn("python3",["-m","http.server","8995","--bind","127.0.0.1"],{cwd:path.resolve(__dirname,".."),stdio:"ignore"});
let browser;
async function waitReady(){for(let i=0;i<50;i++){try{const r=await fetch(site);if(r.ok)return}catch(e){}await new Promise(r=>setTimeout(r,150))}throw Error("Testserver ikke tilgængelig")}
async function goHome(p){await p.locator("#nav-home").click();assert.equal(await p.locator(".station").count(),5);}
async function clickQuestion(p,q,wrong=false){
 const options=await p.locator(".choice").allTextContents();
 const correct=options.findIndex(x=>x.includes(q.o[q.a]));assert.ok(correct>=0,"Kan ikke finde facit "+q.q);
 if(wrong){
  const first=options.findIndex((x,i)=>i!==correct);
  await p.locator(".choice").nth(first).click();
  assert.match(await p.locator(".feedback").innerText(),/Prøv igen/);
  assert.ok(!(await p.locator(".feedback").innerText()).includes(q.w),"Facitforklaring må ikke afsløres ved første fejlsvar");
 }
 await p.locator(".choice").nth(correct).click();
 assert.match(await p.locator(".feedback.good").innerText(),/Godt undersøgt/);
 await p.locator('[data-action="quiz-next"]').click();
}
async function run(){
 await waitReady();
 browser=await chromium.launch({executablePath:chrome,headless:true,args:["--no-sandbox"]});
 const ctx=await browser.newContext({viewport:{width:1366,height:900},reducedMotion:"reduce"});
 const page=await ctx.newPage(),errors=[],notFound=[];
 page.on("pageerror",e=>errors.push(e.message));
 page.on("response",r=>{if(r.status()>=400&&r.url().includes("/nytaarstalen/"))notFound.push(r.url()+" "+r.status())});
 await page.goto(site,{waitUntil:"networkidle"});
 assert.equal(await page.locator(".station").count(),5);
 assert.equal(await page.locator(".source").count(),2);
 const imageLoaded=await page.locator(".hero-art img").evaluateAll(images=>images.every(x=>x.complete&&x.naturalWidth>0));
 assert.ok(imageLoaded,"Scenens originale illustration skal indlæses");
 assert.ok(await page.evaluate(()=>typeof window.NYTAAR_PRESENTER?.open==="function"),"Præsentationens modul skal være indlæst");
 const shots=path.resolve(__dirname,"screenshots");fs.mkdirSync(shots,{recursive:true});
 await page.screenshot({path:path.join(shots,"nytaarstalen-forside.png"),fullPage:true});
 const data=await page.evaluate(()=>window.NYTAAR5D);
 let quizzed=0;
 for(const id of ["king","rhetoric"]){
  for(let level=1;level<=3;level++){
   await page.locator('.station[data-stage="'+id+'"]').click();
   await page.locator('[data-action="level"][data-level="'+level+'"]').click();
   if(id==="king")assert.equal(await page.locator(".source").count(),2,"Originaltekster og videoer tilgængelige");
   await page.locator('[data-action="quiz-start"]').click();
   for(const [i,q]of data.drills[id][level-1].entries()){
    assert.match(await page.locator(".question").innerText(),new RegExp(q.q.slice(0,12)));
    await clickQuestion(page,q,i===0);
    quizzed++;
   }
   assert.match(await page.locator(".completion").innerText(),/undersøgt 5 spørgsmål/);
   await goHome(page);
  }
 }
 for(let level=1;level<=3;level++){
  await page.locator('.station[data-stage="plan"]').click();
  await page.locator('[data-action="level"][data-level="'+level+'"]').click();
  for(const name of ["lookbackIdea","important","hope","image"]){
   await page.locator('[data-field="'+name+'"]').fill("Vi har lært meget om at hjælpe hinanden og prøve nye idéer i år.");
  }
  await page.locator('[data-action="plan-done"]').click();
  assert.ok(await page.locator("#part-opening").isVisible(),"Plan skal føre til skriveværkstedet");
  for(const f of ["opening","lookback","message","future"]){
   const text="Kære klasse, vi vil gerne tænke tilbage på det, vi har lært sammen. Vi har prøvet noget nyt og hjulpet hinanden. Det kan vi fortsætte med i næste år. ".repeat(3);
   await page.locator("#part-"+f).fill(level===1&&f==="opening"?"Kære klasse, <b>fællesskab</b> er vigtigt. "+text:text);
  }
  await page.locator(".writing-check").nth(0).check();
  await page.locator(".writing-check").nth(1).check();
  await page.locator('[data-action="write-done"]').click();
  assert.ok(await page.locator(".stage-preview").isVisible(),"Skriveværkstedet skal føre til talerstolen");
  await page.locator('[data-action="scene"][data-scene="klasse"]').click();
  assert.equal(await page.locator(".stage-preview").getAttribute("data-scene"),"klasse");
  assert.equal(await page.locator(".record-slot").count(),2,"To valgfrie lokale lydøvelser");
  assert.ok(await page.locator("#screen-record-guide").isVisible(),"Vejledningen til skærmoptagelse vises");
  assert.match(await page.locator("#screen-record-guide").innerText(),/Downloads/);
  assert.equal(await page.locator('a[href="https://classroom.google.com/"]').count(),1);
  await page.locator('[data-action="screen-present"]').click();
  assert.ok(await page.locator(".np-overlay").isVisible(),"Elevens tale åbner på egen præsentationsscene");
  assert.equal(await page.locator(".np-overlay").getAttribute("data-scene"),"klasse");
  assert.equal(await page.locator("#np-slide-counter").innerText(),"1 / 4");
  if(level===1){
   assert.match(await page.locator("#np-slide-text").innerText(),/<b>fællesskab<\/b>/,"HTML fra elevtekst må ikke blive fortolket");
   assert.equal(await page.locator(".np-slide-body b").count(),0);
   await page.screenshot({path:path.join(shots,"nytaarstalen-presentationsvisning.png"),fullPage:true});
  }
  await page.keyboard.press("ArrowRight");
  assert.equal(await page.locator("#np-slide-counter").innerText(),"2 / 4","Piletast går til næste del");
  await page.locator('[data-p-action="hide"]').click();
  assert.ok(await page.locator(".np-overlay").evaluate(e=>e.classList.contains("np-clean")));
  await page.keyboard.press("ArrowRight");
  assert.equal(await page.locator("#np-slide-counter").innerText(),"3 / 4","Navigation virker, når knapper er skjult");
  await page.locator('[data-p-action="show"]').click();
  await page.keyboard.press("Escape");
  assert.equal(await page.locator(".np-overlay").count(),0,"Escape lukker præsentationsvisningen");
  assert.ok(await page.locator("#screen-record-guide").isVisible(),"Opgaven vises igen efter præsentation");
  assert.equal(await page.locator('[data-action="screen-present"]').isDisabled(),false,"Elevens manuskript overlever sceneskift");
  const checks=page.locator(".stage-check");
  for(let i=0;i<3;i++)await checks.nth(i).check();
  await page.locator('[data-action="present-done"]').click();
  assert.match(await page.locator(".completion").innerText(),/Din stemme tæller/);
  await goHome(page);
 }
 const progress=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
 assert.equal(Object.keys(progress).length,5);
 assert.ok(Object.values(progress).every(a=>a.length===3),"Fem værksteder med tre trin gennemført");
 assert.ok(!JSON.stringify(progress).includes("Kære klasse"),"Elevens manuskript må ikke gemmes lokalt i fremskridtene");
 assert.equal(quizzed,30,"Alle 30 quizspørgsmål skal gennemspilles");
 assert.deepEqual(errors,[],"Ingen JavaScript-fejl");
 assert.deepEqual(notFound,[],"Alle sideressourcer indlæst");
 await ctx.close();
 const mobile=await browser.newContext({viewport:{width:390,height:844},isMobile:true,deviceScaleFactor:1,reducedMotion:"reduce"});
 const m=await mobile.newPage();await m.goto(site,{waitUntil:"networkidle"});
 await m.screenshot({path:path.join(shots,"nytaarstalen-mobil.png"),fullPage:true});
 await m.locator('.station[data-stage="present"]').click();
 const dim=await m.evaluate(()=>({w:innerWidth,scroll:document.documentElement.scrollWidth}));
 assert.ok(dim.scroll<=dim.w+3,"Ingen vandret mobilscroll "+JSON.stringify(dim));
 assert.ok(await m.locator("#screen-record-guide").isVisible());
 await m.locator(".back").click();await mobile.close();
 console.log("Nytårstalen BESTÅET: "+quizzed+" interaktive spørgsmål, 3 x plan/skriv/fremfør, skærmpræsentation, Chromebook/Classroom-vejledning, ESC/piletaster, desktop og mobil.");
}
run().catch(e=>{console.error(e.stack||e);process.exitCode=1}).finally(async()=>{if(browser)await browser.close();server.kill("SIGTERM")});
})();
