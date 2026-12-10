(function checkWorkshop(){
"use strict";
const fs=require("node:fs"),vm=require("node:vm"),path=require("node:path"),assert=require("node:assert/strict");
const root=path.resolve(__dirname,".."),read=name=>fs.readFileSync(path.join(root,name),"utf8");
const ctx=vm.createContext({window:{}});
const names=["opdag","spor","flyd","dyb"];
for(const name of names)vm.runInContext(read("laesevaerksted/data-"+name+".js"),ctx,{filename:name+".js"});
const packs=ctx.window.LAESE_PACKS;
assert.equal(packs.length,4,"Nøjagtig fire undervisningsspor");
assert.deepEqual(Array.from(packs.map(p=>p.id)),names);
assert.deepEqual(Array.from(packs.map(p=>p.missions.length)),[10,10,10,10],"Mindst ti læsemissioner i hvert spor");
const all=new Set(),words=[];
let count=0;
for(let lane=0;lane<4;lane++){
 const p=packs[lane];
 assert.ok(/^#[0-9A-Fa-f]{6}$/.test(p.color)&&/^#[0-9A-Fa-f]{6}$/.test(p.dark),p.id+" farver");
 assert.ok(p.title&&p.goal&&p.guide&&p.strategy&&p.art,p.id+" fagdidaktik");
 assert.ok(!/før.fase|erkendelse|stabilisering|beherskelse|automatisering/i.test(p.title),"Elevens overskrift må ikke afsløre testkategori");
 const local=new Set();
 for(const [i,m] of p.missions.entries()){
  assert.ok(m.title&&m.genre&&m.focus,"Opgaven skal have overskrift, genre og træningsmål");
  assert.ok(!local.has(m.title),p.id+" dubletoverskrift "+m.title);local.add(m.title);
  assert.ok(!all.has(m.title),"Samme historie genbruges ikke på tværs af spor: "+m.title);all.add(m.title);
  assert.equal(m.paragraphs.length,3,"Hver mission skal have tre tydelige afsnit");
  assert.ok(m.paragraphs.every(x=>x.length>70),m.title+" afsnit må ikke være tomt");
  const w=m.paragraphs.join(" ").split(/\s+/).length;words.push({lane:p.id,words:w});
  const min=[60,80,105,125][lane];
  assert.ok(w>=min,m.title+" kræver mindst "+min+" ord, fandt "+w);
  assert.equal(m.questions.length,3,m.title+" tre læseudfordringer");
  assert.equal(m.questions[0].kind,"fact");assert.equal(m.questions[1].kind,"infer");assert.equal(m.questions[2].kind,"evidence");
  for(let j=0;j<2;j++){
   const q=m.questions[j];
   assert.ok(q.prompt&&q.hint&&q.explain,m.title+" mangler vejledning");
   assert.equal(q.choices.length,3,m.title+" tre svarmuligheder");
   assert.equal(new Set(q.choices).size,3,m.title+" svar må ikke være dubletter");
   assert.ok(q.choices.every(x=>typeof x==="string"&&x.trim().length>=2),m.title+" svarmulighederne skal have rigtigt indhold");
  }
  assert.ok(Number.isInteger(m.questions[2].evidence) && m.questions[2].evidence>=0&&m.questions[2].evidence<=2,m.title+" ugyldigt tekstbevis");
  count+=3;
 }
}
const minmax=names.map(n=>{const group=words.filter(x=>x.lane===n).map(x=>x.words);return {lane:n,min:Math.min(...group),max:Math.max(...group),avg:Math.round(group.reduce((a,b)=>a+b)/group.length)}});
const entry=read("laesevaerksted/index.html");
for(const name of names)assert.ok(entry.includes('src="data-'+name+'.js"'),"Indlæser "+name);
assert.ok(/src="app\.js(?:\?v=[^"]+)?"|src="app\.js(?:\?v=[^"]+)?"/.test(entry)&&/href="style\.css(?:\?v=[^"]+)?"/.test(entry),"Læseværkstedets JavaScript og CSS indlæses (også med cacheversion)");
assert.ok(entry.includes("../assets/mette-original-animeret.gif"),"Brug den originale Mette-GIF");
assert.ok(/href="ro\.css(?:\?v=[^"]+)?"/.test(entry),"Det rolige elevdesign skal indlæses");
assert.ok(!/Elev 03|39,5 rigtige|47\/49|21 elever/.test(entry),"Private klasseoplysninger må ikke indgå på elevsiden");
const app=read("laesevaerksted/app.js");new vm.Script(app);
for(const s of ["run.first>=2","evidence?.correct===true","readSeconds","repeatSeconds","evidenceCorrect",
  "localStorage","reading-text","questionChoices","wrong.push","data-action=\"answer\"","Dit næste læseskridt"])assert.ok(app.includes(s),"Mangler funktion: "+s);
assert.ok(!app.includes('<div class="learning-goals"><b>Det øver du'),"Elevens læsemission må ikke begynde med lang måltekst");
assert.ok(app.includes('begin();')&&app.includes('function missionIntro('),"Valgt mission skal åbne læsningen uden introduktionsside");
assert.ok(app.includes('class="reread-details"'),"Genlæsning skal tilbydes valgfrit");
for(const strategy of ["Forudsig","Spørg","Opklar","Opsummér"])assert.ok(app.includes(strategy),"De fantastiske fire mangler "+strategy);
const main=read("index.html"),mainApp=read("app.js"),style=read("laesevaerksted/style.css");
assert.ok(main.includes('href="laesevaerksted/"'),"Danskportalens navigation skal have læseværksted");
assert.ok(mainApp.includes("reading-5d-entry"),"Danskportalens forside skal vise læseværksted");
assert.ok(style.includes("@media(max-width:640px)"),"Mobilvisning skal findes");
assert.ok(style.includes("focus-visible"),"Tastaturnavigation skal have synligt fokus");
console.log(JSON.stringify({result:"OK",tracks:packs.length,missions:all.size,interactiveTasks:count,words:minmax}));
})();
