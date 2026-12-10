(function monthlyApp(){
"use strict";
// Normalise levels independent of cached files; never show an undefined step number.
const packs=(window.MAANEDSPAKKER||[]).slice().sort((a,b)=>a.year-b.year||a.month-b.month).map(book=>({...book,tiers:book.tiers.map((tier,index)=>({...tier,level:index+1}))}));
const main=document.getElementById("main"),KEY="dansk5d-maanedsbibliotek-v1";
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const wordCount=s=>String(s||"").trim().split(/\s+/u).filter(Boolean).length;
const fmt=s=>Math.round(s/60*10)/10;
const parts=new Intl.DateTimeFormat("en-GB",{timeZone:"Europe/Copenhagen",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(new Date());
const today=Object.fromEntries(["year","month","day"].map(k=>[k,Number(parts.find(p=>p.type===k).value)]));
const open=m=>m.year<today.year||(m.year===today.year&&m.month<=today.month);
const stages=["Forudsig","Læs","Spørg","Opklar","Find oplysninger","Læs mellem linjerne","Opsummér","Læs igen","Grammatik","Stavning","Rækkefølge","Begreber","Skriv","Færdig"];
const rand=a=>{const b=a.slice();for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b};
let saved={};try{saved=JSON.parse(localStorage.getItem(KEY)||"{}")||{}}catch(e){}
let m=null,t=null,s=0,run=null,toastTimer=null,openingOverlay=null;
function store(){try{localStorage.setItem(KEY,JSON.stringify(saved))}catch(e){toast("Fremskridt kunne ikke gemmes på enheden.")}}
function record(){return saved[m.id+"-"+t.level]||{}}
function save(done=false){if(!m||!t)return;const old=record();saved[m.id+"-"+t.level]={step:Math.max(Number(old.step)||0,s),done:old.done===true||done,updated:new Date().toISOString()};store()}
function toast(x){const el=document.getElementById("toast");el.textContent=x;el.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.hidden=true,3200)}
function stopSound(){try{window.speechSynthesis?.cancel()}catch(e){}}
function top(){window.scrollTo({top:0,behavior:"instant"});main.focus({preventScroll:true})}
function bookColors(book){return`--cover:${book.colors[0]};--cover-dark:${book.colors[1]}`;}
function coverArt(book){return "art/"+book.id+".svg";}
function month(id){return packs.find(x=>x.id===id)}
function dateLabel(book){return`1. ${book.name.toLowerCase()} ${book.year}`}
function dismissBookOpening(focusTask=true){
 if(!openingOverlay)return;
 openingOverlay.remove();
 openingOverlay=null;
 if(focusTask&&m&&s===0){
  const firstTask=main.querySelector("#prediction");
  firstTask?.focus({preventScroll:true});
 }
}
function openBookAnimation(book,tier){
 dismissBookOpening(false);
 // Keep the task available immediately. Animation is optional, never a gate.
 if(window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;
 const overlay=document.createElement("div");
 overlay.className="book-opening-overlay";
 overlay.setAttribute("role","group");
 overlay.setAttribute("aria-label",`Åbner ${book.name}, Trin ${tier.level}`);
 overlay.innerHTML=`<div class="book-opening-scene" aria-hidden="true">
 <div class="book-opening-book">
 <div class="book-opening-pages"></div>
 <div class="book-opening-cover"><img src="${coverArt(book)}" alt=""></div>
 </div></div>
 <span class="book-opening-label">Åbner ${esc(book.name)} · Trin ${tier.level}</span>
 <button type="button" class="book-opening-skip">Spring animationen over</button>`;
 document.body.appendChild(overlay);
 openingOverlay=overlay;
 const skip=overlay.querySelector(".book-opening-skip");
 skip.addEventListener("click",()=>dismissBookOpening(true));
 overlay.addEventListener("animationend",e=>{
  if(e.target===overlay&&openingOverlay===overlay)dismissBookOpening(true);
 });
 // An unexpected zero-duration animation must never leave the screen blocked.
 // Animationend handles the normal case; reduced-motion users skip entirely.
 skip.focus({preventScroll:true});
}
function resetRun(){dismissBookOpening(false);stopSound();m=null;t=null;s=0;run=null}
function home(){
 resetRun();const opened=packs.filter(open).length,done=packs.reduce((n,x)=>n+x.tiers.filter(y=>saved[x.id+"-"+y.level]?.done).length,0);
 main.innerHTML=`<section class="hero"><div class="hero-copy"><span class="kicker">✦ En måned · en ny bog</span><h1>Din reol med <em>fortællinger.</em></h1><p>Syv måneder med små mysterier, historier og danskmissioner. Vælg Trin 1 eller Trin 2, og gå på opdagelse i din egen læsebog.</p><button class="button primary" data-a="latest">📚 Find denne måneds bog →</button></div><div class="hero-art" aria-hidden="true"><div class="hero-books"><div class="hero-book hero-back-two"><img src="art/mar.svg" alt=""></div><div class="hero-book hero-back-one"><img src="art/jan.svg" alt=""></div><div class="hero-book hero-front"><div class="hero-book-heading">MÅNEDSBØGER · 5.D</div><img src="art/dec.svg" alt=""><div class="hero-book-foot">Læs · opdag · skriv</div></div></div></div></section>
 <div class="section-title"><div><h2>Vælg en månedsbog</h2><p>En ny bog åbner den 1. i hver måned.</p></div><span class="stamp">${opened} af 7 åbne · ${done} af 14 trin gennemført</span></div>
 <div class="shelf"><div class="shelf-sign" aria-hidden="true"><span>✦</span> Historierne venter <span>✦</span></div>${packs.map(x=>{const unlocked=open(x),n=x.tiers.filter(y=>saved[x.id+"-"+y.level]?.done).length;return`<div class="shelf-cell"><button type="button" class="book-cover ${unlocked?"":"locked"}" style="${bookColors(x)}" data-a="month" data-id="${x.id}" ${unlocked?"":"disabled"} aria-label="${x.name} ${x.year}, ${unlocked?"åben":"åbner "+dateLabel(x)}"><span class="cover-head"><span class="period">DANSK · 5.D · ${x.year}</span><strong class="month">${x.name}</strong><span class="cover-subtitle">${esc(x.subtitle)}</span></span><span class="cover-illustration"><img src="${coverArt(x)}" loading="lazy" alt="" aria-hidden="true"></span><span class="cover-bottom"><span>${unlocked?"ÅBN BOGEN →":"LÅST TIL "+dateLabel(x).toUpperCase()}</span><small>${unlocked?n+"/2 gennemført":"TRIN 1 + TRIN 2"}</small></span></button><span class="lock-label">${unlocked?"📖 Klar til at læse":"🔒 "+dateLabel(x)}</span></div>`}).join("")}
 <div class="shelf-caption"><span>14 originale månedsbøger · 2 trin pr. måned</span><span>En læseoplevelse ad gangen</span></div></div>
 <section class="chapter-feature" aria-label="Kapitelbøger til fordybelse">
  <div class="chapter-feature-copy"><span>✦ FORDYBELSE · 5.D</span><h2>Har du lyst til at læse videre?</h2>
  <p>Tre originale kapitelbøger med fem kapitler hver. Her kan du fordybe dig i personer, gåder og nye perspektiver.</p>
  <a href="kapitelboeger/" class="chapter-feature-link">Åbn Kapitelbiblioteket →</a></div>
  <div class="chapter-feature-covers" aria-hidden="true"><img src="kapitelboeger/art/kataloget.svg" alt=""><img src="kapitelboeger/art/navnebyen.svg" alt=""><img src="kapitelboeger/art/oversvoemmelsen.svg" alt=""></div>
 </section>`;
 top();
}
function latest(){const x=packs.filter(open).at(-1);if(x)monthView(x.id)}
function monthView(id){
 resetRun();const x=month(id);if(!x||!open(x))return home();
 main.innerHTML=`<button class="back" data-a="home">← Til bogreolen</button><header class="month-head" style="${bookColors(x)}"><div class="month-head-content"><span class="kicker">${x.name.toUpperCase()} ${x.year}</span><h1>${esc(x.subtitle)}</h1><p>${esc(x.focus)}</p></div><div class="month-scene" aria-hidden="true"><img src="${coverArt(x)}" alt=""></div></header>
 <div class="section-title"><div><h2>Hvilket trin vælger du?</h2><p>Begge trin har en historie og varierede danskmissioner.</p></div></div>
 <div class="level-grid">${x.tiers.map(y=>{const progress=saved[x.id+"-"+y.level]||{};return`<button class="level-card" data-a="start" data-id="${x.id}" data-level="${y.level}"><span class="level-card-top"><span class="level-illustration" aria-hidden="true"><img src="${coverArt(x)}" alt=""></span><span class="level-number">0${y.level}</span></span><span class="level-mark">TRIN ${y.level} · ${y.level===1?"Begynd her":"En ekstra udfordring"}</span><b>${esc(y.title)}</b><p>${y.level===1?"En kortere fortælling og overskuelige spor.":"En mere krævende tekst med flere sammenhænge."}</p><span class="level-next">${progress.done?"✓ Gennemført – prøv igen":progress.step?"Begynd eller øv igen":"Åbn månedshæftet"} →</span></button>`}).join("")}</div>`;
 top();
}
function start(id,level){const x=month(id),y=x?.tiers.find(t=>t.level===Number(level));if(!x||!y||!open(x))return home();dismissBookOpening(false);stopSound();m=x;t=y;s=0;run={prediction:"",question:"",summary:"",writing:"",readStart:0,repeatStart:0,seconds:null,repeatSeconds:null,usedAloud:false,choice:null,spellTries:0,order:[],pairLeft:null,pairMatched:[],answers:{}};render();openBookAnimation(x,y);}
function paper(){return`<article class="paper" aria-label="Månedens tekst">${t.story.map((x,i)=>`<p><span class="micro">${i+1}. </span>${esc(x)}</p>`).join("")}</article>`}
function head(){return`<button class="back" data-a="month" data-id="${m.id}">← ${m.name} · vælg trin</button><section class="workbook"><div class="micro">${m.scene} ${m.name} ${m.year} · Trin ${t.level} · ${stages[s]}</div><h1>${esc(t.title)}</h1><div class="progress-line" role="progressbar" aria-valuenow="${s}" aria-valuemin="0" aria-valuemax="13" aria-label="Gennemførte trin"><span style="width:${Math.round(s/13*100)}%"></span></div>`}
function extra(){return`<details class="extra"><summary>❔ Brug for hjælp?</summary><p>Mette har et kort læseråd klar, hvis du har brug for det.</p><button class="button secondary" data-a="help">Få Mettes råd</button></details>`}
function nextButton(label="Videre →"){return`<div class="book-actions"><button class="button primary" data-a="next">${label}</button></div>`}
function multiple(q,title){
 if(!run.choice||run.choice.step!==s)run.choice={step:s,options:rand(q.options.map((text,index)=>({text,index}))),tries:0,failed:[],done:false,msg:""};
 const c=run.choice;
 return`<h2 class="step-title">${title}</h2><p class="step-instruction">${esc(q.question)}</p><div class="choice-list">${c.options.map((o,i)=>`<button class="choice" data-a="choose" data-index="${i}" ${c.failed.includes(i)||c.done?"disabled":""}><span class="letter">${"ABC"[i]}</span><span>${esc(o.text)}</span></button>`).join("")}</div><div class="hint ${c.done?"good":""}" ${c.msg?"":"hidden"}>${esc(c.msg)}</div>${c.done?nextButton("Næste opgave →"):""}<details class="extra"><summary>📖 Se teksten igen</summary>${paper()}</details>`;
}
function pace(seconds){const count=wordCount(t.story.join(" "));return Number.isFinite(seconds)&&seconds>=15&&seconds<=1800?Math.round(count/(seconds/60)):null}
function finishHTML(){
 const a=pace(run.seconds),b=pace(run.repeatSeconds),missed=Object.values(run.answers).filter(x=>x.correct===false).length;
 return`<div class="result-panel"><div style="font-size:44px">🌟</div><h2>${esc(m.name)} · Trin ${t.level} er gennemført!</h2><p>Du har læst, undersøgt ord, brugt De fantastiske fire og skrevet din egen tekst.</p><p><b>Det gik godt:</b> Du gennemførte alle aktiviteter og arbejdede med forståelse.</p><p><b>Næste læseskridt:</b> ${missed?"Læs de svære afsnit igen og forklar dine svar med tekstbeviser.":"Prøv en mere krævende tekst, eller øv dig i at give endnu tydeligere begrundelser."}</p></div>
 <div class="stamp-list"><span class="stamp">🔮 Forudsig</span><span class="stamp">❔ Spørg</span><span class="stamp">🔎 Opklar</span><span class="stamp">🧩 Opsummér</span><span class="stamp">🌿 Flydende læsning</span></div>
 <details class="extra"><summary>Se min vejledende læsepuls</summary><p>Første gennemlæsning: ${a?a+" ord/min":"Ingen sammenlignelig måling"}. Anden gennemlæsning: ${b?b+" ord/min":"Ingen sammenlignelig måling"}.</p><p>Læsetiden er ikke en test. Tempoet giver ikke point, og forståelsen er vigtigst.</p></details>
 <div class="book-actions"><button class="button primary" data-a="month" data-id="${m.id}">Til mine bøger →</button><button class="button secondary" data-a="start" data-id="${m.id}" data-level="${t.level}">Læs hæftet igen</button></div>`;
}
function render(){
 if(!m)return home();
 let body="";
 if(s===0)body=`<h2 class="step-title">🔮 Forudsig</h2><p class="step-instruction">${esc(t.predict)}</p><p>Sig dit bud højt, eller skriv det her.</p><textarea id="prediction" class="field" rows="3" placeholder="Jeg tror, at …">${esc(run.prediction)}</textarea>${nextButton("Læs historien →")}`;
 if(s===1){run.readStart=run.readStart||Date.now();body=`<h2 class="step-title">📖 Læs teksten</h2><p class="step-instruction">Læs i dit eget tempo. Prøv at forstå, hvad der sker.</p>${paper()}<div class="book-actions"><button class="button primary" data-a="read">Videre til spørgsmål →</button><button class="button secondary" data-a="speak">🔊 Få teksten læst højt</button></div>`}
 if(s===2)body=`<h2 class="step-title">❔ Stil et spørgsmål</h2><p class="step-instruction">Skriv noget, du blev nysgerrig på i historien.</p><textarea id="question" class="field" rows="3" placeholder="Hvorfor …? Hvordan …?">${esc(run.question)}</textarea>${nextButton()}<details class="extra"><summary>Se teksten igen</summary>${paper()}</details>`;
 if(s===3)body=multiple(t.words,"🔎 Opklar et ord");
 if(s===4)body=multiple(t.reading[0],"📌 Find et svar");
 if(s===5)body=multiple(t.reading[1],"💭 Læs mellem linjerne");
 if(s===6)body=`<h2 class="step-title">🧩 Opsummér</h2><p class="step-instruction">Hvad var det vigtigste? Fortæl begyndelse, handling og slutning med dine egne ord.</p><textarea id="summary" class="field" rows="5" placeholder="Først … Derefter … Til sidst …">${esc(run.summary)}</textarea><p class="word-count">Prøv med mindst 12 ord.</p>${nextButton("Videre →")}<details class="extra"><summary>📖 Se teksten igen</summary>${paper()}</details>`;
 if(s===7){run.repeatStart=run.repeatStart||Date.now();body=`<h2 class="step-title">🌿 Træn flydende læsning</h2><p class="step-instruction">Læs igen. Lad sætningerne hænge sammen, og hold fast i forståelsen.</p>${paper()}<div class="book-actions"><button class="button primary" data-a="reread">Jeg har læst igen →</button><button class="button secondary" data-a="speak">🔊 Få teksten læst højt</button></div><p class="word-count">Din læsetid er kun et vejledende pejlemærke. Hurtig læsning giver ikke point.</p>`}
 if(s===8)body=multiple(t.grammar,"✏️ Sprogdetektiven");
 if(s===9)body=`<h2 class="step-title">🔤 Stav ordet</h2><p class="step-instruction">${esc(t.spell.prompt)}</p><label for="spell-input" class="micro">Dit svar</label><input id="spell-input" class="field" autocomplete="off" spellcheck="false"><div id="spell-message" class="hint" hidden></div><div id="spell-actions" class="book-actions"><button class="button primary" data-a="spell">Tjek mit ord</button></div>`;
 if(s===10){run.orderOptions=run.orderOptions||rand(t.sequence.map((txt,i)=>({txt,i})));body=`<h2 class="step-title">🧭 Hvad skete først?</h2><p class="step-instruction">Tryk på hændelserne i den rigtige rækkefølge.</p><div class="order-picked">${run.order.length?run.order.map(i=>esc(t.sequence[i])).join(" → "):"Din rækkefølge vises her."}</div><div class="sort-grid">${run.orderOptions.map(x=>`<button class="sort-option" data-a="order" data-index="${x.i}" ${run.order.includes(x.i)?"disabled":""}>${esc(x.txt)}</button>`).join("")}</div><div id="order-message" class="hint" hidden></div><div class="book-actions" id="order-actions"><button class="button primary" data-a="ordercheck">Tjek rækkefølgen</button><button class="button secondary" data-a="orderreset">Start forfra</button></div>`;}
 if(s===11){run.pairOptions=run.pairOptions||rand(t.pairs.map((x,i)=>({text:x[1],i})));body=`<h2 class="step-title">🧠 Match ord og forklaring</h2><p class="step-instruction">Vælg et begreb til venstre og den rigtige forklaring til højre.</p><div class="match-grid"><div class="sort-grid">${t.pairs.map((x,i)=>`<button class="sort-option ${run.pairLeft===i?"selected":""}" data-a="left" data-index="${i}" ${run.pairMatched.includes(i)?"disabled":""}>${esc(x[0])} ${run.pairMatched.includes(i)?"✓":""}</button>`).join("")}</div><div class="sort-grid">${run.pairOptions.map(x=>`<button class="sort-option" data-a="right" data-index="${x.i}" ${run.pairMatched.includes(x.i)?"disabled":""}>${esc(x.text)}</button>`).join("")}</div></div><div id="pair-actions">${run.pairMatched.length===3?nextButton("Næste opgave →"):""}</div>`;}
 if(s===12)body=`<h2 class="step-title">📝 Skriv din egen tekst</h2><p class="step-instruction">${esc(t.writing.prompt)}</p><textarea id="writing" class="field" rows="8" placeholder="Skriv din tekst her …">${esc(run.writing)}</textarea><p class="word-count" id="writing-count">${wordCount(run.writing)} ord · mindst ${t.writing.minWords} ord.</p><details class="extra"><summary>Se min skrivetjekliste</summary><ul>${t.writing.check.map(x=>`<li>${esc(x)}</li>`).join("")}</ul></details><div class="book-actions"><button class="button primary" data-a="finish">Afslut månedsbogen →</button><button class="button secondary" data-a="copy">Kopiér til Classroom</button></div><p class="word-count">Din tekst sendes ikke automatisk til Mette. Kopiér den, hvis I afleverer i Classroom.</p>`;
 if(s===13)body=finishHTML();
 main.innerHTML=head()+body+(s<13?extra():"")+"</section>";top();
}
function advance(){
 if(s===0)run.prediction=main.querySelector("#prediction")?.value||"";
 if(s===2){const v=main.querySelector("#question")?.value.trim()||"";if(wordCount(v)<4){toast("Skriv først et spørgsmål med mindst fire ord.");return}run.question=v}
 if(s===6){const v=main.querySelector("#summary")?.value.trim()||"";if(wordCount(v)<12){toast("Fortæl lidt mere med egne ord – mindst 12 ord.");return}run.summary=v}
 if([3,4,5,8].includes(s)&&!run.choice?.done){toast("Prøv først at løse spørgsmålet.");return}
 s++;run.choice=null;save();render();
}
function handleChoice(n){
 const c=run.choice;if(!c||c.done)return;
 const q=s===3?t.words:s===4?t.reading[0]:s===5?t.reading[1]:t.grammar,choice=c.options[n];if(!choice||c.failed.includes(n))return;
 c.tries++;if(choice.index===q.answer){c.done=true;run.answers[s]={correct:true,first:c.tries===1};c.msg="Godt undersøgt. "+q.why;}
 else if(c.tries===1){c.failed.push(n);c.msg="Prøv igen. Et spor: "+q.hint;}
 else{c.done=true;run.answers[s]={correct:false,first:false};c.msg="Læs forklaringen: "+q.why+" Prøv eventuelt opgaven igen senere.";}
 render();
}
function handleRead(repeat){
 const start=repeat?run.repeatStart:run.readStart;
 if(!start)return;
 const seconds=Math.max(1,Math.round((Date.now()-start)/1000));
 if(repeat){run.repeatSeconds=run.usedAloud?null:seconds;run.repeatStart=0;}else{run.seconds=run.usedAloud?null:seconds;run.readStart=0}
 run.usedAloud=false;stopSound();s++;save();render();
 if(repeat){const a=pace(run.seconds),b=pace(run.repeatSeconds);toast(a&&b?`Cirka ${a} og ${b} ord/min. Forståelsen er vigtigst.`:"Flot, at du læste igen. Tag den tid, du har brug for.");}
}
function speak(){
 if(!window.speechSynthesis){toast("Oplæsning er ikke tilgængelig her.");return}
 stopSound();const u=new SpeechSynthesisUtterance(t.story.join(" "));u.lang="da-DK";u.rate=.88;window.speechSynthesis.speak(u);run.usedAloud=true;toast("Oplæsning er aktiv. Det tæller ikke som en måling af din egen læsepuls.");
}
function spelling(){
 const v=main.querySelector("#spell-input")?.value.trim().toLocaleLowerCase("da-DK");if(!v){toast("Skriv ordet først.");return}
 run.spellTries++;const good=v===t.spell.answer.toLocaleLowerCase("da-DK");
 const el=main.querySelector("#spell-message");el.hidden=false;
 if(good){el.classList.add("good");el.textContent="Godt stavet! Se, hvilke bogstaver der var svære.";run.answers.spell={correct:true,first:run.spellTries===1};main.querySelector("#spell-actions").innerHTML=nextButton();}
 else if(run.spellTries===1)el.textContent="Prøv igen. Et spor: "+t.spell.hint;
 else if(run.spellTries===2)el.textContent="Se på stavestrategien og prøv én gang mere.";
 else{el.textContent="Ordet staves "+t.spell.answer+". Se, hvilke bogstaver der gør forskellen.";run.answers.spell={correct:false,first:false};main.querySelector("#spell-actions").innerHTML=nextButton();}
}
function orderAdd(n){if(!run.order.includes(n)){run.order.push(n);render();}}
function orderCheck(){
 if(run.order.length!==4){toast("Vælg alle fire hændelser.");return}
 if(run.order.every((v,i)=>v===i)){run.answers.order={correct:true};const msg=main.querySelector("#order-message");msg.hidden=false;msg.classList.add("good");msg.textContent="Du har fundet den rigtige rækkefølge.";main.querySelector("#order-actions").innerHTML=nextButton();}
 else{toast("Genlæs begyndelse, midte og slutning. Prøv igen.");run.order=[];render();}
}
function pairRight(n){if(run.pairLeft==null){toast("Vælg et begreb til venstre først.");return}
 if(run.pairLeft===n){run.pairMatched.push(n);run.pairLeft=null;if(run.pairMatched.length===3)run.answers.pairs={correct:true};render();}
 else{run.pairLeft=null;toast("De passer ikke sammen. Læs forklaringen og prøv igen.");render();}
}
function finish(){run.writing=main.querySelector("#writing")?.value.trim()||"";if(wordCount(run.writing)<t.writing.minWords){toast(`Skriv mindst ${t.writing.minWords} ord.`);return}s=13;save(true);render();}
async function copy(){const v=main.querySelector("#writing")?.value||run.writing;if(!v.trim()){toast("Skriv din tekst først.");return}try{await navigator.clipboard.writeText(v);toast("Kopieret. Indsæt teksten i dit eget Classroom-dokument.");}catch(e){toast("Markér teksten og kopiér den selv med Ctrl+C.");}}
function help(){
 const tips={0:"Se på overskriften. Hvad forventer du?",1:"Læs et afsnit ad gangen. Stop og tænk over indholdet.",2:"Hvad undrer du dig over? Brug hvordan eller hvorfor.",3:"Læs sætningen omkring det svære ord.",4:"Find stedet, hvor svaret står.",5:"Hvad antyder teksten, selv om det ikke står direkte?",6:"Genfortæl begyndelse, handling og slutning.",7:"Lad tegnsætningen og meningen styre pauserne.",8:"Se på ordenes funktion i sætningen.",9:"Sig ordet langsomt og overvej stavereglen.",10:"Tænk: Hvad skete først?",11:"Læs begreb og forklaring grundigt.",12:"Skriv et udkast, læs igen og ret."};
 document.getElementById("help-content").innerHTML=`<div class="note-box"><strong>Mettes råd</strong><p>${esc(tips[s]||"Læs i dit eget tempo.")}</p></div><details class="extra"><summary>De fantastiske fire · fire læsetricks</summary><ul class="help-tips"><li><b>Forudsig:</b> Hvad tror du, der sker?</li><li><b>Spørg:</b> Hvad undrer du dig over?</li><li><b>Opklar:</b> Hvad forstår du ikke endnu?</li><li><b>Opsummér:</b> Hvad var det vigtigste?</li></ul></details>`;
 document.getElementById("help-dialog").showModal();
}
function progress(){
 resetRun();const n=packs.reduce((sum,x)=>sum+x.tiers.filter(y=>saved[x.id+"-"+y.level]?.done).length,0);
 main.innerHTML=`<button class="back" data-a="home">← Til bogreolen</button><section class="workbook"><h1>✦ Din bogsamling</h1><p>Du har gennemført ${n} af 14 trin. Fremskridt ligger kun på denne enhed.</p><div class="level-grid">${packs.filter(open).flatMap(x=>x.tiers.map(y=>`<button class="level-card" data-a="start" data-id="${x.id}" data-level="${y.level}"><span class="level-mark">${esc(x.name)} · Trin ${y.level}</span><b>${esc(y.title)}</b><span class="level-next">${saved[x.id+"-"+y.level]?.done?"✓ Færdig":"Åbn bogen"} →</span></button>`)).join("")}</div></section>`;top();
}
main.addEventListener("input",e=>{if(e.target.id==="writing"){run.writing=e.target.value;const d=main.querySelector("#writing-count");if(d)d.textContent=`${wordCount(run.writing)} ord · mindst ${t.writing.minWords} ord.`;}});
main.addEventListener("click",e=>{
 const el=e.target.closest("[data-a]");if(!el)return;
 const {a,id,level,index}=el.dataset,n=Number(index);
 switch(a){case"home":home();break;case"month":monthView(id);break;case"latest":latest();break;case"start":start(id,level);break;
 case"next":advance();break;case"read":handleRead(false);break;case"reread":handleRead(true);break;case"speak":speak();break;
 case"choose":handleChoice(n);break;case"spell":spelling();break;case"order":orderAdd(n);break;case"orderreset":run.order=[];render();break;case"ordercheck":orderCheck();break;
 case"left":run.pairLeft=n;render();break;case"right":pairRight(n);break;case"finish":finish();break;case"copy":copy();break;case"help":help();break;}
});
document.getElementById("shelf-btn").addEventListener("click",home);
document.getElementById("progress-btn").addEventListener("click",progress);
document.getElementById("teacher-btn").addEventListener("click",()=>document.getElementById("teacher-dialog").showModal());
document.getElementById("mette-btn").addEventListener("click",help);
document.getElementById("help-close").addEventListener("click",()=>document.getElementById("help-dialog").close());
document.getElementById("teacher-close").addEventListener("click",()=>document.getElementById("teacher-dialog").close());
document.getElementById("reset-btn").addEventListener("click",()=>{if(!confirm("Nulstil kun Månedsbibliotekets fremskridt?"))return;saved={};store();document.getElementById("teacher-dialog").close();home();toast("Fremskridtene er nulstillet.");});
window.addEventListener("pagehide",()=>{dismissBookOpening(false);stopSound()});
if(packs.length!==7||packs.some(x=>x.tiers.length!==2)){main.innerHTML="<p>En månedsbog mangler. Kontakt læreren.</p>";return}home();
})();
