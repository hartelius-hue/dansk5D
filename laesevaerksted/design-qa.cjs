/* Visuel designkontrol af den selvstændige læseidentitet på desktop og mobil. */
"use strict";
const assert=require("node:assert/strict");
const fs=require("node:fs"),path=require("node:path"),cp=require("node:child_process");
const {chromium}=require("playwright-core");
const binary=["/usr/bin/google-chrome","/usr/bin/chromium","/usr/bin/chromium-browser"].find(fs.existsSync);
if(!binary)throw Error("Chromium/Chrome mangler");
const origin="http://127.0.0.1:8998";
const server=cp.spawn("python3",["-m","http.server","8998","--bind","127.0.0.1"],{cwd:path.resolve(__dirname,".."),stdio:"ignore"});
let browser;
async function ready(){for(let i=0;i<35;i++){try{const r=await fetch(origin+"/laesevaerksted/");if(r.ok)return}catch(e){}await new Promise(r=>setTimeout(r,200))}throw Error("Lokal testserver svarer ikke")}
async function run(){
 await ready();
 browser=await chromium.launch({executablePath:binary,headless:true,args:["--no-sandbox","--disable-gpu"]});
 const errs=[],bad=[];
 const widths=[1366,768,390];
 const screen=path.resolve(__dirname,"screenshots");
 fs.mkdirSync(screen,{recursive:true});
 for(const width of widths){
  const ctx=await browser.newContext({viewport:{width,height:width===390?844:width===768?1024:900},isMobile:width===390,deviceScaleFactor:1,reducedMotion:"reduce"});
  const page=await ctx.newPage();
  page.on("pageerror",e=>errs.push(width+": "+e.message));
  page.on("response",r=>{if(r.status()>=400&&r.url().includes("/laesevaerksted/"))bad.push(width+": "+r.url()+" "+r.status())});
  await page.goto(origin+"/laesevaerksted/",{waitUntil:"networkidle"});
  assert.equal(await page.locator(".intro-hero").count(),1);
  assert.equal(await page.locator(".lane-card").count(),4);
  assert.equal(await page.locator(".lane-book").count(),4,"Fire forskellige 3D-bogomslag");
  assert.equal(await page.locator(".reading-world .open-book").count(),1,"Åbent tredimensionelt bogopslag");
  const theme=await page.evaluate(()=>{
   const rgb=x=>getComputedStyle(document.querySelector(x)).backgroundImage;
   return {
    main:rgb(".intro-hero"),
    top:rgb(".sitebar"),
    paper:getComputedStyle(document.body).backgroundImage,
    bookVisible:getComputedStyle(document.querySelector(".lane-book")).display!=="none",
    scroll:document.documentElement.scrollWidth,
    win:window.innerWidth,
    heroBox:document.querySelector(".intro-hero").getBoundingClientRect().toJSON()
   };
  });
  assert.match(theme.main,/#|rgb|linear-gradient/,"Hero skal have ny gradient");
  assert.ok(theme.bookVisible,"Bøgerne må ikke være skjulte");
  assert.ok(theme.scroll<=theme.win+3,"Ingen vandret scroll på "+width+"px: "+JSON.stringify(theme));
  await page.screenshot({path:path.join(screen,"bibliotek-forside-"+width+".png"),fullPage:true});
  await page.locator(".lane-card").nth(2).click();
  assert.ok(await page.locator(".lane-heading-visual").isVisible(),"3D-bog på læsesporet");
  assert.equal(await page.locator(".mission-art .mini-book").count(),10,"3D-bogomslag til alle 10 læsemissioner");
  await page.locator(".mission-card").nth(0).click();
  assert.equal(await page.locator('[data-action="begin"]').count(),0,"Læsningen begynder med det samme");
  assert.equal(await page.locator(".reading-text p").count(),3);
  assert.ok(await page.locator(".reading-text").isVisible(),"Læsbare bogsider");
  if(width===390)assert.ok(await page.locator(".mette-dock").isHidden(),"Mette må ikke dække teksten på mobil; Mettes hjælpekort findes i opgaven");
  const reading=await page.evaluate(()=>{
   const e=document.querySelector(".reading-text");
   return {background:getComputedStyle(e).backgroundImage,border:getComputedStyle(e).borderLeftWidth,scroll:document.documentElement.scrollWidth,win:window.innerWidth}
  });
  assert.ok(reading.background.includes("linear-gradient"),"Teksten skal ligne en bogside");
  assert.ok(parseInt(reading.border,10)>=6,"Bogen skal have en tydelig ryg");
  assert.ok(reading.scroll<=reading.win+3,"Ingen vandret scroll på læsesiden: "+width+"px");
  await page.screenshot({path:path.join(screen,"bibliotek-laesning-"+width+".png"),fullPage:true});
  assert.equal(await page.locator(".learning-goals").count(),0,"Ingen informationstung introduktion");
  await page.locator('[data-action="helper"]').first().click();
  assert.ok(await page.locator("#helper-dialog").isVisible(),"Hjælp er valgfri");
  assert.match(await page.locator("#helper-content").innerText(),/Mettes råd/);
  await page.locator(".four-strategy summary").click();
  assert.match(await page.locator(".strategy-list").innerText(),/Forudsig/);
  assert.match(await page.locator(".strategy-list").innerText(),/Opsummér/);
  await page.locator("#close-helper").click();
  await page.locator('[data-action="read-done"]').click();
  assert.ok(await page.locator(".question-card").isVisible(),"Spørgsmålet vises straks");
  assert.ok(await page.locator(".reread-details").isVisible(),"Teksten kan genåbnes efter behov");
  assert.equal(await page.locator(".reread-details").getAttribute("open"),null,"Genlæsning er valgfri");
  await page.locator(".reread-details summary").click();
  assert.ok(await page.locator(".reread-details .reading-text").isVisible(),"Eleven kan se teksten igen");

  await ctx.close();
 }
 assert.deepEqual(errs,[],"Ingen JavaScript-fejl");
 assert.deepEqual(bad,[],"Alle sideressourcer findes");
 console.log("Nyt læsebibliotek bestået: 1366, 768 og 390 px, bogforside, 4 læsespor, 10 missionsomslag, læsetekst som bogside og ingen vandret scrolling.");
}
run().catch(e=>{console.error(e.stack||e);process.exitCode=1}).finally(async()=>{if(browser)await browser.close();server.kill("SIGTERM")});
