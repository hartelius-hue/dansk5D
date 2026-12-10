(function newYearApp(){
"use strict";
const D=window.NYTAAR5D,main=document.getElementById("main"),KEY="dansk5d-nytaarstalen-progress-v1";
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const wordCount=s=>String(s||"").trim().split(/\s+/).filter(Boolean).length;
const shuffle=a=>{const b=a.slice();for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b};
const types=[
{id:"king",name:"Undersøg Kongens tale",desc:"Se og læs to autentiske nytårstaler. Find budskab, modtager og vigtige pointer.",symbol:"👑",light:"#6385a5",dark:"#223c61",goal:"Læs og lyt med blik for indhold og modtager."},
{id:"rhetoric",name:"Retorik-laboratoriet",desc:"Kend gentagelser, metaforer, etos, logos og patos – og brug dem selv.",symbol:"🧠",light:"#a385be",dark:"#513b74",goal:"Forstå, hvordan ord kan påvirke lyttere."},
{id:"plan",name:"Planlæg din nytårstale",desc:"Vælg publikum, budskab, tilbageblik og håb. Byg en tydelig rød tråd.",symbol:"🗂️",light:"#82aaa0",dark:"#295b58",goal:"Skab en overskuelig plan med tydelig modtager."},
{id:"write",name:"Skriv din nytårstale",desc:"Skriv indledning, tilbageblik, budskab og afslutning – og læs den igennem.",symbol:"✍️",light:"#d9a475",dark:"#8a594e",goal:"Skriv en tale, der kan høres og forstås."},
{id:"present",name:"Øv og gå på scenen",desc:"Afprøv betoninger og pauser, vælg baggrund, og fremfør talen for 5.D.",symbol:"🎤",light:"#749cb4",dark:"#2d526e",goal:"Tal tydeligt, skab kontakt og giv brugbar feedback."}
];
const advice={
king:"Lyt efter, hvem Kongen taler til, hvilke begivenheder han vælger, og hvad han ønsker, at lytterne skal huske. Se et lille afsnit og genlæs, hvis det er nødvendigt.",
rhetoric:"Prøv at forklare, hvad en sætning får lytteren til at tænke eller føle. Gentagelse skaber rytme; etos handler om troværdighed, logos om begrundelser og patos om følelser.",
plan:"Begynd med én idé. Hvem taler du til? Hvad skal de huske? Du behøver ikke fortælle private ting. Vælg for eksempel fællesskab, mod, læring eller håb.",
write:"Skriv først indholdet. Læs derefter sætningerne højt. En tale må gerne have korte sætninger og gentagelser. Ret en sætning ad gangen.",
present:"Tal lidt langsommere end i en hverdagssamtale. Hold en pause efter hovedbudskabet, og se op, når du henvender dig til publikum."
};
let progress={};try{const p=JSON.parse(localStorage.getItem(KEY)||"{}");if(p&&typeof p==="object"&&!Array.isArray(p))progress=p}catch(e){}
let stage="home",level=1,quiz=null,scene="sal",toastId=0;
const draft={audience:"klasse",topic:"fællesskab",lookbackIdea:"",important:"",hope:"",image:"",opening:"",lookback:"",message:"",future:""};
const recordings={a:null,b:null};
let recorder=null,mediaStream=null,activeSlot=null,recordStarted=0;
function complete(st,lv=level){const done=Array.isArray(progress[st])?progress[st]:[];if(!done.includes(lv)){progress[st]=[...done,lv].sort();try{localStorage.setItem(KEY,JSON.stringify(progress))}catch(e){toast("Fremskridt kunne ikke gemmes på denne Chromebook.")}}}
function isComplete(st,lv=level){return Array.isArray(progress[st])&&progress[st].includes(lv)}
function stars(){return types.reduce((n,t)=>n+(Array.isArray(progress[t.id])?progress[t.id].length:0),0)}
function toast(x){const el=document.getElementById("toast");el.textContent=x;el.hidden=false;clearTimeout(toastId);toastId=setTimeout(()=>el.hidden=true,3200)}
function top(){window.scrollTo({top:0,left:0,behavior:"instant"});main.focus({preventScroll:true})}
function speech(){return[draft.opening,draft.lookback,draft.message,draft.future].filter(s=>s.trim()).join("\n\n")}
function stopPlayback(){if("speechSynthesis" in window)window.speechSynthesis.cancel()}
function releaseMic(){if(mediaStream){mediaStream.getTracks().forEach(t=>t.stop());mediaStream=null}}
function cleanRecording(){if(recorder&&recorder.state==="recording")try{recorder.stop()}catch(e){}recorder=null;releaseMic()}
function releaseAudio(){cleanRecording();for(const k of ["a","b"])if(recordings[k]){URL.revokeObjectURL(recordings[k]);recordings[k]=null}}
function base(){return`<button class="back" data-action="home">← Til alle fem værksteder</button>`}
function head(st){const t=types.find(x=>x.id===st);return`${base()}<header class="work-hero"><span class="kicker">NYTÅRSTALEN · 5.D</span><h1>${esc(t.name)}</h1><p>${esc(t.goal)}</p></header>`}
function levelButtons(){return`<div class="level-bar">${D.levels.map(l=>`<button class="level-btn" data-action="level" data-level="${l.id}" aria-pressed="${level===l.id}">${esc(l.title)}</button>`).join("")}<span>${esc(D.levels[level-1].desc)}</span></div>`}
function mark(){return`<span class="progress-pill">✦ ${stars()} af 15 stjerner</span>`}
function home(){
 stopPlayback();stage="home";quiz=null;
 main.innerHTML=`<section class="hero"><div class="hero-copy"><span class="kicker">✦ 5.D · MUNDLIG OG SKRIFTLIG DANSK</span><h1>Din stemme. <em>Dit nytår.</em></h1>
 <p>Hvordan var året, der gik? Hvilket budskab vil du sende med ind i det nye år? Undersøg Kongens tale, og skab din egen.</p>
 <a href="#stationer" class="hero-action">Vælg et værksted →</a></div>
 <div class="hero-art"><img src="stage.svg" alt="Illustration af en talerstol, manuskript og glitrende nytårslys"></div></section>
 <div class="intro-band"><div><strong>Personlig – men ikke privat</strong><span> Du bestemmer selv, hvad du vil fortælle. Brug idéer, fællesskab og håb – ikke private oplysninger om dig selv eller andre.</span></div>${mark()}</div>
 <section id="stationer"><div class="section-head"><div><span class="kicker">5 veje til din nytårstale</span><h2>Vælg, hvad du vil arbejde med</h2><p>Du kan tage aktiviteterne i rækkefølge eller vælge den, du har brug for. Alle har tre trin.</p></div></div>
 <div class="stations">${types.map((t,i)=>`<button type="button" class="station" data-action="open" data-stage="${t.id}"><span class="station-picture" style="--light:${t.light};--dark:${t.dark}"><span class="station-number">0${i+1}</span><span class="station-object" aria-hidden="true">${t.symbol}</span></span><span class="station-copy"><h3>${t.name}</h3><p>${t.desc}</p><span class="station-footer"><span>Åbn værkstedet →</span><small>${(progress[t.id]||[]).length}/3 trin øvet</small></span></span></button>`).join("")}</div></section>
 <section class="panel"><h2>Lyt, læs og lad dig inspirere</h2><p>Kongen holdt nytårstale 31. december 2024 og 31. december 2025. Nytårstalen for 2026 er endnu ikke holdt pr. 10. december 2026.</p><div class="cards-2">${D.sources.map(x=>sourceCard(x)).join("")}</div></section>`;
 top();
}
function sourceCard(x){return`<article class="source"><strong>${esc(x.name)}</strong><p>${esc(x.context)}</p><div class="links"><a href="${x.text}" target="_blank" rel="noopener noreferrer">Læs originalteksten</a><a href="${x.video}" target="_blank" rel="noopener noreferrer">Se video</a></div></article>`}
function quizStart(){
 const bank=D.drills[stage]?.[level-1];
 if(!bank)return;
 quiz={idx:0,options:[],tried:[],success:false,feedback:"",answerCount:0,firstTry:0,started:true};
 renderQuiz();
}
function quizCard(q){
 if(!quiz.options.length)quiz.options=shuffle(q.o.map((t,i)=>({text:t,i})));
 return`<div class="panel"><div class="kicker">Opgave ${quiz.idx+1} af ${D.drills[stage][level-1].length}</div>
 <div class="quiz-progress" role="progressbar" aria-valuenow="${quiz.idx}" aria-valuemin="0" aria-valuemax="${D.drills[stage][level-1].length}"><span style="width:${Math.round(quiz.idx/D.drills[stage][level-1].length*100)}%"></span></div>
 <p class="question">${esc(q.q)}</p>
 <div class="options">${quiz.options.map((o,i)=>`<button class="choice" data-action="choice" data-option="${i}" ${quiz.success||quiz.tried.includes(i)?"disabled":""}><span class="letter">${"ABC"[i]}</span><span>${esc(o.text)}</span></button>`).join("")}</div>
 ${quiz.feedback?`<div class="feedback ${quiz.success?"good":""}" role="status">${esc(quiz.feedback)}</div>`:""}
 ${quiz.success?`<div class="actions"><button class="button primary" data-action="quiz-next">${quiz.idx===D.drills[stage][level-1].length-1?"Se min opsamling →":"Næste spørgsmål →"}</button></div>`:""}
 </div>`}
function renderQuiz(){
 const bank=D.drills[stage][level-1];
 if(!quiz||!quiz.started){
  quiz={idx:0,options:[],tried:[],success:false,feedback:"",answerCount:0,firstTry:0,started:false};
 }
 const extra=stage==="king"?`<section class="panel"><h2>1. Undersøg en rigtig nytårstale</h2><p>Vælg én tale. Se hele talen eller et uddrag, og læs med i den officielle tekst. Undervejs lægger du mærke til, hvad Kongen taler om, og hvem han henvender sig til.</p><div class="cards-2">${D.sources.map(sourceCard).join("")}</div>
 <div class="note">Spørgsmålene bygger på indhold og temaer i de officielle taler. Her på siden gengives kun korte omtaler, ikke Kongens fulde taler.</div>
 <details class="details"><summary>Før du ser talen: tre ting at lægge mærke til</summary><p>Hvad vælger Kongen at fremhæve fra året? Hvilket budskab samler talen? Hvordan bruger han stemme, pauser og blikkontakt?</p></details></section>`:
 `<section class="panel"><h2>2. Lær at bruge ordene</h2><p>Her øver du retorik med <b>nyskrevne undervisningseksempler</b> – ikke citater fra Kongens tale.</p>
 <div class="progress-strip"><span class="checkpoint">Etos = troværdighed</span><span class="checkpoint">Logos = begrundelse</span><span class="checkpoint">Patos = følelser</span></div>
 <details class="details"><summary>Flere sproglige virkemidler</summary><p>Gentagelse: de samme ord bruges flere gange. Metafor: noget beskrives gennem et billede. Kontrast: modsætninger stilles op. Retorisk spørgsmål: publikum skal tænke, ikke svare højt.</p></details></section>`;
 const quizContent=quiz.started?(quiz.idx>=bank.length?`<div class="panel completion"><div class="star">🏅</div><strong>Du har undersøgt ${bank.length} spørgsmål!</strong><p>Du fik ${quiz.firstTry} rigtige i første forsøg. Det vigtigste er, at du læste, tænkte og brugte forklaringerne.</p><div class="actions" style="justify-content:center"><button class="button primary" data-action="quiz-retry">Prøv trinnet igen</button><button class="button secondary" data-action="home">Til alle værksteder</button></div></div>`:quizCard(bank[quiz.idx])):`<div class="panel"><h2>Klar til at undersøge?</h2><p>Tag ${bank.length} spørgsmål på ${D.levels[level-1].title}. Første fejlsvar giver et hint, ikke facit. Prøv at begrunde dine svar.</p><button class="button primary" data-action="quiz-start">Begynd opgaverne →</button></div>`;
 main.innerHTML=head(stage)+levelButtons()+extra+quizContent;
 top();
}
function choose(n){
 if(!quiz||!quiz.started||quiz.success)return;
 const q=D.drills[stage][level-1][quiz.idx],option=quiz.options[n];
 if(!option||quiz.tried.includes(n))return;
 if(option.i===q.a){
  quiz.success=true;quiz.answerCount++;if(quiz.tried.length===0)quiz.firstTry++;
  quiz.feedback="Godt undersøgt. "+q.w;
 }else{
  quiz.tried.push(n);
  quiz.feedback=quiz.tried.length===1?"Prøv igen. Et spor: "+q.h:"Se på formuleringerne. Prøv at forklare, hvorfor de to resterende muligheder er forskellige.";
 }
 renderQuiz();
}
function quizNext(){
 if(!quiz||!quiz.success)return;
 quiz.idx++;quiz.options=[];quiz.success=false;quiz.feedback="";quiz.tried=[];
 if(quiz.idx===D.drills[stage][level-1].length)complete(stage);
 renderQuiz();
}
function planMarkup(){
 const lv=D.levels[level-1];const sampleIdeas=["Et fællesskab, hvor ingen står alene","Mod til at prøve noget nyt","En bedre måde at lytte til hinanden","Flere grønne valg i hverdagen"];
 const planFields=[
 {id:"lookbackIdea",title:"Hvilket øjeblik fra året vil du fremhæve?",hint:"Det kan være noget fra skolen, en fælles aktivitet eller noget, du har lagt mærke til.",placeholder:"I år oplevede vi …"},
 {id:"important",title:"Hvad lærte du eller tænkte du over?",hint:"Forklar, hvorfor netop dette øjeblik eller denne sag er vigtig.",placeholder:"Det viste os, at …"},
 {id:"hope",title:"Hvad ønsker du for det nye år?",hint:"Et håb eller noget, du gerne vil ændre sammen med andre.",placeholder:"I det nye år håber jeg, at …"},
 {id:"image",title:"Din stærke slutidé",hint:"Hvordan skal lytterne huske dit budskab?",placeholder:"Jeg vil slutte med …"}
 ];
 main.innerHTML=head(stage)+levelButtons()+`<section class="panel"><h2>3. Din tale begynder med en god idé</h2><p>En tale skal passe til dem, der hører den. Du må gerne være personlig, men du behøver ikke dele noget privat.</p>
 <div class="grid-fields">
 <div class="field-group"><label for="audience">Hvem er dine lyttere?</label><select class="field" id="audience" data-field="audience">
 ${[["klasse","Eleverne i 5.D"],["skole","Alle elever på skolen"],["generation","Børn og unge i Danmark"]].map(x=>`<option value="${x[0]}" ${draft.audience===x[0]?"selected":""}>${x[1]}</option>`).join("")}</select></div>
 <div class="field-group"><label for="topic">Mit hovedbudskab</label><select class="field" id="topic" data-field="topic">${[["fællesskab","Fællesskab og venskab"],["mod","Mod til at prøve noget nyt"],["ansvar","Ansvar for hinanden og naturen"],["læring","Det, vi har lært"],["respekt","At lytte og vise respekt"]].map(x=>`<option value="${x[0]}" ${draft.topic===x[0]?"selected":""}>${x[1]}</option>`).join("")}</select></div>
 ${planFields.map(f=>`<div class="field-group span-2"><label for="${f.id}">${f.title}</label><small>${f.hint}</small><textarea class="field" id="${f.id}" data-field="${f.id}" placeholder="${esc(f.placeholder)}">${esc(draft[f.id])}</textarea></div>`).join("")}
 </div><div class="prompt"><strong>${lv.title}:</strong> ${esc(lv.advice)}</div>
 <div class="chip-row">${sampleIdeas.map((x,i)=>`<button type="button" data-action="plan-idea" data-idea="${i}">${esc(x)}</button>`).join("")}</div>
 <p class="tiny">Idéknapperne indsætter kun et forslag, du selv må ændre. ${level>=3?"Udfordring: Overvej et modargument eller et perspektiv, der gør talen mere nuanceret.":""}</p>
 <div class="actions"><button class="button primary" data-action="plan-done">Brug min plan til at skrive →</button><button class="button secondary" data-action="copy-plan">Kopiér taleplanen</button></div></section>
 <div class="note warning">Skriv om holdninger, interesser og fælles oplevelser. Undlad private familieforhold, sygdom, diagnoser og oplysninger om andre.</div>`;
 top();
}
function planText(){
 const audience={klasse:"5.D",skole:"hele skolen",generation:"børn og unge i Danmark"}[draft.audience]||"5.D";
 return`Min nytårstale
Modtagere: ${audience}
Tema: ${draft.topic}
Årets øjeblik: ${draft.lookbackIdea}
Min refleksion: ${draft.important}
Mit håb: ${draft.hope}
Min afsluttende idé: ${draft.image}`;
}
function markPlan(){
 const needs=["lookbackIdea","important","hope","image"];
 if(needs.some(f=>wordCount(draft[f])<4)){toast("Udfyld først de fire idéfelter med mindst fire ord i hver.");return}
 complete("plan");
 toast("Din taleplan er klar. Den følger dig til skriveværkstedet i denne fane.");
 stage="write";writeMarkup();
}
const scriptParts=[
 {id:"opening",name:"Indledning – fang lytterne",example:"Kære 5.D. Når vi ser tilbage på året, husker vi måske ikke alle dage, men vi husker de øjeblikke, hvor vi stod sammen."},
 {id:"lookback",name:"Tilbageblik – året, der gik",example:"I år oplevede vi ..., og det fik mig til at tænke over ..."},
 {id:"message",name:"Budskab – hvorfor betyder det noget?",example:"Jeg tror, at vi kan gøre en forskel, hvis vi ... Det betyder noget, fordi ..."},
 {id:"future",name:"Afslutning – blik mod det nye år",example:"I det nye år håber jeg, at vi ... Lad os begynde med ... Rigtig godt nytår!"}
];
function writeMarkup(){
 const lv=D.levels[level-1];
 main.innerHTML=head(stage)+levelButtons()+`<section class="panel"><h2>4. Skriv en tale, der skal høres</h2><p>Skriv i fire dele. Brug gerne din taleplan. Du må skrive om fællesskab og håb uden at fortælle noget privat.</p>
 <div class="draft-layout"><div><div class="grid-fields">${scriptParts.map(f=>`<div class="field-group span-2"><label for="part-${f.id}">${esc(f.name)}</label>
 ${level===1?`<div class="prompt">Et muligt begyndelsespunkt: ${esc(f.example)}</div>`:""}
 <textarea class="field ${f.id==="message"?"big":""}" id="part-${f.id}" data-field="${f.id}" placeholder="Skriv med dine egne ord …">${esc(draft[f.id])}</textarea></div>`).join("")}</div></div>
 <aside><div class="script-sheet"><h3>Dit manuskript</h3><div id="speech-preview">${scriptParts.map(f=>`<p class="${draft[f.id].trim()?"":"empty"}">${esc(draft[f.id]||"…")}</p>`).join('<div class="separator"></div>')}</div>
 <div class="tiny" id="word-count">${wordCount(speech())} ord · sigt efter ca. ${lv.min}–${lv.max} ord</div></div>
 ${Object.values(draft).some(Boolean)?`<details class="details"><summary>Se min taleplan</summary><p>${esc(planText()).replace(/\n/g," · ")}</p></details>`:""}
 <div class="note"><strong>Mettes råd:</strong> ${esc(lv.advice)}</div></aside></div>
 <details class="details"><summary>Sådan bruger du etos, logos og patos</summary><p><b>Etos:</b> Vis, at du mener det og har erfaring. <b>Logos:</b> Begrund din mening. <b>Patos:</b> Brug en oplevelse eller formulering, der skaber følelser. Vælg det, som passer til dit budskab.</p></details>
 <div class="panel" style="margin-bottom:0"><h3>Min skrivetjekliste</h3><div class="checklist">${lv.focus.map((t,i)=>`<label><input type="checkbox" class="writing-check" id="check-${i}"><span>${esc(t)}</span></label>`).join("")}</div>
 <p class="tiny">Din tekst tælles automatisk, men bliver ikke vurderet som god eller dårlig af computeren. Læs den højt for at høre, om den virker.</p>
 <div class="actions"><button class="button primary" data-action="write-done">Jeg har revideret min tale →</button><button class="button secondary" data-action="copy-script">Kopiér hele talen</button></div></div>
 </section>`;
 top();
}
function preview(){
 const box=main.querySelector("#speech-preview");
 if(box)box.innerHTML=scriptParts.map(f=>`<p class="${draft[f.id].trim()?"":"empty"}">${esc(draft[f.id]||"…")}</p>`).join('<div class="separator"></div>');
 const el=main.querySelector("#word-count");
 if(el)el.textContent=`${wordCount(speech())} ord · sigt efter ca. ${D.levels[level-1].min}–${D.levels[level-1].max} ord`;
}
function markWriting(){
 const lv=D.levels[level-1],num=wordCount(speech()),parts=scriptParts.filter(f=>wordCount(draft[f.id])<8);
 if(parts.length){toast("Skriv først mindst otte ord i hver af talens fire dele.");return}
 if(num<lv.min){toast(`Skriv lidt mere. På ${lv.title} kan du sigte efter mindst ${lv.min} ord.`);return}
 const checked=main.querySelectorAll(".writing-check:checked").length;
 if(checked<2){toast("Brug skrivetjeklisten. Markér mindst to ting, du har undersøgt.");return}
 complete("write");
 toast("Godt. Din tale er klar til at blive øvet og forbedret.");
 stage="present";renderStage();
}
function renderStage(){
 const lv=D.levels[level-1],theSpeech=speech();
 main.innerHTML=head(stage)+levelButtons()+`<section class="panel"><h2>5. Den store premiere</h2><p>En tale er skrevet for at blive hørt. Læs den højt, eksperimentér med pauser og mærk, hvordan din stemme påvirker budskabet.</p>
 <div class="grid-fields">
 <div><h3>Vælg din scene</h3><div class="scene-choices">${D.scenes.map(x=>`<button data-action="scene" data-scene="${x.id}" aria-pressed="${scene===x.id}">${x.symbol} ${esc(x.title)}</button>`).join("")}</div>
 <div class="stage-preview" data-scene="${scene}" aria-label="Forhåndsvisning af din valgte scenes baggrund"><div class="podium" aria-hidden="true">✦</div><span class="stage-label">${esc(D.scenes.find(x=>x.id===scene).title)}</span></div>
 <p class="note">${esc(D.scenes.find(x=>x.id===scene).hint)}</p></div>
 <div><h3>Øv den samme passage på to måder</h3><p>Læs først roligt med pauser. Læs dernæst samme passage med stærkere betoning. Lyt til forskellen.</p>
 <div class="record-slot"><strong>Øvelse A · rolige pauser</strong><span class="record-status" id="status-a">${recordings.a?"Optagelsen ligger kun i denne fane.":"Klar til at øve."}</span>
 <div class="actions"><button class="button secondary" data-action="record" data-slot="a">${recorder&&activeSlot==="a"?"Stop optagelsen":"🎙️ Optag A"}</button></div>${recordings.a?`<audio controls src="${recordings.a}" aria-label="Afspil din første øvelse"></audio>`:""}</div>
 <div class="record-slot" style="margin-top:11px"><strong>Øvelse B · tydeligt budskab</strong><span class="record-status" id="status-b">${recordings.b?"Optagelsen ligger kun i denne fane.":"Klar til at øve."}</span>
 <div class="actions"><button class="button secondary" data-action="record" data-slot="b">${recorder&&activeSlot==="b"?"Stop optagelsen":"🎙️ Optag B"}</button></div>${recordings.b?`<audio controls src="${recordings.b}" aria-label="Afspil din anden øvelse"></audio>`:""}</div>
 <p class="tiny">Mikrofonen er valgfri. Du kan også øve med en makker uden at optage. Ingen lyd sendes til en server.</p></div></div>
 </section>
 <section class="panel"><h2>Dit talekort</h2><div class="script-sheet">${theSpeech?theSpeech.split(/\n\n/).map(x=>`<p>${esc(x)}</p>`).join(""):'<p class="empty">Du har endnu ikke skrevet manuskriptet. Gå til Skriveværkstedet for at skrive det.</p>'}</div>
 <div class="actions"><button class="button secondary" data-action="copy-script" ${theSpeech?"":"disabled"}>Kopiér til Classroom</button><button class="button secondary" data-action="write-back">Redigér manuskriptet</button></div>
 <div class="note warning">Du bestemmer selv, om din tale skal fremføres live eller optages. Del ikke følsomme oplysninger, og få lærerens aftale før eventuel videooptagelse og deling.</div>
 </section>
 <section class="panel screen-record-guide" id="screen-record-guide" aria-label="Skærmoptag din nytårstale og aflever i Classroom">
  <span class="kicker">🎬 Præsentation og aflevering</span>
  <h2>Optag din nytårstale på Chromebook</h2>
  <p>Du kan fremføre talen direkte for klassen, lave en lydøvelse her i portalen eller <b>skærmoptage din tale og aflevere videoen i Classroom</b>, hvis Mette har oprettet en opgave.</p>
  <button type="button" class="button primary" data-action="screen-present" ${theSpeech?"":"disabled"}>🎬 Vis min tale på skærmen →</button>
  ${theSpeech?"":"<p class=\"tiny\">Skriv først din tale i Skriveværkstedet for at åbne præsentationsvisningen.</p>"}
  <details class="details" open><summary>Sådan optager og afleverer du på Chromebook</summary>
   <ol class="screen-steps">
    <li><b>Gør din tale klar.</b> Vælg en scene, og tryk på <b>Vis min tale på skærmen</b>. Brug piletasterne til at skifte mellem de fire dele.</li>
    <li><b>Start skærmoptagelse.</b> Tryk <kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>Vis vinduer</kbd> (tasten med to rektangler). Vælg videooptagelse, og vælg, hvad der skal filmes.</li>
    <li><b>Slå mikrofonen til.</b> Under Indstillinger vælger du mikrofon. Du kan også vælge <b>frontkamera</b>, hvis det er tilgængeligt. Optag din tale, og stop optagelsen ved uret.</li>
    <li><b>Tjek videoen.</b> Den ligger normalt i mappen <b>Downloads</b>. Afspil den og undersøg, om man tydeligt kan høre dit budskab.</li>
    <li><b>Aflever i Classroom.</b> Åbn opgaven fra Mette. Vælg <b>Dit arbejde → Tilføj eller opret → Fil</b>, upload videoen fra Downloads, og tryk <b>Aflever</b>.</li>
   </ol>
   <p class="tiny">Brug ikke en GIF-optagelse: GIF gemmer ikke lyd. Hvis din skole-Chromebook ikke tillader skærmoptagelse, kan du holde talen live eller aftale en anden løsning med Mette.</p>
   <a href="https://classroom.google.com/" class="button secondary" target="_blank" rel="noopener noreferrer">Åbn Google Classroom</a>
  </details>
  <div class="note warning"><b>Personlig – men ikke privat:</b> Optag dig selv, ikke andre elever, medmindre det er aftalt. Videoen sendes ikke fra portalen. Del den kun gennem den aflevering, Mette har oprettet i Classroom.</div>
 </section>
 <section class="panel"><h2>Publikum er klar – er du?</h2><div class="checklist">
 ${["Jeg har valgt, hvem jeg taler til.","Jeg har øvet min indledning og holdt en naturlig pause.","Jeg har prøvet at fremhæve talens vigtigste budskab.","Jeg har tænkt over min afslutning og min øjenkontakt."].map((x,i)=>`<label><input type="checkbox" class="stage-check" id="stage-check-${i}"><span>${esc(x)}</span></label>`).join("")}</div>
 ${level===3?'<p class="note">Ekstra udfordring: Fremfør et afsnit uden at læse ordret op, og få feedback på din troværdighed og dine argumenter.</p>':""}
 <div class="actions"><button class="button primary" data-action="present-done">Klar til at præsentere for klassen →</button></div>
 <details class="details"><summary>Sådan giver du en makker god feedback</summary><p>Sig noget konkret: »Jeg forstod dit budskab, fordi ...« og »Det blev særligt tydeligt, da du ...«. Foreslå én ting at øve videre, for eksempel en pause, øjenkontakt eller et eksempel.</p></details></section>`;
 top();
}
function showScreenPresentation(){
 const sections=scriptParts.map((x,i)=>({label:"DEL "+(i+1)+" AF 4",heading:x.name.split(" – ")[0],text:draft[x.id]}));
 if(!sections.some(x=>x.text.trim())){toast("Skriv først din tale i Skriveværkstedet.");return}
 if(!window.NYTAAR_PRESENTER?.open){toast("Præsentationsvisningen kunne ikke åbnes. Prøv at genindlæse siden.");return}
 window.NYTAAR_PRESENTER.open({sections,scene,title:"Min nytårstale"});
}
function finishPresentation(){
 if(main.querySelectorAll(".stage-check:checked").length<3){toast("Gennemgå først mindst tre punkter på din fremførelsestjekliste.");return}
 complete("present");
 main.innerHTML=head(stage)+`<div class="panel completion"><div class="star">🌟</div><strong>Din stemme tæller!</strong><p>Du har arbejdet med budskab, sprog og fremførelse på ${D.levels[level-1].title}. Nu kan du holde talen for klassen, hvis I har aftalt det.</p>
 <p><b>Det øvede du:</b> Kontakt med publikum, betoninger, tydelige pointer og en god afslutning.</p>
 <p><b>Dit næste skridt:</b> Bed en makker give én konkret styrke og ét forslag til forbedring. Ret bagefter dit manuskript, hvis du vil.</p>
 <div class="actions" style="justify-content:center"><button class="button primary" data-action="write-back">Se min tale igen</button><button class="button secondary" data-action="home">Til alle værksteder</button></div></div>`;
 top();
}
function open(st){if(!types.some(x=>x.id===st))return home();stopPlayback();stage=st;level=1;quiz=null;render()}
function render(){
 if(stage==="home")return home();
 if(stage==="king"||stage==="rhetoric")return renderQuiz();
 if(stage==="plan")return planMarkup();
 if(stage==="write")return writeMarkup();
 if(stage==="present")return renderStage();
 return home();
}
function setLevel(l){if(![1,2,3].includes(l))return;level=l;quiz=null;render()}
async function copyText(value){if(!value.trim()){toast("Der er ikke skrevet noget at kopiere endnu.");return}
 try{await navigator.clipboard.writeText(value);toast("Kopieret. Åbn dit Classroom-dokument, og indsæt teksten.");}catch(e){toast("Kunne ikke kopiere automatisk. Markér teksten og kopiér med Ctrl+C.");}}
async function record(slot){
 if(!["a","b"].includes(slot))return;
 if(recorder&&recorder.state==="recording"){
  if(activeSlot===slot)recorder.stop();
  else toast("Afslut den første optagelse, før du begynder en ny.");
  return;
 }
 if(!navigator.mediaDevices?.getUserMedia||!("MediaRecorder" in window)){toast("Mikrofonoptagelse er ikke tilgængelig. Øv talen med en makker i stedet.");return}
 try{
  mediaStream=await navigator.mediaDevices.getUserMedia({audio:true});
  activeSlot=slot;const chunks=[];let localRecorder;
  const mime=["audio/webm;codecs=opus","audio/webm",""].find(t=>!t||MediaRecorder.isTypeSupported(t));
  localRecorder=mime?new MediaRecorder(mediaStream,{mimeType:mime}):new MediaRecorder(mediaStream);
  recorder=localRecorder;
  localRecorder.addEventListener("dataavailable",e=>{if(e.data.size)chunks.push(e.data)});
  localRecorder.addEventListener("stop",()=>{
   releaseMic();
   if(chunks.length&&stage==="present"){
    if(recordings[slot])URL.revokeObjectURL(recordings[slot]);
    recordings[slot]=URL.createObjectURL(new Blob(chunks,{type:localRecorder.mimeType||"audio/webm"}));
    toast("Optagelsen er klar. Lyt til den, før du prøver igen.");
   }else if(chunks.length){URL.revokeObjectURL(URL.createObjectURL(new Blob(chunks)))}
   recorder=null;activeSlot=null;
   if(stage==="present")renderStage();
  });
  localRecorder.start();
  recordStarted=Date.now();
  const status=main.querySelector("#status-"+slot);
  if(status)status.textContent="🔴 Optager lokalt. Tryk på Stop optagelsen, når du er færdig.";
  main.querySelectorAll(`[data-action="record"][data-slot="${slot}"]`).forEach(b=>b.textContent="Stop optagelsen");
 }catch(e){releaseMic();toast("Mikrofonen blev ikke åbnet. Du kan stadig øve talen mundtligt uden optagelse.")}
}
function help(){
 const el=document.getElementById("helper-body");
 el.innerHTML=`<p><b>Et råd til netop dette værksted</b></p><p>${esc(advice[stage]||"Vælg én opgave ad gangen. Prøv dig frem, og tænk over dit svar.")}</p>
 <details class="details"><summary>Husk en tale har fire dele</summary><p>Indledning → tilbageblik → hovedbudskab → blik fremad. Og husk: personlig – men ikke privat.</p></details>`;
 document.getElementById("helper-dialog").showModal();
}
function progressPage(){
 stopPlayback();stage="progress";
 main.innerHTML=`${base()}<header class="work-hero"><span class="kicker">Din egen træning</span><h1>Mine nytårsstjerner</h1><p>Du har øvet ${stars()} af 15 trin på denne enhed. Stjerner fortæller, hvad du har gennemført – ikke hvilken karakter du ville få.</p></header>
 <section class="panel"><div class="cards-2">${types.map(t=>`<article class="source"><strong>${esc(t.name)}</strong><p>Gennemførte trin: ${(progress[t.id]||[]).join(", ")||"Ingen endnu"}</p><span class="progress-pill">${(progress[t.id]||[]).length} af 3</span><button class="button secondary" data-action="open" data-stage="${t.id}">Åbn værksted</button></article>`).join("")}</div></section>`;
 top();
}
main.addEventListener("input",e=>{
 const field=e.target.dataset.field;if(field&&Object.prototype.hasOwnProperty.call(draft,field)){draft[field]=e.target.value;if(stage==="write")preview();}
});
main.addEventListener("change",e=>{const field=e.target.dataset.field;if(field&&Object.prototype.hasOwnProperty.call(draft,field))draft[field]=e.target.value});
main.addEventListener("click",e=>{
 const el=e.target.closest("[data-action]");if(!el)return;
 const {action,stage:st,level:lv,option,idea,scene:sc,slot}=el.dataset;
 switch(action){
 case"home":home();break;case"open":open(st);break;case"level":setLevel(Number(lv));break;
 case"quiz-start":quizStart();break;case"choice":choose(Number(option));break;case"quiz-next":quizNext();break;case"quiz-retry":quizStart();break;
 case"plan-idea":draft.important=["Et fællesskab, hvor ingen står alene.","At prøve noget nyt kræver mod, men vi kan hjælpe hinanden.","Vi skal blive bedre til at lytte til hinandens idéer.","Vi kan gøre mere for naturen gennem små fælles valg."][Number(idea)]||"";planMarkup();break;
 case"plan-done":markPlan();break;case"copy-plan":copyText(planText());break;case"write-done":markWriting();break;
 case"copy-script":copyText(speech());break;case"write-back":stage="write";writeMarkup();break;
 case"scene":scene=sc;renderStage();break;case"record":record(slot);break;case"screen-present":showScreenPresentation();break;case"present-done":finishPresentation();break;
 }
});
document.getElementById("nav-home").addEventListener("click",home);
document.getElementById("nav-progress").addEventListener("click",progressPage);
document.getElementById("nav-adults").addEventListener("click",()=>document.getElementById("teacher-dialog").showModal());
document.getElementById("teacher-close").addEventListener("click",()=>document.getElementById("teacher-dialog").close());
document.getElementById("helper-close").addEventListener("click",()=>document.getElementById("helper-dialog").close());
document.getElementById("mette-button").addEventListener("click",help);
document.getElementById("reset-progress").addEventListener("click",()=>{if(!confirm("Nulstil kun Nytårstalens lokale træningsstjerner?"))return;progress={};try{localStorage.removeItem(KEY)}catch(e){}document.getElementById("teacher-dialog").close();home();toast("Træningsstjernerne er nulstillet.");});
window.addEventListener("pagehide",()=>{releaseAudio();stopPlayback()});
if(!D||D.drills.king.length!==3||D.drills.rhetoric.length!==3){main.textContent="Emnet kunne ikke åbnes. Kontakt læreren.";return}
home();
})();
