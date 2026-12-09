(function browserMonthlyQA(){
"use strict";
const assert=require("node:assert/strict"),cp=require("node:child_process"),fs=require("node:fs"),path=require("node:path"),{chromium}=require("playwright-core");
const binary=["/usr/bin/google-chrome","/usr/bin/chromium","/usr/bin/chromium-browser"].find(fs.existsSync);
if(!binary)throw Error("Chromium mangler");
const origin="http://127.0.0.1:8999";
const server=cp.spawn("python3",["-m","http.server","8999","--bind","127.0.0.1"],{cwd:path.resolve(__dirname,".."),stdio:"ignore"});
let browser;
async function ready(){for(let i=0;i<45;i++){try{const r=await fetch(origin+"/maanedsopgaver/");if(r.ok)return}catch(e){}await new Promise(r=>setTimeout(r,150))}throw Error("Månedsbibliotekets testserver svarer ikke")}
async function createPage(ctx,day){
 const p=await ctx.newPage();
 await p.addInitScript(iso=>{
  const NativeDate=Date;const fixed=NativeDate.parse(iso);
  class FixedDate extends NativeDate{
   constructor(...args){super(...(args.length?args:[fixed]))}
   static now(){return fixed}
  }
  window.Date=FixedDate;
 },day);
 await p.goto(origin+"/maanedsopgaver/",{waitUntil:"networkidle"});
 return p;
}
async function choose(page,q,wrongFirst=false){
 const buttons=page.locator(".choice");
 const texts=(await buttons.allTextContents()).map(s=>s.trim());
 const right=texts.findIndex(s=>s.endsWith(q.options[q.answer]));
 assert.ok(right>=0,"Kan ikke finde facitmulighed: "+q.question);
 if(wrongFirst){
  const wrong=texts.findIndex((s,i)=>i!==right);
  await buttons.nth(wrong).click();
  assert.match(await page.locator(".hint:not([hidden])").first().innerText(),/Prøv igen/);
 }
 await page.locator(".choice").nth(right).click();
 assert.ok(await page.locator('[data-a="next"]').isVisible(),"Næste mangler efter færdiggjort spørgsmål");
 await page.locator('[data-a="next"]').click();
}
async function solveBook(page,m,t,includeHint){
 await page.locator('.book-cover[data-id="'+m.id+'"]').click();
 const levelButtons=page.locator(".level-card");
 assert.equal(await levelButtons.count(),2,"To tydeligt adskilte trin");
 assert.ok(!(await levelButtons.first().innerText()).includes("undefined"),"Ingen undefined i Trin 1");
 assert.ok(!(await levelButtons.last().innerText()).includes("undefined"),"Ingen undefined i Trin 2");
 await page.locator('.level-card[data-level="'+t.level+'"]').click();
 assert.ok(!(await page.locator(".workbook").innerText()).includes("undefined"),"Trin må ikke være undefined i arbejdsbogen");
 assert.equal(await page.locator(".workbook").count(),1);
 assert.match(await page.locator(".step-title").innerText(),/Forudsig/);
 await page.locator("#prediction").fill("Jeg tror, at fortællingen vil handle om at undersøge et mystisk problem.");
 await page.locator('[data-a="next"]').click();
 assert.equal(await page.locator(".paper p").count(),3);
 await page.locator('[data-a="read"]').click();
 await page.locator("#question").fill("Hvorfor valgte personen at gøre sådan?");
 await page.locator('[data-a="next"]').click();
 await choose(page,t.words,includeHint);
 await choose(page,t.reading[0]);
 await choose(page,t.reading[1]);
 await page.locator("#summary").fill("Først møder vi et problem i fortællingen. Derefter prøver personerne at finde løsningen. Til sidst bliver problemet undersøgt og afsluttet.");
 await page.locator('[data-a="next"]').click();
 assert.match(await page.locator(".step-title").innerText(),/flydende læsning/i);
 await page.locator('[data-a="reread"]').click();
 await choose(page,t.grammar);
 await page.locator("#spell-input").fill(t.spell.answer);
 await page.locator('[data-a="spell"]').click();
 await page.locator('[data-a="next"]').click();
 for(let i=0;i<4;i++)await page.locator('[data-a="order"][data-index="'+i+'"]').click();
 await page.locator('[data-a="ordercheck"]').click();
 await page.locator('[data-a="next"]').click();
 for(let i=0;i<3;i++){
  await page.locator('[data-a="left"][data-index="'+i+'"]').click();
  await page.locator('[data-a="right"][data-index="'+i+'"]').click();
 }
 await page.locator('[data-a="next"]').click();
 await page.locator("#writing").fill(("Jeg beskriver en tydelig situation og begrunder, hvad personen vælger. ").repeat(15));
 await page.locator('[data-a="finish"]').click();
 assert.match(await page.locator(".result-panel").innerText(),/gennemført/);
 assert.match(await page.locator(".stamp-list").innerText(),/Flydende læsning/);
 await page.locator("#shelf-btn").click();
}
async function main(){
 await ready();
 browser=await chromium.launch({executablePath:binary,headless:true,args:["--no-sandbox"]});
 const nowCtx=await browser.newContext({viewport:{width:1366,height:850},reducedMotion:"reduce"});
 const now=await createPage(nowCtx,"2026-12-09T14:00:00+01:00");
 assert.equal(await now.locator(".book-cover").count(),7);
 assert.equal(await now.locator(".cover-illustration img").count(),7,"Alle syv bøger skal være illustrerede");
 assert.equal(await now.locator(".hero-books .hero-book").count(),3,"Forsiden skal vise tredimensionelle bøger");
 assert.equal(await now.locator(".shelf-sign").count(),1,"Bogreolen skal have gyldent biblioteksskilt");
 const heroArt=await now.locator(".hero").evaluate(el=>getComputedStyle(el).backgroundImage);
 assert.ok(heroArt.includes("library-room.webp"),"Forsiden skal være et magisk, illustreret bibliotek");
 assert.equal(await now.locator(".book-cover:not([disabled])").count(),1,"I december er kun december åben");
 assert.equal(await now.locator(".book-cover[disabled]").count(),6);
 await now.locator('.book-cover[data-id="dec"]').click();
 await now.locator('.level-card[data-level="1"]').click();
 assert.equal(await now.locator(".book-opening-overlay").count(),0,"Reduceret bevægelse: ingen animation");
 assert.ok(await now.locator("#prediction").isVisible(),"Eleven kan straks begynde");
 await nowCtx.close();
 // Bevægelsesvariant: bogen åbner og forsvinder automatisk efter ca. ét sekund.
 const motion=await browser.newContext({viewport:{width:1366,height:900},reducedMotion:"no-preference"});
 const animated=await createPage(motion,"2026-12-09T14:00:00+01:00");
 await animated.locator('.book-cover[data-id="dec"]').click();
 await animated.locator('.level-card[data-level="1"]').click();
 assert.ok(await animated.locator(".book-opening-overlay").isVisible(),"Bogåbningen skal vises ved klik");
 assert.equal(await animated.locator(".book-opening-cover img").getAttribute("src"),"art/dec.svg","Samme månedsomslag vises i animationen");
 await animated.locator(".book-opening-overlay").waitFor({state:"detached",timeout:5000});
 assert.ok(await animated.locator("#prediction").isVisible(),"Første opgave vises automatisk efter åbningen");
 await animated.locator('button.back[data-a="month"]').click();
 await animated.locator('.level-card[data-level="2"]').click();
 assert.ok(await animated.locator(".book-opening-overlay").isVisible(),"Begge trin får animation");
 await animated.locator(".book-opening-skip").click();
 assert.equal(await animated.locator(".book-opening-overlay").count(),0,"Spring-over skal lukke straks");
 assert.ok(await animated.locator("#prediction").evaluate(el=>el===document.activeElement),"Fokus flyttes til opgaven efter spring-over");
 await motion.close();
 const ctx=await browser.newContext({viewport:{width:1366,height:900},reducedMotion:"reduce"});
 const page=await createPage(ctx,"2027-07-07T12:00:00+02:00");
 const errors=[],bad=[];
 page.on("pageerror",e=>errors.push(e.message));
 page.on("response",r=>{if(r.status()>=400&&r.url().includes("/maanedsopgaver/"))bad.push(r.url()+" "+r.status())});
 assert.equal(await page.locator(".book-cover:not([disabled])").count(),7,"Alle bøger skal være åbne i juli 2027");
 const coversLoaded=await page.locator(".cover-illustration img").evaluateAll(images=>images.every(img=>img.complete&&img.naturalWidth>0));
 assert.ok(coversLoaded,"Syv sæsonillustrationer skal kunne indlæses");
 const packs=await page.evaluate(()=>window.MAANEDSPAKKER);
 let finished=0;
 for(const m of packs)for(const t of m.tiers){await solveBook(page,m,t,finished===0);finished++;}
 const progress=await page.evaluate(()=>JSON.parse(localStorage.getItem("dansk5d-maanedsbibliotek-v1")||"{}"));
 assert.equal(Object.keys(progress).length,14);
 assert.equal(Object.values(progress).filter(x=>x.done).length,14);
 assert.ok(Object.values(progress).every(x=>!Object.prototype.hasOwnProperty.call(x,"writing")&&!Object.prototype.hasOwnProperty.call(x,"name")),"Ingen elevtekster i localStorage");
 assert.deepEqual(errors,[],"Ingen browserfejl");
 assert.deepEqual(bad,[],"Ingen manglende lokale filer");
 const shots=path.resolve(__dirname,"screenshots");fs.mkdirSync(shots,{recursive:true});
 await page.screenshot({path:path.join(shots,"maanedsreol-desktop.png"),fullPage:true});
 await ctx.close();
 const mob=await browser.newContext({viewport:{width:390,height:844},isMobile:true,deviceScaleFactor:1,reducedMotion:"reduce"});
 const mobile=await createPage(mob,"2026-12-10T12:00:00+01:00");
 const dim=await mobile.evaluate(()=>({scroll:document.documentElement.scrollWidth,win:innerWidth}));
 assert.ok(dim.scroll<=dim.win+3,"Vandret scroll på mobil: "+JSON.stringify(dim));
 await mobile.screenshot({path:path.join(shots,"maanedsreol-mobil.png"),fullPage:true});
 await mobile.locator('.book-cover[data-id="dec"]').click();
 await mobile.locator('.level-card[data-level="1"]').click();
 await mobile.locator('[data-a="next"]').click();
 assert.ok(await mobile.locator(".paper").isVisible());
 const reading=await mobile.evaluate(()=>({scroll:document.documentElement.scrollWidth,win:innerWidth}));
 assert.ok(reading.scroll<=reading.win+3,"Vandret scroll i læsning");
 await mobile.screenshot({path:path.join(shots,"maanedslaesning-mobil.png"),fullPage:true});
 await mob.close();
 console.log("Månedsbiblioteket BESTÅET: "+finished+" komplette bøger, 7 låsedatoer, alle 4 læsestrategier, genlæsning, stave- og sprogopgaver, skriveværksted og mobil.");
}
main().catch(e=>{console.error(e.stack||e);process.exitCode=1}).finally(async()=>{if(browser)await browser.close();server.kill("SIGTERM")});
})();
