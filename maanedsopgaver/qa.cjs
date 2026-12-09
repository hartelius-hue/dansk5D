(function monthlyQA(){
"use strict";
const fs=require("node:fs"),vm=require("node:vm"),path=require("node:path"),assert=require("node:assert/strict");
const root=path.resolve(__dirname,"..");
const get=p=>fs.readFileSync(path.resolve(root,p),"utf8");
const ctx=vm.createContext({window:{}});
const names=["data-vinter.js","data-foraar-1.js","data-foraar-2.js","data-sommer.js"];
for(const n of names)vm.runInContext(get("maanedsopgaver/"+n),ctx,{filename:n});
const packs=ctx.window.MAANEDSPAKKER;
assert.equal(packs.length,7,"Der skal være syv månedsbøger fra december til juni");
const dates=packs.map(m=>m.year+"-"+String(m.month).padStart(2,"0"));
assert.equal(dates.join(","),"2026-12,2027-01,2027-02,2027-03,2027-04,2027-05,2027-06");
const all=new Set();let mc=0,books=0;
for(const m of packs){
 assert.equal(m.tiers.length,2,"Der skal være Trin 1 og Trin 2 i "+m.name);
 assert.equal(m.tiers[0].level,1);assert.equal(m.tiers[1].level,2);
 assert.ok(m.subtitle&&m.scene&&m.focus&&m.colors.length===2);
 for(const t of m.tiers){
  books++;
  assert.ok(t.title&&!all.has(t.title),"Hvert trin har selvstændig titel");all.add(t.title);
  assert.equal(t.story.length,3,"Tre originale afsnit");
  assert.ok(t.story.every(s=>s.length>75),"Ingen tomme afsnit");
  assert.ok(t.predict.length>=20,"Forudsigelse er obligatorisk");
  assert.equal(t.reading.length,2,"To læseforståelsesspørgsmål");
  for(const q of [...t.reading,t.words,t.grammar]){
   assert.ok(q.question&&q.hint&&q.why,"Spørgsmål, tip og forklaring");
   assert.equal(q.options.length,3);
   assert.ok(Number.isInteger(q.answer)&&q.answer>=0&&q.answer<=2,"Facitindeks skal være gyldigt");
   assert.equal(new Set(q.options).size,3,"Ingen identiske svarmuligheder");
   assert.ok(q.options.every(o=>o.trim().length>0));
   mc++;
  }
  assert.ok(t.spell.answer&&t.spell.prompt&&t.spell.hint);
  assert.equal(t.sequence.length,4);
  assert.equal(new Set(t.sequence).size,4);
  assert.equal(t.pairs.length,3);
  assert.equal(new Set(t.pairs.map(x=>x[0])).size,3);
  assert.equal(new Set(t.pairs.map(x=>x[1])).size,3);
  assert.ok(t.writing.minWords>=35&&t.writing.prompt.length>=40);
  assert.ok(t.writing.check.length>=3);
 }
}
const js=get("maanedsopgaver/app.js"),html=get("maanedsopgaver/index.html"),css=get("maanedsopgaver/style.css")+get("maanedsopgaver/premium.css");
assert.ok(js.includes("level:index+1"),"Trin må ikke kunne blive undefined selv med ældre cache");
assert.ok(js.includes("openBookAnimation")&&js.includes("dismissBookOpening"),"Bogåbning og spring-over skal findes");
assert.ok(js.includes('matchMedia("(prefers-reduced-motion: reduce)")'),"Bevægelsesindstillingen skal respekteres");
assert.ok(html.includes('href="book-opening.css?v='),"Bogåbningens CSS skal indlæses");
const openingCSS=get("maanedsopgaver/book-opening.css");
assert.ok(openingCSS.includes("@media(prefers-reduced-motion:reduce)")&&openingCSS.includes(".book-opening-skip"),"Animationen skal kunne undlades eller springes over");
assert.ok(js.includes("cover-illustration")&&js.includes("coverArt"),"Sæsonillustrationerne skal vises i bogreolen");
for(const month of ["dec","jan","feb","mar","apr","may","jun"]){const art=get("maanedsopgaver/art/"+month+".svg");assert.ok(art.startsWith("<svg")&&art.includes("</svg>"),"Gyldigt omslag for "+month);}
new vm.Script(js);
for(const term of ["Europe/Copenhagen","Forudsig","Spørg","Opklar","Opsummér","flydende læsning","readStart","repeatStart","wordCount","localStorage","clipboard"]){assert.ok(js.toLocaleLowerCase("da-DK").includes(term.toLocaleLowerCase("da-DK")),"Motoren mangler "+term);}
assert.ok(!/læseflyd/i.test(js+html+css),"Brug flydende læsning, aldrig læseflyd");
for(const name of names)assert.ok(html.includes('src="'+name+'?v='),"Versionsmærket indlæsning af "+name);
assert.ok(html.includes('src="app.js?v=')&&html.includes('href="style.css?v='));
assert.ok(html.includes('href="premium.css?v='),"Professionelt sæsonbogdesign skal være aktivt");
assert.ok(html.includes('href="enchantment.css?v='),"Magisk biblioteksdesign skal være aktivt");
const scene=get("maanedsopgaver/art/library-room.svg");
assert.ok(scene.startsWith("<svg") && scene.includes("</svg>") && scene.includes("lanterns") && scene.includes("reading chair"),"Det originale hyggelige bibliotek skal indlæses");
const magic=get("maanedsopgaver/enchantment.css");
assert.ok(fs.statSync(path.resolve(root,"maanedsopgaver/art/library-room.webp")).size>100000,"3D-bibliotekets WebP-billede skal findes som rigtig fil");
assert.ok(magic.includes('url("art/library-room.webp")')&&magic.includes(".shelf-sign"),"Biblioteksillustration og magisk bogreol skal have rigtigt tema");
assert.ok(get("index.html").includes('href="maanedsopgaver/"'),"Månedsbibliotek i navigationen");
assert.ok(get("app.js").includes("monthly-5d-entry"),"Månedsbibliotek på danskforsiden");
assert.ok(css.includes("@media(max-width:430px)")&&css.includes("@media(prefers-reduced-motion:reduce)"),"Mobil og reduceret animation");
assert.ok(!/klasseprofil|Anna\b|Hogrefe.*score/i.test(js),"Ingen privat testdata");
console.log(JSON.stringify({result:"OK",months:packs.length,books,interactiveMultipleChoice:mc,readingStages:books*2,strategiesPerBook:4,from:dates[0],through:dates.at(-1)}));
})();
