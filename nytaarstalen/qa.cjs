(function qaNyt(){
"use strict";
const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict"),path=require("node:path");
const root=path.resolve(__dirname,".."),read=p=>fs.readFileSync(path.resolve(root,p),"utf8");
const ctx=vm.createContext({window:{}});vm.runInContext(read("nytaarstalen/data.js"),ctx,{filename:"nytaarstalen/data.js"});
const d=ctx.window.NYTAAR5D;
assert.equal(d.sources.length,2);
assert.deepEqual(Array.from(d.sources.map(x=>x.year)),[2024,2025]);
assert.ok(d.sources.every(x=>x.text.includes("kongehuset.dk")&&/^https:\/\//.test(x.video)));
const names=["king","rhetoric"];let num=0;
for(const name of names){
 assert.equal(d.drills[name].length,3,name+": 3 trin");
 for(const [li,level]of d.drills[name].entries()){
  assert.equal(level.length,5,`5 opgaver på ${name} Trin ${li+1}`);
  for(const [qi,q] of level.entries()){
   assert.ok(q.q.length>=25&&q.h.length>=15&&q.w.length>=20,`Manglende elevvenlig vejledning i ${name} ${li+1}/${qi}`);
   assert.equal(q.o.length,3);
   assert.equal(new Set(q.o).size,3);
   assert.ok(Number.isInteger(q.a)&&q.a>=0&&q.a<=2);
   num++;
  }
 }
}
assert.equal(num,30);
assert.equal(d.levels.length,3);
assert.ok(d.levels.every((l,i)=>l.min>=70&&l.max>l.min&&(i===0||l.min>d.levels[i-1].min)));
assert.equal(d.scenes.length,4);
const src=read("nytaarstalen/app.js"),html=read("nytaarstalen/index.html"),css=read("nytaarstalen/style.css");
new vm.Script(src);
for(const str of ["MediaRecorder","getUserMedia","navigator.clipboard","localStorage","window.speechSynthesis","writeMarkup","planMarkup","renderStage","renderQuiz","Mettes","data-action=\"choice\""]){
 assert.ok(src.includes(str),"Mangler funktion "+str)
}
assert.ok(!/eval\(|innerHTML\s*\+=\s*.*draft\./.test(src),"Elevinput må håndteres sikkert");
assert.ok(src.includes('esc(draft[f.id])'),"Elevens skrevne tekst skal escape HTML");
assert.ok(src.includes("wordCount(speech())")&&src.includes("complete(\"present\")"));
assert.ok(!src.includes("localStorage.setItem(KEY,JSON.stringify(draft)"),"Manuskript må ikke gemmes i localStorage");
assert.ok(html.includes('src="data.js?v=')&&html.includes('src="app.js?v=')&&html.includes('href="style.css?v='));
assert.ok(fs.existsSync(path.resolve(root,"nytaarstalen/stage.svg")));
assert.ok(css.includes("@media(max-width:480px)")&&css.includes("@media(prefers-reduced-motion:reduce)"));
assert.ok(read("index.html").includes('href="nytaarstalen/"'));
assert.ok(read("app.js").includes("newyear-home-feature")&&read("app.js").includes("newyear-topic"),"Skal vises som emne på danskforsiden");
console.log(`Nytårstalen bestået: ${num} faglige spørgsmål, 5 stationer, 3 trin, 4 scener, to verificerede Kongelige Nytårstaler.`);
})();
