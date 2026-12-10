(function browserChapterQA(){
"use strict";
const assert=require("node:assert/strict"),cp=require("node:child_process"),fs=require("node:fs"),path=require("node:path"),{chromium}=require("playwright-core");
const binary=["/usr/bin/google-chrome","/usr/bin/chromium","/usr/bin/chromium-browser"].find(fs.existsSync);
if(!binary)throw Error("Chromium/Chrome mangler");
const origin="http://127.0.0.1:8997",dataKey="dansk5d-kapitelboeger-v1";
const server=cp.spawn("python3",["-m","http.server","8997","--bind","127.0.0.1"],{cwd:path.resolve(__dirname,"..",".."),stdio:"ignore"});
let browser;
async function ready(){for(let i=0;i<45;i++){try{const r=await fetch(origin+"/maanedsopgaver/kapitelboeger/");if(r.ok)return}catch(e){}await new Promise(r=>setTimeout(r,150))}throw Error("Kapitelbiblioteket kunne ikke åbnes")}
async function choose(page,q,wrong=false){
 const buttons=page.locator(".choice");const options=await buttons.allTextContents();
 const answer=options.findIndex(x=>x.includes(q.choices[q.correct]));
 assert.ok(answer>=0,"Kan ikke finde korrekt mulighed: "+q.prompt);
 if(wrong){
  const first=options.findIndex((x,i)=>i!==answer);
  await buttons.nth(first).click();
  assert.match(await page.locator(".feedback").innerText(),/Prøv igen/);
  assert.ok(!(await page.locator(".question-panel").innerText()).includes("Det rigtige svar er"),"Ingen facit afsløres ved første fejl");
 }
 await page.locator(".choice").nth(answer).click();
 assert.match(await page.locator(".feedback.good").innerText(),/Godt læst/);
 await page.locator('[data-action="quiz-next"]').click();
}
async function run(){
 await ready();
 browser=await chromium.launch({executablePath:binary,headless:true,args:["--no-sandbox"]});
 const ctx=await browser.newContext({viewport:{width:1366,height:900},reducedMotion:"reduce"});
 const page=await ctx.newPage(),errors=[],missing=[];
 page.on("pageerror",e=>errors.push(e.message));
 page.on("response",r=>{if(r.status()>=400&&r.url().includes("/maanedsopgaver/kapitelboeger/"))missing.push(r.url()+" "+r.status())});
 await page.goto(origin+"/maanedsopgaver/kapitelboeger/",{waitUntil:"networkidle"});
 assert.equal(await page.locator(".cover-button").count(),3,"Tre originale bogomslag");
 const loaded=await page.locator(".cover-button img").evaluateAll(images=>images.every(img=>img.complete&&img.naturalWidth>0));
 assert.ok(loaded,"Originale bogomslag skal indlæses");
 const screenshotDir=path.join(__dirname,"screenshots");fs.mkdirSync(screenshotDir,{recursive:true});
 await page.screenshot({path:path.join(screenshotDir,"kapitelbibliotek-desktop.png"),fullPage:true});
 // These scripts are loaded in global context; inspect them without hard-coded answers.
 const books=await page.evaluate(()=>window.KAPITELBOEGER);
 let completed=0;
 for(const b of books){
  await page.locator('.cover-button[data-id="'+b.id+'"]').click();
  assert.equal(await page.locator(".chapter-tile").count(),5);
  assert.equal(await page.locator(".chapter-tile:not([disabled])").count(),1,"Kapitelrækkefølgen beskyttes");
  await page.locator('.chapter-tile[data-n="0"]').click();
  for(let i=0;i<b.chapters.length;i++){
   const chapter=b.chapters[i];
   assert.ok(await page.locator(".reading-page").isVisible(),"Kapiteltekst skal vises først");
   assert.equal(await page.locator(".reading-page p").count(),chapter.paragraphs.length);
   if(i===0&&b.id==="kataloget"){
    const before=await page.evaluate(key=>localStorage.getItem(key),dataKey);
    assert.ok(!before||JSON.parse(before)[b.id]===undefined,"Ingen falsk gennemførsel ved åbning");
    await page.locator("summary").click();
    assert.match(await page.locator(".details").innerText(),/Forudsig/);
   }
   await page.locator('[data-action="questions"]').click();
   await choose(page,chapter.questions[0],i===0);
   await choose(page,chapter.questions[1]);
   assert.ok(await page.locator("#reflection").isVisible(),"Skriftlig fortolkning efter læsning");
   if(i===0&&b.id==="kataloget"){
    await page.locator("#reflection").fill("Det er svært.");
    await page.locator('[data-action="finish"]').click();
    assert.ok(await page.locator("#reflection").isVisible(),"Korte ikke-forklarende svar skal ikke fuldføre kapitlet");
   }
   await page.locator("#reflection").fill(("Jeg lægger mærke til, at personen forandrer sin opfattelse, fordi nye oplysninger giver en anden forklaring. Det ses i kapitlets valg og samtaler. ").repeat(2));
   await page.locator('[data-action="finish"]').click();
   assert.match(await page.locator(".end-panel").innerText(),/gennemført|læst hele bogen/);
   completed++;
   if(i<4)await page.locator('[data-action="chapter"][data-n="'+(i+1)+'"]').click();
  }
  await page.locator('.end-panel [data-action="book"]').click();
  assert.equal(await page.locator(".chapter-tile:not([disabled])").count(),5,"Gennemførte kapitler skal kunne genlæses");
  await page.locator(".back").click();
 }
 const progress=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)),dataKey);
 assert.equal(Object.keys(progress).length,3);
 assert.deepEqual(Object.values(progress).map(v=>v.done.length),[5,5,5]);
 assert.ok(Object.values(progress).every(v=>!Object.prototype.hasOwnProperty.call(v,"reflection")&&!Object.prototype.hasOwnProperty.call(v,"name")),"Ingen elevtekst eller persondata gemt");
 assert.deepEqual(errors,[],"Ingen JavaScript-fejl");
 assert.deepEqual(missing,[],"Ingen manglende lokale filer");
 await ctx.close();
 const mobile=await browser.newContext({viewport:{width:390,height:844},isMobile:true,deviceScaleFactor:1,reducedMotion:"reduce"});
 const mob=await mobile.newPage();await mob.goto(origin+"/maanedsopgaver/kapitelboeger/",{waitUntil:"networkidle"});
 await mob.screenshot({path:path.join(screenshotDir,"kapitelbibliotek-mobil.png"),fullPage:true});
 await mob.locator('.cover-button[data-id="navnebyen"]').click();
 await mob.locator('.chapter-tile[data-n="0"]').click();
 assert.ok(await mob.locator(".reading-page").isVisible());
 const dimensions=await mob.evaluate(()=>({window:innerWidth,scroll:document.documentElement.scrollWidth}));
 assert.ok(dimensions.scroll<=dimensions.window+3,"Ingen vandret scroll i læsning "+JSON.stringify(dimensions));
 await mob.screenshot({path:path.join(screenshotDir,"kapitel-laesning-mobil.png"),fullPage:true});
 await mobile.close();
 console.log("Kapitelbibliotek BESTÅET: "+completed+" komplette kapitler, 30 fortolkningsspørgsmål, 15 begrundelser, bogmærker, desktop og mobil.");
}
run().catch(e=>{console.error(e.stack||e);process.exitCode=1}).finally(async()=>{if(browser)await browser.close();server.kill("SIGTERM")});
})();
