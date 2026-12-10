(function chapterApp(){
"use strict";
const B=(window.KAPITELBOEGER||[]);
const root=document.getElementById("main"),KEY="dansk5d-kapitelboeger-v1";
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const count=s=>String(s||"").trim().split(/\s+/).filter(Boolean).length;
const byId=id=>B.find(b=>b.id===id);
const src=b=>"art/"+b.cover;
let saved={};try{const p=JSON.parse(localStorage.getItem(KEY)||"{}");if(p&&typeof p==="object"&&!Array.isArray(p))saved=p;}catch(e){}
let book=null,index=0,run=null;
const stored=b=>Array.isArray(saved[b.id]?.done)?saved[b.id].done.filter(n=>Number.isInteger(n)&&n>=0&&n<b.chapters.length):[];
const doneCount=b=>new Set(stored(b)).size;
const firstUnread=b=>{const s=new Set(stored(b));return b.chapters.findIndex((c,i)=>!s.has(i))};
const palette=b=>`--dark:${b.palette[0]};--light:${b.palette[1]}`;
function saveChapter(){
 const next=new Set(stored(book));next.add(index);
 saved[book.id]={done:Array.from(next).sort((a,b)=>a-b),updated:new Date().toISOString()};
 try{localStorage.setItem(KEY,JSON.stringify(saved))}catch(e){ /* still complete in current session */ }
}
function top(){window.scrollTo({top:0,behavior:"instant"});root.focus({preventScroll:true})}
function audioStop(){if("speechSynthesis" in window)window.speechSynthesis.cancel()}
function home(){
 audioStop();book=null;run=null;
 const total=B.reduce((n,b)=>n+doneCount(b),0);
 root.innerHTML=`<section class="hero"><div class="hero-copy"><span class="kicker">✦ Kapitelbøger · Fordybelse</span>
 <h1>Bliv i historien <em>lidt længere.</em></h1>
 <p>Her får du tre fortællinger i flere kapitler. Mød personer, der ændrer mening, følg spor og find ud af, hvad teksten også fortæller mellem linjerne.</p>
 <span class="pill">${total} af 15 kapitler læst</span></div>
 <div class="hero-art" aria-hidden="true"><div class="large-cover cover-1"><img src="art/oversvoemmelsen.svg" alt=""></div><div class="large-cover cover-2"><img src="art/navnebyen.svg" alt=""></div><div class="large-cover cover-3"><img src="art/kataloget.svg" alt=""></div></div></section>
 <div class="section-header"><div><h2>Vælg en bog</h2><p>Du kan læse i dit eget tempo og fortsætte fra dit bogmærke.</p></div></div>
 <div class="shelf">${B.map(b=>`<div class="shelf-item">
 <button class="cover-button" style="${palette(b)}" data-action="book" data-id="${b.id}" aria-label="Åbn ${esc(b.title)}"><img src="${src(b)}" alt=""><span class="spine-glow"></span></button>
 <div class="shelf-meta"><strong>${esc(b.title)}</strong><small>${esc(b.genre)} · 5 kapitler</small><span class="pill">${doneCount(b)===5?"✓ Færdiglæst":`${doneCount(b)} af 5 kapitler læst`}</span></div></div>`).join("")}</div>`;
 top();
}
function bookView(id){
 audioStop();const b=byId(id);if(!b)return home();
 book=b;run=null;
 const completed=new Set(stored(b)),first=firstUnread(b),next=Math.max(0,first);
 root.innerHTML=`<button class="back" data-action="home">← Til bogreolen</button>
 <header class="book-top" style="${palette(b)}"><div class="book-top-copy"><span class="kicker">${esc(b.genre)} · 5 kapitler</span><h1>${esc(b.title)}</h1><p>${esc(b.subtitle)}</p>
 <span class="pill">${completed.size} af 5 kapitler gennemført</span></div><div class="book-top-cover"><img src="${src(b)}" alt=""></div></header>
 <div class="section-header"><div><h2>Kapitler</h2><p>Læs et helt kapitel, og løs opgaverne bagefter. Du kan altid genlæse.</p></div></div>
 <div class="book-progress" role="progressbar" aria-valuenow="${completed.size}" aria-valuemin="0" aria-valuemax="5" aria-label="Læste kapitler"><span style="width:${completed.size*20}%"></span></div>
 <div class="chapter-grid">${b.chapters.map((c,i)=>{
 const locked=i>next&&!completed.has(i),read=completed.has(i);
 return`<button class="chapter-tile" data-action="chapter" data-id="${b.id}" data-n="${i}" ${locked?"disabled":""}>
 <span class="chapno">KAPITEL ${i+1} AF 5</span><strong>${esc(c.title)}</strong>
 <small>${count(c.paragraphs.join(" "))} ord · ${esc(c.focus)}</small>
 <span class="chapter-status">${read?"✓ Gennemført – læs igen":locked?"🔒 Læs det forrige kapitel først":"Åbn kapitlet →"}</span></button>`;}).join("")}</div>
 <div class="reader-navigator"><strong>Mettes læseråd:</strong> Det handler ikke kun om at læse hurtigere. Giv historien plads, og gå tilbage til de steder, som ændrer din forståelse.</div>`;
 top();
}
function chapterView(id,n){
 const b=byId(id),i=Number(n);if(!b||!Number.isInteger(i)||i<0||i>=b.chapters.length)return home();
 const completed=new Set(stored(b));const first=firstUnread(b);
 if(i>Math.max(0,first)&&!completed.has(i))return bookView(id);
 book=b;index=i;run={stage:"read",questionIndex:0,optionOrder:[],wrong:new Set(),tries:0,correct:false,hint:"",reflection:"",completedEarlier:completed.has(i)};
 audioStop();render();
}
function strategyBlock(){
 const c=book.chapters[index];
 return`<details class="details"><summary>🔎 Vil du bruge De fantastiske fire?</summary>
 <p><b>${esc(c.strategy.name)}:</b> ${esc(c.strategy.prompt)}</p>
 <p>Du kan også <b>spørge</b> undervejs, <b>opklare</b> ord i sammenhængen og <b>opsummere</b> det vigtigste efter kapitlet.</p></details>`;
}
function readerHeader(){
 return`<button class="back" data-action="book" data-id="${book.id}">← Til kapitlerne i ${esc(book.title)}</button>
 <div class="reader-header"><span class="kicker">${esc(book.title)} · Kapitel ${index+1} af 5</span><h1>${esc(book.chapters[index].title)}</h1>
 <p>Læs i ro. Spørgsmålene kommer først bagefter.</p></div>`;
}
function shuffle(a){
 const b=a.slice();
 for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}
 return b;
}
function render(){
 if(!book||!run)return home();
 const c=book.chapters[index];
 if(run.stage==="read"){
  root.innerHTML=`<div class="reader">${readerHeader()}
  <article class="reading-page" lang="da" aria-label="Kapitel ${index+1}">${c.paragraphs.map(p=>`<p>${esc(p)}</p>`).join("")}</article>
  <div class="chapter-actions"><button class="button primary" data-action="questions">Jeg har læst – videre til spørgsmål →</button>
  <button class="button secondary" data-action="speak">🔊 Få kapitlet læst højt</button></div>
  ${strategyBlock()}
  </div>`;
 }
 if(run.stage==="quiz"){
  const qi=run.questionIndex,q=c.questions[qi];
  if(!run.optionOrder.length)run.optionOrder=shuffle(q.choices.map((txt,i)=>({txt,i})));
  root.innerHTML=`<div class="reader">${readerHeader()}
  <div class="question-panel"><span class="question-label">Læseforståelse · Spørgsmål ${qi+1} af 2</span>
  <h2>${esc(q.prompt)}</h2>
  <div class="choices">${run.optionOrder.map((o,i)=>`<button class="choice" data-action="choose" data-n="${i}" ${run.correct||run.wrong.has(i)?"disabled":""}>
  <span class="letter">${"ABC"[i]}</span><span>${esc(o.txt)}</span></button>`).join("")}</div>
  ${run.hint?`<div class="feedback ${run.correct?"good":""}" role="status">${esc(run.hint)}</div>`:""}
  ${run.correct?`<div class="chapter-actions"><button class="button primary" data-action="quiz-next">${qi===0?"Næste spørgsmål →":"Skriv din fortolkning →"}</button></div>`:""}
  <details class="details"><summary>📖 Se kapitlet igen</summary><article class="reading-page">${c.paragraphs.map(p=>`<p>${esc(p)}</p>`).join("")}</article></details>
  </div></div>`;
 }
 if(run.stage==="reflection"){
  root.innerHTML=`<div class="reader">${readerHeader()}
  <div class="reflection-panel"><span class="question-label">Din egen fortolkning</span>
  <h2>Hvad tænker du om kapitlet?</h2>
  <p>${esc(c.reflection)}</p>
  <label for="reflection" class="question-label">Skriv med dine egne ord og brug mindst ét sted fra teksten</label>
  <textarea class="field" id="reflection" placeholder="Jeg tænker, at … Det kan man se, da …">${esc(run.reflection)}</textarea>
  <div class="word-count" id="word-count">${count(run.reflection)} ord · skriv mindst 25 ord</div>
  <div class="chapter-actions"><button class="button primary" data-action="finish">Afslut kapitlet →</button>
  <button class="button secondary" data-action="copy">Kopiér mine tanker</button></div>
  ${strategyBlock()}
  <p class="word-count">Din tekst gemmes ikke eller sendes automatisk til Mette. Kopiér den, hvis I bruger Classroom.</p>
  </div></div>`;
 }
 if(run.stage==="done"){
  const next=index+1<book.chapters.length?index+1:null,all=doneCount(book)===book.chapters.length;
  root.innerHTML=`<div class="reader">${readerHeader()}
  <div class="end-panel"><div class="star" aria-hidden="true">${all?"🏅":"📚"}</div><h2>${all?"Du har læst hele bogen!":"Kapitlet er gennemført!"}</h2>
  <p>Du har læst et sammenhængende kapitel, undersøgt tekstens betydning og skrevet en fortolkning med egne ord.</p>
  <div class="reader-navigator"><strong>Dit næste læseskridt:</strong> ${all?"Sammenlign bogens begyndelse og slutning. Hvilken person ændrede sig mest – og hvorfor?":"Hold øje med, hvilke spor der får en ny betydning i næste kapitel."}</div>
  <details class="details"><summary>🌿 Øv flydende læsning</summary><p>Vælg et afsnit fra kapitlet, og læs det højt med naturlige pauser og betoning. Læs det igen, og læg mærke til, om meningen bliver tydeligere – ikke kun om du læser hurtigere.</p></details>
  <div class="chapter-actions">${next!==null?`<button class="button primary" data-action="chapter" data-id="${book.id}" data-n="${next}">Læs kapitel ${next+1} →</button>`:""}
  <button class="button secondary" data-action="book" data-id="${book.id}">Til bogens kapitler</button></div>
  </div></div>`;
 }
 top();
}
function choose(n){
 if(!run||run.stage!=="quiz"||run.correct)return;
 const q=book.chapters[index].questions[run.questionIndex],selected=run.optionOrder[n];if(!selected||run.wrong.has(n))return;
 run.tries++;
 if(selected.i===q.correct){
  run.correct=true;
  run.hint="Godt læst. "+q.why;
 }else{
  run.wrong.add(n);
  run.hint=run.tries===1?"Prøv igen. "+q.hint:"Se kapitlet igen. Hvilke ord eller handlinger støtter dit svar?";
 }
 render();
}
function questions(){
 if(!run)return;audioStop();
 run.stage="quiz";run.questionIndex=0;run.optionOrder=[];run.wrong=new Set();run.tries=0;run.correct=false;run.hint="";render();
}
function nextQuestion(){
 if(!run?.correct)return;
 if(run.questionIndex===0){
  run.questionIndex=1;run.optionOrder=[];run.wrong=new Set();run.correct=false;run.tries=0;run.hint="";
 }else run.stage="reflection";
 render();
}
function finish(){
 if(!run||run.stage!=="reflection")return;
 const value=root.querySelector("#reflection")?.value.trim()||"";
 if(count(value)<25){const el=root.querySelector("#word-count");if(el)el.textContent=`${count(value)} ord · prøv at uddybe til mindst 25 ord`;root.querySelector("#reflection")?.focus();return;}
 run.reflection=value;
 saveChapter();run.stage="done";render();
}
function speak(){
 if(!window.speechSynthesis){return}
 audioStop();const u=new SpeechSynthesisUtterance(book.chapters[index].paragraphs.join(" "));u.lang="da-DK";u.rate=.90;window.speechSynthesis.speak(u);
}
async function copy(){
 const value=root.querySelector("#reflection")?.value||"";
 if(!value.trim())return;
 try{await navigator.clipboard.writeText(value);const el=root.querySelector("#word-count");if(el)el.textContent="Teksten er kopieret – indsæt den i Classroom, hvis læreren ønsker det.";}
 catch(e){const el=root.querySelector("#word-count");if(el)el.textContent="Kopiér selv teksten med Ctrl+C.";}
}
function progress(){
 audioStop();book=null;run=null;
 const total=B.reduce((n,b)=>n+doneCount(b),0);
 root.innerHTML=`<button class="back" data-action="home">← Til bogreolen</button>
 <div class="section-header"><div><h2>Mine bogmærker</h2><p>Der er ${total} af 15 kapitler registreret som gennemført på denne enhed.</p></div></div>
 <div class="chapter-grid">${B.map(b=>`<button class="chapter-tile" data-action="book" data-id="${b.id}"><span class="chapno">${esc(b.genre)}</span>
 <strong>${esc(b.title)}</strong><span class="chapter-status">${doneCount(b)} af 5 kapitler gennemført →</span></button>`).join("")}</div>
 <div class="reader-navigator">Kun kapitelnumre gemmes lokalt i browseren. På en delt Chromebook kan flere elever se samme bogmærker.</div>`;
 top();
}
root.addEventListener("input",e=>{if(e.target.id==="reflection"&&run){run.reflection=e.target.value;const counter=root.querySelector("#word-count");if(counter)counter.textContent=count(e.target.value)+" ord · skriv mindst 25 ord";}});
root.addEventListener("click",e=>{
 const el=e.target.closest("[data-action]");if(!el)return;
 const {action,id,n}=el.dataset;
 switch(action){
  case"home":home();break;case"book":bookView(id);break;case"chapter":chapterView(id,Number(n));break;case"questions":questions();break;
  case"choose":choose(Number(n));break;case"quiz-next":nextQuestion();break;case"finish":finish();break;case"speak":speak();break;case"copy":copy();break;
 }
});
document.getElementById("books-nav").addEventListener("click",home);
document.getElementById("progress-nav").addEventListener("click",progress);
window.addEventListener("pagehide",audioStop);
if(B.length!==3||B.some(b=>b.chapters.length!==5)){root.innerHTML="<p>En kapitelbog mangler. Kontakt læreren.</p>";return;}
home();
})();
