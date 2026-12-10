(function qaChapterBooks(){
"use strict";
const fs=require("node:fs"),vm=require("node:vm"),path=require("node:path"),assert=require("node:assert/strict");
const base=__dirname,src=name=>fs.readFileSync(path.join(base,name),"utf8");
const ctx=vm.createContext({window:{}});
const names=["book-katalog.js","book-navnebyen.js","book-oversvoemmelsen.js"];
for(const filename of names)vm.runInContext(src(filename),ctx,{filename});
const books=ctx.window.KAPITELBOEGER;
assert.equal(books.length,3,"Tre originale kapitelbøger");
assert.equal(new Set(books.map(b=>b.id)).size,3);
let chapters=0,questions=0,totalWords=0;
const allowed=new Set(["Forudsig","Spørg","Opklar","Opsummér"]);
for(const book of books){
 assert.equal(book.chapters.length,5,"Fem kapitler i "+book.title);
 assert.ok(book.title&&book.genre&&book.subtitle&&book.palette?.length===2);
 assert.ok(fs.existsSync(path.join(base,"art",book.cover)),"Omslag mangler: "+book.cover);
 const strategies=new Set(),titles=new Set();
 for(const ch of book.chapters){
  chapters++;const words=ch.paragraphs.join(" ").split(/\s+/).length;totalWords+=words;
  assert.ok(words>=300,`${book.title}: ${ch.title} er for kort (${words} ord)`);
  assert.ok(ch.paragraphs.length>=5,"Min. 5 sammenhængende afsnit");
  assert.ok(!titles.has(ch.title),"Kapiteloverskrifter skal være unikke");titles.add(ch.title);
  assert.ok(ch.focus&&ch.reflection?.length>55,"Fagligt fokus og åbent refleksionsspørgsmål");
  assert.ok(allowed.has(ch.strategy?.name),ch.title+" læsestrategi");
  assert.ok(ch.strategy.prompt?.length>30,"Læsestrategi med konkret opgave");
  strategies.add(ch.strategy.name);
  assert.equal(ch.questions.length,2,"To tekstforståelsesopgaver efter hvert kapitel");
  for(const q of ch.questions){
   questions++;assert.ok(q.prompt?.length>22&&q.hint?.length>25&&q.why?.length>25);
   assert.equal(q.choices.length,3,"Tre svarmuligheder");
   assert.equal(new Set(q.choices).size,3,"Ingen identiske svarmuligheder");
   assert.ok(Number.isInteger(q.correct)&&q.correct>=0&&q.correct<=2);
  }
 }
 assert.equal(strategies.size,4,book.title+": alle fire læsestrategier i løbet af bogen");
}
assert.equal(chapters,15);assert.equal(questions,30);
const app=src("app.js"),html=src("index.html"),css=src("style.css");
new vm.Script(app);
for(const filename of names)assert.ok(html.includes('src="'+filename+'?v='),"Datakilde indlæses "+filename);
assert.ok(html.includes('src="app.js?v=')&&html.includes('href="style.css?v='));
assert.ok(app.includes('data-action="questions"')&&app.includes('data-action="finish"'),"Læs først – spørg bagefter");
assert.ok(app.includes('localStorage')&&app.includes('saveChapter')&&app.includes('bookmarks')===false);
assert.ok(!app.includes("saved[book.id].reflection")&&!app.includes("saved[book.id].writing"),"Elevtekster må ikke gemmes");
const parent=fs.readFileSync(path.join(base,"..","app.js"),"utf8");
const reading=fs.readFileSync(path.join(base,"..","..","laesevaerksted","app.js"),"utf8");
assert.ok(parent.includes('href="kapitelboeger/"'),"Indgang i Månedsbiblioteket mangler");
assert.ok(reading.includes('href="../maanedsopgaver/kapitelboeger/"'),"Indgang i Læseværkstedet mangler");
assert.ok(css.includes("@media(max-width:640px)")&&css.includes("@media(prefers-reduced-motion:reduce)"),"Mobil og reduceret bevægelse");
console.log(JSON.stringify({result:"OK",books:books.length,chapters,questions,originalWords:totalWords,range:books.map(b=>({title:b.title,words:b.chapters.reduce((n,c)=>n+c.paragraphs.join(" ").split(/\s+/).length,0)}))}));
})();
