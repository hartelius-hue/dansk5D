(function fullBrowserQA(){
"use strict";
const assert=require("node:assert/strict"),cp=require("node:child_process"),fs=require("node:fs"),path=require("node:path"),{chromium}=require("playwright-core");
const binary=["/usr/bin/google-chrome","/usr/bin/chromium","/usr/bin/chromium-browser"].find(fs.existsSync);
if(!binary)throw Error("Chromium er ikke installeret");
const origin="http://127.0.0.1:8992";
const server=cp.spawn("python3",["-m","http.server","8992","--bind","127.0.0.1"],{cwd:path.resolve(__dirname,".."),stdio:"ignore"});
let browser;
async function ready(){for(let i=0;i<45;i++){try{const r=await fetch(origin+"/laesevaerksted/");if(r.ok)return;}catch(e){}await new Promise(r=>setTimeout(r,200))}throw Error("Læseserver kunne ikke starte")}
async function clickCorrect(page,task){
 const answers=page.locator(".answers .answer");
 let index=-1;
 const visible=await answers.allInnerTexts();
 if(task.kind==="evidence"){index=visible.findIndex(x=>x.includes("Afsnit "+(task.evidence+1)+" ·"))}
 else index=visible.findIndex(x=>x.trim().endsWith(task.choices[0]));
 assert.ok(index>=0,"Kan ikke finde korrekt svar: "+task.prompt+"\n"+visible.join("\n"));
 await answers.nth(index).click();
 const next=page.locator('[data-action="next"]');
 assert.ok(await next.isVisible(),"Næste-funktionen mangler efter et rigtigt svar");
 await next.click();
}
async function run(){
 await ready();
 browser=await chromium.launch({executablePath:binary,headless:true,args:["--no-sandbox","--disable-gpu"]});
 const ctx=await browser.newContext({viewport:{width:1380,height:910},reducedMotion:"reduce"});
 const page=await ctx.newPage(),errors=[],failedAssets=[];
 page.on("pageerror",e=>errors.push(e.message));
 page.on("response",response=>{if(response.status()>=400&&response.url().includes("/assets/"))failedAssets.push(response.url()+" "+response.status())});
 await page.goto(origin+"/laesevaerksted/",{waitUntil:"networkidle"});
 assert.match(await page.title(),/Læseværkstedet/);
 assert.equal(await page.locator(".lane-card").count(),4,"Der skal være fire læseverdener");
 assert.ok(await page.locator(".mette-dock").isVisible(),"Mette skal være synlig");
 await page.locator("#mette-help").click();
 assert.ok(await page.locator("#helper-dialog").isVisible());
 await page.locator("#close-helper").click();
 const packs=await page.evaluate(()=>window.LAESE_PACKS);
 let runs=0,questions=0;
 for(const [li,l] of packs.entries()){
  await page.locator('.lane-card[data-id="'+l.id+'"]').click();
  assert.equal(await page.locator(".mission-card").count(),10,"Ti læsemissioner for "+l.id);
  for(let mi=0;mi<10;mi++){
   if(mi>0)assert.equal(await page.locator(".mission-card").count(),10);
   await page.locator('.mission-card[data-n="'+mi+'"]').click();
   assert.equal(await page.locator('[data-action="begin"]').count(),0,"Opgaven skal begynde direkte uden ekstra introduktion");
   assert.equal(await page.locator(".reading-text p").count(),3,"Tre originale afsnit");
   assert.equal(await page.locator(".learning-goals").count(),0,"Ingen lange mål eller læseråd før teksten");
   await page.locator('[data-action="read-done"]').click();
   for(let qi=0;qi<3;qi++){
    const q=l.missions[mi].questions[qi];
    if(li===0&&mi===0&&qi===0){
     const choices=await page.locator(".answers .answer").allInnerTexts();
     const wrong=choices.findIndex(x=>!x.trim().endsWith(q.choices[0]));
     assert.ok(wrong>=0);
     await page.locator(".answers .answer").nth(wrong).click();
     assert.match(await page.locator("#feedback").innerText(),/Prøv én gang til/,"Hint før facit");
    }
    await clickCorrect(page,q);questions++;
   }
   assert.ok(await page.locator(".result-hero").isVisible(),"Missionen skal afsluttes med faglig evaluering");
   assert.match(await page.locator(".result-next").innerText(),/næste læseskridt/i);
   runs++;
   if(mi===0&&li===0){
    await page.locator(".extra-notes summary").click();
    await page.locator('[data-action="again"]').click();
    assert.ok(await page.locator('[data-action="repeat-done"]').isVisible());
    await page.locator('[data-action="repeat-done"]').click();
    assert.match(await page.locator(".result-hero").innerText(),/læst teksten igen/);
   }
   await page.locator('button.crumb[data-action="lane"]').click();
  }
  await page.locator('button.crumb[data-action="home"]').click();
 }
 const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem("dansk5d-laeserejse-v1")||"{}").records||[]);
 assert.equal(saved.length,40,"40 læseforsøg gemmes lokalt");
 assert.equal(saved.filter(r=>r.pass).length,40,"Alle 40 gennemspilninger skal klares");
 assert.ok(saved.every(r=>r.firstCorrect>=2 && r.evidenceCorrect),"Forståelse og tekstbeviser skal tælle før progression");
 assert.ok(saved.every(r=>!Object.prototype.hasOwnProperty.call(r,"name")&&!Object.prototype.hasOwnProperty.call(r,"studentNumber")),"Testpersondata må ikke lagres");
 await page.locator("#nav-progress").click();
 assert.equal(await page.locator(".progress-row").count(),4);
 await page.locator("#nav-guide").click();
 assert.ok(await page.locator("#teacher-dialog").isVisible());
 assert.match(await page.locator("#teacher-dialog").innerText(),/ikke en visning af elevens testkategori/);
 await page.locator("#close-teacher").click();
 fs.mkdirSync(path.join(__dirname,"screenshots"),{recursive:true});
 await page.locator("#nav-home").click();
 await page.screenshot({path:path.join(__dirname,"screenshots","laese-desktop.png"),fullPage:true});
 // Kontroller også adgang fra den oprindelige danskportal.
 await page.goto(origin+"/",{waitUntil:"networkidle"});
 assert.ok(await page.locator('a[href="laesevaerksted/"]').first().isVisible(),"Læseværksted-link på forsiden");
 assert.equal(await page.locator(".reading-5d-entry").count(),1,"Læsebanneren skal stå på forsiden");
 const mobile=await browser.newContext({viewport:{width:390,height:844},isMobile:true,deviceScaleFactor:1,reducedMotion:"reduce"});
 const small=await mobile.newPage();small.on("pageerror",e=>errors.push("Mobil: "+e.message));
 await small.goto(origin+"/laesevaerksted/",{waitUntil:"networkidle"});
 assert.equal(await small.locator(".lane-card").count(),4);
 assert.ok(await small.locator(".mette-dock").isVisible());
 const dimension=await small.evaluate(()=>({document:document.documentElement.scrollWidth,viewport:innerWidth}));
 assert.ok(dimension.document<=dimension.viewport+4,"Vandret mobilscroll: "+JSON.stringify(dimension));
 await small.locator(".lane-card").nth(3).click();
 await small.locator(".mission-card").nth(0).click();
 assert.equal(await small.locator('[data-action="begin"]').count(),0,"Også mobil skal åbne læseteksten direkte");
 assert.ok(await small.locator(".reading-text").isVisible(),"Teksten skal være klar straks på mobil");
 await small.screenshot({path:path.join(__dirname,"screenshots","laese-mobil.png"),fullPage:true});
 const mobileReading=await small.evaluate(()=>({document:document.documentElement.scrollWidth,viewport:innerWidth}));
 assert.ok(mobileReading.document<=mobileReading.viewport+4,"Vandret scroll i læsetekst");
 await mobile.close();await ctx.close();
 assert.deepEqual(errors,[],"Ingen JavaScript-fejl");
 assert.deepEqual(failedAssets,[],"Alle 3D-billeder skal kunne indlæses");
 console.log("Læseværkstedet BESTÅET: "+runs+" komplette læsemissioner, "+questions+" interaktive spørgsmål, 4 læsespor, tekstbeviser, hints, gentagen læsning, lokal fremgang, forside, Mette og mobil.");
}
run().catch(e=>{console.error(e.stack||e);process.exitCode=1}).finally(async()=>{if(browser)await browser.close();server.kill("SIGTERM")});
})();
