(function buildReadingWorkshop(){
"use strict";
const D=window.LAESE_PACKS,main=document.getElementById("main"),KEY="dansk5d-laeserejse-v1";
if(!Array.isArray(D)||D.length!==4||!main){if(main)main.textContent="Læsemissionerne kunne ikke indlæses. Genindlæs siden.";return;}
const h=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const sh=a=>{const x=a.slice();for(let i=x.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[x[i],x[j]]=[x[j],x[i]];}return x};
const lane=id=>D.find(l=>l.id===id), wordCount=s=>String(s).trim().split(/\s+/u).filter(Boolean).length;
const fmt=seconds=>{const v=Math.round(seconds);return v>=60?Math.floor(v/60)+" min "+String(v%60).padStart(2,"0")+" sek":v+" sek"};
const roughPace=(words,seconds)=>seconds>=15&&seconds<=1800?Math.round(words/(seconds/60)):null;
function readLocal(){try{const p=JSON.parse(localStorage.getItem(KEY)||"{}");return {records:Array.isArray(p.records)?p.records:[]}}catch(e){return {records:[]}}}
let store=readLocal(),L=null,missionIndex=null,run=null,speakActive=false,toastTimer=null;
function save(){try{localStorage.setItem(KEY,JSON.stringify(store))}catch(e){toast("Fremskridt kunne ikke gemmes på denne enhed.")}}
function bestRecord(lid,index){const r=store.records.filter(x=>x.lane===lid&&x.mission===index);return r.sort((a,b)=>(b.firstCorrect??0)-(a.firstCorrect??0))[0]||null;}
function completed(lid){return new Set(store.records.filter(r=>r.lane===lid && r.pass).map(r=>r.mission)).size;}
function stats(){return `<div class="statstrip"><div><strong>${new Set(store.records.filter(r=>r.pass).map(r=>r.lane+"-"+r.mission)).size}</strong><small>Læsesteder besøgt med forståelse</small></div><div><strong>${D.reduce((s,l)=>s+l.missions.length,0)}</strong><small>Forskellige læsemissioner</small></div><div><strong>${D.reduce((s,l)=>s+completed(l.id),0)?D.reduce((s,l)=>s+completed(l.id),0):0}</strong><small>Missioner klaret</small></div><div class="grow"><button class="button soft" data-action="progress">Se min læserejse</button></div></div>`}
function stopReadingAloud(){if("speechSynthesis" in window)window.speechSynthesis.cancel();speakActive=false;}
function scrollTop(){window.scrollTo({top:0,left:0,behavior:"instant"});main.focus({preventScroll:true});}
function scrollToQuestion(){const q=main.querySelector(".question-card");if(q)q.scrollIntoView({block:"start",behavior:"instant"});}
function toast(s){const p=document.getElementById("toast");p.textContent=s;p.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>p.hidden=true,3200);}
const laneStyle=l=>`--lane:${l.color};--dark:${l.dark}`;
const missionArt=(i,l)=>"../assets/"+["game-quiz.webp","game-memory.webp","game-write.webp","game-maze.webp","game-match.webp","game-speak.webp","game-platform.webp","game-wordle.webp","topic-fag.webp","topic-inferens.webp"][i%10];
function home(){
 stopReadingAloud();L=null;missionIndex=null;run=null;
 main.innerHTML=`<section class="intro-hero"><div class="intro-copy"><span class="library-kicker">✦ LÆSEVÆRKSTEDET 5.D</span><h1>Åbn en bog.<em>Find en verden.</em></h1><p>Træd ind i et bibliotek fyldt med mysterier, fortællinger og nye opdagelser. Læs med nysgerrighed, find spor i teksten, og vælg selv, hvilken bog du åbner næste gang.</p><div class="hero-actions"><button class="button primary" data-action="lane" data-id="${D[0].id}">📖 Begynd min læserejse</button><button class="button" data-action="progress">✦ Min læserejse</button></div><div class="hero-footnotes"><span>40 unikke læsemissioner</span><span>Fire læseverdener</span><span>I dit eget tempo</span></div></div>
 <div class="intro-art" aria-hidden="true"><div class="reading-world">
 <span class="orbit orbit-one">✦</span><span class="orbit orbit-two">✧</span><span class="orbit orbit-three">✦</span><span class="orbit orbit-four">✧</span>
 <div class="books-pedestal"></div><div class="volume volume-bottom"></div><div class="volume volume-top"></div>
 <div class="open-book"><span class="book-shadow"></span><span class="book-left"></span><span class="book-right"></span><span class="book-fold"></span><span class="bookmark"></span></div>
 </div></div></section>
 ${stats()}
 <div class="section-head"><div><span class="label">Dit helt eget magiske læsebibliotek</span><h2>Hvilken bog åbner du først?</h2><p>Du må gerne prøve alle fire. Du kan vælge den tekst, der passer til din nysgerrighed, og vende tilbage til den samme historie.</p></div><span class="tag">10 opgaver i hvert spor</span></div>
 <div class="lane-grid">${D.map(l=>`<button type="button" class="lane-card" data-action="lane" data-id="${h(l.id)}" style="${laneStyle(l)}"><div class="lane-art" aria-hidden="true"><div class="lane-book"><span class="lane-book-symbol">${l.icon}</span><span class="lane-book-caption">LÆSEMISSIONER</span></div></div><div class="lane-body"><h3>${h(l.title)}</h3><p>${h(l.sub)}</p><div class="lane-foot"><span>10 missioner · 3 læseudfordringer i hver</span><span>${completed(l.id)}/10 øvet ✓</span></div></div></button>`).join("")}</div>
 <div class="subtext"><span class="emoji">💡</span><p><strong>Mette siger:</strong> Det vigtigste er ikke at læse hurtigst. Du bliver stærkere, når du opdager, hvad teksten faktisk fortæller, og kan forklare, hvor du fandt dit svar.</p></div>`;
 scrollTop();
}
function lanePage(id){
 stopReadingAloud();const l=lane(id);if(!l)return home();L=l;missionIndex=null;run=null;
 main.innerHTML=`<button class="crumb" data-action="home">← Til alle læsespor</button>
 <section class="lane-heading" style="${laneStyle(l)}"><div class="lane-heading-copy"><span class="eyebrow">✦ Din læseverden</span><h1>${h(l.title)}</h1><p>${h(l.sub)}</p></div><div class="lane-heading-visual" aria-hidden="true"><span>${l.icon}</span></div></section>
 <div class="learning-goals"><b>Det øver du</b><p>${h(l.goal)}</p><b>Mettes læseråd</b><p>${h(l.guide)}</p></div>
 <div class="section-head"><div><h2>10 steder at gå på opdagelse</h2><p>Hver læsetur har tre udfordringer. Nogle handler om at finde noget i teksten, andre om at tænke videre og begrunde et svar.</p></div><span class="tag">${completed(l.id)}/10 gennemført</span></div>
 <div class="mission-grid">${l.missions.map((m,i)=>{
 const b=bestRecord(l.id,i),done=!!b?.pass;
 return `<button class="mission-card" type="button" data-action="mission" data-id="${h(l.id)}" data-n="${i}" style="${laneStyle(l)}">
 <span class="mission-art" aria-hidden="true"><span class="mini-book"><span>${["📖","✦","🔎","📚","✎","🗝️","🌿","🧭","📜","💡"][i]}</span></span><span class="mission-number">${i+1}</span></span><span class="mission-content"><h3>${h(m.title)}</h3><p>${h(m.focus)}</p><span class="mission-meta"><span>${h(m.genre)}</span><span>3 læseudfordringer</span>${done?'<span class="completed">✓ Klaret</span>':""}</span></span></button>`}).join("")}</div>
 <div class="subtext"><span class="emoji">✨</span><p>Alle missioner er åbne. Hvis du har brug for mere ro, kan du læse den samme tekst flere gange eller bede Mette om et tip.</p></div>`;
 scrollTop();
}
function missionIntro(lid,index){
 stopReadingAloud();const l=lane(lid),m=l?.missions[index];if(!m)return lanePage(lid);
 L=l;missionIndex=index;run=null;
 const words=wordCount(m.paragraphs.join(" "));
 main.innerHTML=`<button class="crumb" data-action="lane" data-id="${h(l.id)}">← ${h(l.title)}</button>
 <section class="panel"><div class="label">Læsemission ${index+1} af 10 · ${h(m.genre)}</div><h1>${h(m.title)}</h1><p class="lead">${h(m.focus)}</p>
 <div class="learning-goals"><b>Det træner du</b><p>${h(l.goal)}</p><b>Derfor giver det mening</b><p>Du bliver bedre til at læse, når du både forstår ordene, opdager sammenhængen og kan finde et sted i teksten, der støtter dit svar.</p></div>
 <div class="stepper"><span class="step-dot current">Læs teksten</span><span class="step-dot">Find en oplysning</span><span class="step-dot">Tænk videre</span><span class="step-dot">Vis dit bevis</span></div>
 <p class="lead">Du skal læse ${words} ord fordelt på tre afsnit. Du vælger selv tempoet. Prøv eventuelt at fortælle kort, hvad hvert afsnit handler om.</p>
 <div class="reading-notice">⏱️ Læsetiden registreres først, når du åbner teksten, og stopper, når du trykker <strong>Jeg har læst teksten</strong>. Tiden giver ikke point.</div>
 <button class="button primary" data-action="begin">Åbn teksten og begynd at læse →</button></section>`;
 scrollTop();
}
function paragraphHTML(m,markable=false){return `<article class="reading-text" aria-label="Læs teksten">${m.paragraphs.map((p,i)=>`<p ${markable?`class="selectable ${run?.marked===i?"marked":""}" tabindex="0" role="button" aria-label="Afsnit ${i+1}. Klik for at markere dette afsnit." data-action="mark" data-n="${i}"`:""}><b class="note" aria-hidden="true">${i+1}. </b>${h(p)}</p>`).join("")}</article>`;}
function readingPage(){
 if(!run)return home();
 const {l,m}=run;
 main.innerHTML=`<button class="crumb" data-action="lane" data-id="${h(l.id)}">← ${h(l.title)}</button>
 <section class="panel"><div class="label">${h(m.genre)} · Læsemission ${missionIndex+1}</div><h1>${h(m.title)}</h1><div class="stepper"><span class="step-dot current">Læs teksten</span><span class="step-dot">Find en oplysning</span><span class="step-dot">Tænk videre</span><span class="step-dot">Vis dit bevis</span></div>
 <div class="reading-shell"><div>${paragraphHTML(m)}<div class="reading-actions"><button class="button primary" data-action="read-done">Jeg har læst teksten →</button><button class="button soft" data-action="read-aloud">🔊 Få teksten læst højt</button></div><p class="reading-caption">Du kan standse op og genlæse, når et ord eller et afsnit er svært.</p></div>${sideTip()}</div></section>`;
 scrollTop();
}
function sideTip(){return `<aside class="sidehelp"><img src="../assets/mette-portraet.webp" alt="Mette, din danskhjælper"><div><strong>Mettes tip</strong><p>${h(L?.guide||"Læs langsomt nok til at forstå teksten. Tænk over ordene.")}</p><button class="button soft" data-action="helper">Få flere læseråd</button></div></aside>`;}
function begin(){
 if(!L||missionIndex==null)return home();
 const m=L.missions[missionIndex];
 run={l:L,m,index:missionIndex,readStarted:Date.now(),readSeconds:null,stage:-1,answered:[],first:0,hit:0,marked:null,choices:[],attempts:0,wrong:[],answerState:null,repeatSeconds:null,repeatStart:null};
 readingPage();
}
function beginQuestions(){
 if(!run)return;
 run.readSeconds=Math.max(1,Math.round((Date.now()-run.readStarted)/1000));
 run.stage=0;run.attempts=0;run.answerState=null;
 renderQuestion();scrollTop();
}
function currentQuestion(){
 const q=run.m.questions[run.stage];if(q.kind==="evidence"){
  const choices=run.m.paragraphs.map((p,i)=>({text:`Afsnit ${i+1} · ${p.slice(0,125)}${p.length>125?"…":""}`,ok:i===q.evidence}));
  return {kind:"evidence",prompt:q.prompt,choices,explain:`Afsnit ${q.evidence+1} giver bedst belæg. ${run.m.questions[1].explain}`,hint:"Genlæs afsnittet, der tydeligst forklarer din sidste konklusion. Alle tre afsnit er en del af teksten."};
 }
 return {kind:q.kind,prompt:q.prompt,choices:q.choices.map((text,i)=>({text,ok:i===0})),hint:q.hint,explain:q.explain};
}
function questionChoices(){const q=currentQuestion();if(run.choices.length!==3)run.choices=sh(q.choices);return q;}
function renderQuestion(){
 if(!run)return;
 const l=run.l,m=run.m,q=questionChoices(),st=run.stage;
 const dots=["Find en oplysning","Tænk videre","Vis dit bevis"];
 const time=run.readSeconds && run.readSeconds>=15 ? `Du har læst teksten på cirka ${fmt(run.readSeconds)}. Læsetiden bruges kun som et personligt pejlemærke.`:"Du kan bruge al den tid på spørgsmålene, du har brug for.";
 main.innerHTML=`<button class="crumb" data-action="lane" data-id="${h(l.id)}">← ${h(l.title)}</button>
 <section class="panel"><div class="label">Mission ${missionIndex+1} · ${h(m.genre)}</div><h1>${h(m.title)}</h1><div class="stepper"><span class="step-dot done">✓ Læs</span>${dots.map((title,i)=>`<span class="step-dot ${i<st?"done":i===st?"current":""}">${i<st?"✓ ":""}${h(title)}</span>`).join("")}</div>
 <div class="reading-progressbar" aria-label="${st} af 3 spørgsmål afsluttet"><span style="width:${Math.round(st/3*100)}%"></span></div>
 <div class="reading-shell"><div><div class="reading-notice">📖 ${time}<br>Du må altid genlæse og markere et afsnit ved at trykke på det.</div>
 ${paragraphHTML(m,true)}
 <div class="question-card"><div class="label">Udfordring ${st+1} af 3 · ${h(dots[st])}</div><h2>${h(q.prompt)}</h2>
 <div class="answers">${run.choices.map((c,i)=>`<button class="answer" data-action="answer" data-n="${i}" type="button" ${run.wrong.includes(i)?"disabled":""}><span class="answer-key">${"ABC"[i]}</span><span>${h(c.text)}</span></button>`).join("")}</div>
 <div class="feedback" id="feedback" hidden></div><div id="next-actions"></div></div></div>${sideTip()}</div></section>`;
 if(run.marked!==null){
  const marks=main.querySelectorAll(".reading-text .selectable");if(marks[run.marked])marks[run.marked].classList.add("marked");
 }
}
function markParagraph(n){
 if(!run||n<0||n>2)return;
 run.marked=run.marked===n?null:n;
 main.querySelectorAll(".reading-text .selectable").forEach((el,i)=>el.classList.toggle("marked",i===run.marked));
}
function selectAnswer(n){
 if(!run||run.stage<0||run.stage>2||run.answerState||run.wrong.includes(n)||!run.choices[n])return;
 const q=currentQuestion(),selected=run.choices[n];
 run.attempts++;
 const fb=document.getElementById("feedback");if(!fb)return;
 if(selected.ok){
  if(run.attempts===1)run.first++;
  run.hit++;
  run.answered.push({kind:q.kind,first:run.attempts===1,correct:true});
  run.answerState={done:true};
  fb.className="feedback good";fb.innerHTML=`<strong>${run.attempts===1?"Godt set!":"Fint, du brugte sporet og prøvede igen!"}</strong><p>${h(q.explain)}</p>`;
  doneQuestion();
 }else if(run.attempts===1){
  run.wrong.push(n);
  fb.className="feedback try";fb.innerHTML=`<strong>Prøv én gang til.</strong><p><b>Et læsespor:</b> ${h(q.hint)}</p>`;
  const btn=main.querySelector(`.answer[data-n="${n}"]`);if(btn){btn.classList.add("wrong");btn.disabled=true;}
 }else {
  run.answered.push({kind:q.kind,first:false,correct:false});
  run.answerState={done:true};fb.className="feedback try";
  fb.innerHTML=`<strong>Godt, at du undersøgte teksten.</strong><p>Her er forklaringen: ${h(q.explain)}</p><p>Læs eventuelt afsnittet igen og prøv opgaven på ny senere.</p>`;
  doneQuestion();
 }
 fb.hidden=false;
}
function doneQuestion(){
 main.querySelectorAll(".answer").forEach(btn=>{btn.disabled=true;});
 const n=document.getElementById("next-actions");
 if(n)n.innerHTML=`<button class="button primary" data-action="next" style="margin-top:17px">${run.stage===2?"Se min læseopsamling":"Næste læseudfordring"} →</button>`;
}
function next(){
 if(!run?.answerState)return;
 if(run.stage===2)return finish();
 run.stage++;run.attempts=0;run.choices=[];run.wrong=[];run.answerState=null;
 renderQuestion();scrollToQuestion();
}
const sentenceForKind={
 fact:"Find en sætning i teksten, der svarer direkte på spørgsmålet. Brug nøgleord og læs lidt omkring svaret.",
 infer:"Stil spørgsmålet: Hvad antyder teksten, selv om det ikke står direkte? Forklar din slutning med et tekststed.",
 evidence:"Peg på det afsnit, der stærkest støtter din forklaring. Et svar er mere overbevisende, når du kan vise belæg."
};
function skillAdvice(){
 const missed=run.answered.filter(a=>!a.first).map(a=>a.kind);
 if(!missed.length)return {kind:"stærk tekstforståelse",advice:"Du fandt alle svar på første forsøg. Vælg en ny fortælling, eller prøv en tekst med andre synsvinkler."};
 const freq={fact:0,infer:0,evidence:0};missed.forEach(k=>freq[k]++);
 const kind=Object.keys(freq).sort((a,b)=>freq[b]-freq[a])[0];
 return {kind:kind==="fact"?"vigtige oplysninger":kind==="infer"?"skjulte sammenhænge":"tekstbeviser",advice:sentenceForKind[kind]};
}
function nextSuggestion(record){
 const currentIndex=D.findIndex(l=>l.id===run.l.id);
 const strong=store.records.filter(r=>r.lane===run.l.id&&r.pass).slice(-3);
 if(currentIndex<3&&strong.length>=2&&strong.slice(-2).every(r=>r.firstCorrect>=2&&r.evidenceCorrect))return {lane:D[currentIndex+1],message:"Du har læst flere tekster sikkert. Hvis du har lyst, kan du prøve en tekst med endnu flere udfordringer."};
 const incomplete=run.l.missions.findIndex((m,i)=>!bestRecord(run.l.id,i)?.pass);
 return {lane:run.l,mission:incomplete>=0?incomplete:Math.min(run.index+1,9),message:"Prøv en ny læsetur i samme verden, eller læs din tekst igen for at få endnu bedre overblik."};
}
function finish(){
 if(!run)return;stopReadingAloud();
 const evidence=run.answered.find(x=>x.kind==="evidence");
 const pass=run.first>=2 && run.hit===3 && evidence?.correct===true;
 const record={lane:run.l.id,mission:run.index,firstCorrect:run.first,eventuallyCorrect:run.hit,evidenceCorrect:evidence?.correct||false,
  pass,readSeconds:run.readSeconds,wordCount:wordCount(run.m.paragraphs.join(" ")),estimatedWordsPerMinute:roughPace(wordCount(run.m.paragraphs.join(" ")),run.readSeconds),date:new Date().toISOString(),
  missed:run.answered.filter(a=>!a.first).map(x=>x.kind)};
 store.records.push(record);store.records=store.records.slice(-250);run.savedAt=store.records.length-1;save();
 const advice=skillAdvice(),suggest=nextSuggestion(record);
 const primary=pass?"Du har vist, at du kan læse og bruge teksten.":"Du har arbejdet med teksten og fundet nogle steder, hvor det er nyttigt at øve videre.";
 const nextButton=suggest.lane.id===run.l.id?`<button class="button primary" data-action="mission" data-id="${h(suggest.lane.id)}" data-n="${suggest.mission}">Prøv næste læsemission →</button>`:`<button class="button primary" data-action="lane" data-id="${h(suggest.lane.id)}">Udforsk nye tekster →</button>`;
 main.innerHTML=`<button class="crumb" data-action="lane" data-id="${h(run.l.id)}">← Til alle missionerne</button>
 <section class="panel"><div class="label">Din læseopsamling</div><div class="result-hero"><div class="result-icon">${pass?"🌟":"📖"}</div><h2>${pass?"Flot gennemført!":"Du er godt i gang!"}</h2><p>${h(primary)} Det vigtige er, at du kan forklare, hvordan du kommer frem til et svar.</p><p><strong>Du har trænet:</strong> ${h(run.l.goal)}</p><p><strong>Din læsepuls:</strong> ${record.estimatedWordsPerMinute?`Cirka ${record.estimatedWordsPerMinute} ord pr. minut på denne tekst. Det er kun et omtrentligt tal, ikke et testresultat.`:`Du tog dig tid til at læse. Det er forståelsen, der tæller.`}</p></div>
 <div class="result-next"><div class="suggest"><b>Det lykkedes især</b><p>${run.first===3?"Du fandt alle tre svar på første forsøg.":run.first===2?"Du fandt to svar på første forsøg og arbejdede videre med det tredje.":"Du fik arbejdet med teksten og brugt de forklaringer, du fik undervejs."}</p></div>
 <div class="suggest"><b>Dit næste læseskridt: ${h(advice.kind)}</b><p>${h(advice.advice)}</p></div>
 <div class="suggest"><b>Hvad vil du prøve nu?</b><p>${h(suggest.message)}</p></div></div>
 <div class="hero-actions">${nextButton}<button class="button deep" data-action="again">🔁 Læs teksten en gang til</button><button class="button" data-action="intro" data-id="${h(run.l.id)}" data-n="${run.index}">Øv spørgsmålene igen</button></div>
 <div class="reevaluate"><h2>Fortæl med dine egne ord</h2><p>Hvad var det vigtigste i teksten? Sig én eller to sætninger højt til dig selv eller en makker. Find derefter det afsnit, der hjælper dig med at forklare hvorfor.</p></div></section>`;
 scrollTop();
}
function repeatReading(){
 if(!run)return;stopReadingAloud();
 run.repeatStart=Date.now();
 main.innerHTML=`<button class="crumb" data-action="lane" data-id="${h(run.l.id)}">← Til alle missionerne</button>
 <section class="panel"><div class="label">Gentagen læsning</div><h1>${h(run.m.title)}</h1>
 <p class="lead">Læs teksten én gang til. Prøv at lade sætningerne hænge sammen, og læg mærke til, om du forstår noget nyt.</p>
 ${paragraphHTML(run.m)}
 <div class="reading-actions"><button class="button primary" data-action="repeat-done">Jeg har læst igen →</button><button class="button soft" data-action="read-aloud">🔊 Hør teksten</button></div>
 <p class="reading-caption">Det handler ikke om at slå din tid. Det vigtigste er at bevare forståelsen.</p></section>`;
 scrollTop();
}
function repeatDone(){
 if(!run?.repeatStart)return;
 const sec=Math.max(1,Math.round((Date.now()-run.repeatStart)/1000));
 run.repeatSeconds=sec;const original=run.readSeconds;
 if(Number.isInteger(run.savedAt)&&store.records[run.savedAt]){store.records[run.savedAt].repeatSeconds=sec;save();}
 main.innerHTML=`<button class="crumb" data-action="lane" data-id="${h(run.l.id)}">← Til læsespor</button><section class="panel"><div class="result-hero"><div class="result-icon">🌿</div><h1>Du har læst teksten igen</h1>
 <p>Du brugte cirka ${fmt(original)} første gang og ${fmt(sec)} anden gang. ${roughPace(wordCount(run.m.paragraphs.join(" ")),original)&&roughPace(wordCount(run.m.paragraphs.join(" ")),sec)?`Din vejledende læsepuls var cirka ${roughPace(wordCount(run.m.paragraphs.join(" ")),original)} og ${roughPace(wordCount(run.m.paragraphs.join(" ")),sec)} ord/min.`:""} Begge målinger kan påvirkes af pauser. Det er forståelsen, der er vigtigst.</p><p>Prøv at fortælle historien uden at kigge. Hvilke tre oplysninger husker du? Hvad forstår du måske bedre nu?</p></div>
 <div class="hero-actions"><button class="button primary" data-action="intro" data-id="${h(run.l.id)}" data-n="${run.index}">Træn forståelsen igen</button><button class="button" data-action="lane" data-id="${h(run.l.id)}">Vælg en ny tekst</button></div></section>`;scrollTop();
}
function progressPage(){
 stopReadingAloud();run=null;L=null;missionIndex=null;
 const total=new Set(store.records.filter(r=>r.pass).map(x=>x.lane+"-"+x.mission)).size;
 main.innerHTML=`<button class="crumb" data-action="home">← Til læseverdenen</button>
 <section class="panel"><div class="label">Din egen læserejse</div><h1>✦ Her har du været</h1><p class="lead">Du kan altid komme igen og læse de samme tekster på nye måder. Målet er større forståelse, ikke at blive hurtigst.</p>
 <div class="statstrip"><div><strong>${total}</strong><small>Missioner klaret med sikker forståelse</small></div><div><strong>${store.records.length}</strong><small>Gennemførte læseforsøg på denne enhed</small></div></div>
 <div class="progress-grid">${D.map(l=>`<div class="progress-row"><div><strong>${l.icon} ${h(l.title)}</strong><div class="progress-dots">Du har klaret ${completed(l.id)} af 10 missioner her.</div></div><button class="button soft" data-action="lane" data-id="${h(l.id)}">Gå til teksterne</button></div>`).join("")}</div>
 <div class="reading-notice">Din fremgang ligger kun på denne enhed. På fælles Chromebooks kan den blandes med andres øveforsøg. Den er ikke en testkarakter.</div></section>`;scrollTop();
}
function helper(){
 const text=L?.guide||"Læs først for at forstå, og kig i teksten, hvis du er i tvivl. Du må altid vælge en anden tekst.";
 document.getElementById("helper-content").innerHTML=`<div class="sidehelp" style="position:static"><img src="../assets/mette-portraet.webp" alt="Mette"><div><strong>Mit bedste læseråd</strong><p>${h(text)}</p></div></div>
 <h3>Tre ting, du kan spørge dig selv om</h3><ol><li>Hvad står der faktisk?</li><li>Hvad kan jeg slutte ud fra det?</li><li>Hvilket sted i teksten viser, at min forklaring passer?</li></ol><p>Gå gerne tilbage til det samme afsnit. Det er en strategi, ikke et nederlag.</p>`;
 document.getElementById("helper-dialog").showModal();
}
function readAloud(){
 const text=run?.m.paragraphs.join(" ");if(!text)return;
 if(!("speechSynthesis" in window)){toast("Oplæsning er ikke tilgængelig i denne browser.");return;}
 stopReadingAloud();const u=new SpeechSynthesisUtterance(text);u.lang="da-DK";u.rate=.88;window.speechSynthesis.speak(u);speakActive=true;
 toast("Teksten læses nu højt. Stop ved at vælge en ny mission eller trykke på oplæsning igen.");
}
main.addEventListener("click",e=>{
 const button=e.target.closest("[data-action]");if(!button)return;
 const action=button.dataset.action,id=button.dataset.id,n=Number(button.dataset.n);
 switch(action){
 case"home":home();break;case"lane":lanePage(id);break;case"mission":missionIntro(id,n);break;case"intro":missionIntro(id,n);break;
 case"begin":begin();break;case"read-done":beginQuestions();break;case"answer":selectAnswer(n);break;case"next":next();break;
 case"mark":markParagraph(n);break;case"again":repeatReading();break;case"repeat-done":repeatDone();break;
 case"progress":progressPage();break;case"helper":helper();break;case"read-aloud":readAloud();break;
 }
});
document.getElementById("nav-home").addEventListener("click",home);
document.getElementById("nav-progress").addEventListener("click",progressPage);
document.getElementById("nav-guide").addEventListener("click",()=>document.getElementById("teacher-dialog").showModal());
document.getElementById("mette-help").addEventListener("click",helper);
document.getElementById("close-helper").addEventListener("click",()=>document.getElementById("helper-dialog").close());
document.getElementById("close-teacher").addEventListener("click",()=>document.getElementById("teacher-dialog").close());
document.getElementById("reset-progress").addEventListener("click",()=>{
 if(!confirm("Nulstil læseværkstedets lokale læseforsøg? Det ændrer ikke den almindelige danskportal."))return;
 store={records:[]};save();document.getElementById("teacher-dialog").close();home();toast("De lokale læseforsøg er nulstillet.");
});
window.addEventListener("pagehide",stopReadingAloud);
const suggested=new URLSearchParams(window.location.search).get("spor");
if(lane(suggested))lanePage(suggested);else home();
})();
