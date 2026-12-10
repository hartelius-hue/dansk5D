(()=>{
"use strict";
const B=window.DANSK_LITTERATUR||[], V=window.DANSK_LITTERATUR_BEGREBER||{}, root=document.querySelector("#main"),toast=document.querySelector("#toast");
if(!root||B.length!==20){if(root)root.textContent="Litteraturværkstedet kunne ikke indlæses. Prøv at genindlæse siden.";return;}
const TYPES=[
 ["read","📖","Læs og lyt","Tre læseniveauer med tekstforståelse."],
 ["quiz","🕵️","Forfatterdetektiv","Undersøg forfatter, værk, genre og rolle."],
 ["memory","🃏","Litterært vendespil","Find fire rigtige par fra bogens univers."],
 ["timeline","🧩","Historien i rækkefølge","Skab overblik over fortællingens forløb."],
 ["words","🔤","Ord og begreber","Lær fire danskfaglige litteraturbegreber."],
 ["facts","⚖️","Fakta eller påfund?","Undersøg fire påstande om bogen."],
 ["talk","🎙️","Tal om litteraturen","Lyt, forklar og optag dine egne svar."],
 ["write","✍️","Forfatterværksted","Skriv og vurder din egen litterære tekst."]
];
const E=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const wordCount=s=>(String(s||"").match(/[\p{L}\p{N}]+(?:[-’'][\p{L}\p{N}]+)*/gu)||[]).length;
const KEY="dansk5d-litteraturfigurer-v1";
let saved={};try{saved=JSON.parse(localStorage.getItem(KEY)||"{}")||{}}catch(_){}
let page="home",book=null,game=null,level=1,state=null,feedback="",feedbackGood=false,opened=false;
let recorder=null,stream=null,recordedUrl=null,recordOwner=0;
let speechToken=0,speechParts=[],speechPos=0,speechPaused=false,speechActive=false,chosenVoice=null,speechRate=.88;
let memoryTimer=null,toastTimer=null;
const button=(txt,act,cls="btn",attrs="")=>'<button type="button" class="'+cls+'" data-act="'+act+'" '+attrs+'>'+txt+'</button>';
const type=t=>TYPES.find(x=>x[0]===t);
const key=(b,g)=>b.id+":"+g;
const earned=(b,g)=>Boolean(saved[key(b,g)]?.done);
const count=b=>TYPES.filter(t=>earned(b,t[0])).length;
const total=()=>B.reduce((n,b)=>n+count(b),0);
function store(){try{localStorage.setItem(KEY,JSON.stringify(saved))}catch(_){notify("Badges kan ikke gemmes på denne enhed.")}}
function notify(msg){if(!toast)return;toast.hidden=false;toast.textContent=msg;clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.hidden=true,3400);}
function goTop(){try{window.scrollTo({top:0,behavior:"instant"})}catch(_){window.scrollTo(0,0)}}
function stopSpeech(){speechToken++;speechActive=false;speechPaused=false;speechParts=[];speechPos=0;try{window.speechSynthesis?.cancel()}catch(_){}}
function segment(t){const text=String(t||"").replace(/\s+/g," ").trim();const sentences=text.match(/[^.!?]+(?:[.!?]+|$)/g)||[text];const out=[];for(const line of sentences){let piece="";for(const w of line.trim().split(/\s+/)){if(piece&&piece.length+w.length+1>155){out.push(piece);piece=""}piece+=(piece?" ":"")+w}if(piece)out.push(piece);}return out;}
function sayNext(token){if(token!==speechToken||speechPaused)return;if(speechPos>=speechParts.length){speechActive=false;const el=document.querySelector("#speech-status");if(el)el.textContent="✅ Oplæsningen er færdig.";return;}
 try{const u=new SpeechSynthesisUtterance(speechParts[speechPos]);u.lang="da-DK";u.voice=chosenVoice;u.rate=speechRate;
 u.onstart=()=>{const el=document.querySelector("#speech-status");if(el&&token===speechToken)el.textContent="🔊 Oplæsning "+(speechPos+1)+" af "+speechParts.length;};
 u.onend=()=>{if(token!==speechToken)return;speechPos++;setTimeout(()=>sayNext(token),55)};
 u.onerror=()=>{if(token!==speechToken)return;speechActive=false;notify("Oplæsningen blev afbrudt. Prøv igen eller læs selv.")};
 window.speechSynthesis.speak(u);}catch(_){speechActive=false;notify("Oplæsning kunne ikke startes på denne enhed.")}}
function say(txt,slow=false){if(!window.speechSynthesis||typeof window.SpeechSynthesisUtterance!=="function"){notify("Oplæsning er ikke tilgængelig her. Læs selv eller sammen med en makker.");return;}
 stopSpeech();speechParts=segment(txt);speechRate=slow?.72:.88;const voices=window.speechSynthesis.getVoices?.()||[];chosenVoice=voices.find(v=>v.lang.toLowerCase()==="da-dk")||voices.find(v=>v.lang.toLowerCase().startsWith("da"))||null;speechActive=true;sayNext(speechToken);}
function pauseSpeech(){if(!speechActive){notify("Start oplæsningen først.");return;}try{if(speechPaused){window.speechSynthesis.resume();speechPaused=false}else{window.speechSynthesis.pause();speechPaused=true}}catch(_){notify("Denne stemme kan ikke sættes på pause.")}}
function discardRecording(){recordOwner++;if(recorder?.state==="recording"){try{recorder.onstop=null;recorder.stop()}catch(_){}}
 if(stream){stream.getTracks().forEach(x=>x.stop());stream=null}recorder=null;if(recordedUrl){URL.revokeObjectURL(recordedUrl);recordedUrl=null}}
async function startRecording(){if(page!=="game"||game!=="talk")return;if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){notify("Mikrofonen kan ikke bruges her. Du kan stadig svare højt.");return;}
 discardRecording();const owner=recordOwner;const current=state;try{const mic=await navigator.mediaDevices.getUserMedia({audio:true});if(owner!==recordOwner||page!=="game"||game!=="talk"||current!==state){mic.getTracks().forEach(x=>x.stop());return;}
 stream=mic;let chunks=[],r=new MediaRecorder(mic);recorder=r;
 r.ondataavailable=ev=>{if(ev.data?.size)chunks.push(ev.data)};
 r.onstop=()=>{mic.getTracks().forEach(x=>x.stop());if(stream===mic)stream=null;if(recorder!==r||owner!==recordOwner)return;if(chunks.length)recordedUrl=URL.createObjectURL(new Blob(chunks,{type:r.mimeType||"audio/webm"}));recorder=null;render()};
 r.start();notify("Du optager nu. Din stemme bliver ikke sendt til en server.");render();
 }catch(_){discardRecording();notify("Mikrofonen blev ikke åbnet. Du kan stadig besvare spørgsmålet højt.")}}
function finishRecording(){if(recorder?.state==="recording")recorder.stop();else notify("Start optagelsen først.")}
function cleanup(){stopSpeech();discardRecording();clearTimeout(memoryTimer)}
function home(){cleanup();page="home";book=null;game=null;state=null;feedback="";location.hash="";render();goTop()}
function enter(id){const item=B.find(x=>x.id===id);if(!item)return;cleanup();page="book";book=item;game=null;state=null;feedback="";location.hash=item.id;render();goTop()}
function passport(){cleanup();page="passport";book=null;game=null;state=null;location.hash="pas";render();goTop()}
function play(id){if(!book||!type(id))return;cleanup();game=id;page="game";feedback="";feedbackGood=false;state=initialState();render();goTop()}
function initialState(){if(game==="memory"){const pairLabels=[["Forfatter",book.author],["Bog eller serie",book.book],["Miljø",book.place],["Centralt tema",book.theme]];
 const cards=pairLabels.flatMap(([label,value],i)=>[{pair:i,value:label},{pair:i,value}]);return{cards:mix(cards),flipped:[],matched:[],busy:false,done:false};}
 if(game==="timeline")return{placed:[],tries:0,done:false};
 if(game==="read")return{stage:"reading",idx:0,tries:0,right:0,locked:false,done:false};
 if(game==="talk")return{idx:0,said:false,done:false};
 if(game==="write")return{text:"",checks:[false,false],done:false};
 return{idx:0,tries:0,right:0,locked:false,done:false};}
function mix(arr){const list=arr.slice();for(let i=list.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[list[i],list[j]]=[list[j],list[i]];}if(list.length>1&&list.every((x,i)=>x===arr[i]))[list[0],list[1]]=[list[1],list[0]];return list;}
function complete(){if(!state||state.done)return;state.done=true;const k=key(book,game),old=saved[k]||{},levels=Array.isArray(old.levels)?old.levels.slice():[];
 if(game==="read"&&!levels.includes(level))levels.push(level);
 saved[k]={done:true,levels,date:new Date().toISOString().slice(0,10)};store();feedback="";render();}
const status=()=>feedback?'<div class="feedback '+(feedbackGood?"good":"warn")+'" role="status">'+E(feedback)+'</div>':"";
const levels=()=>'<div class="levels" role="group" aria-label="Vælg sværhedsgrad">'+[1,2,3].map((n)=>'<button data-act="level" data-val="'+n+'" aria-pressed="'+(level===n)+'" class="'+(level===n?"current":"")+'">'+["","🌱 Basis","🧭 På vej","⭐ Udfordring"][n]+'</button>').join("")+'</div>';
function characterCard(b){const n=count(b);return '<button class="character-card" type="button" data-act="book" data-id="'+E(b.id)+'" style="--accent:'+E(b.tone)+'"><span class="card-picture"><span class="art-symbol">'+b.icon+'</span><span class="track">'+E(b.track)+'</span></span><span class="card-text"><strong>'+E(b.name)+'</strong><span>'+E(b.book)+'</span><small>'+E(b.author)+'</small><span class="card-end"><span>Udforsk universet ↗</span><b>'+n+' / 8 ⭐</b></span></span></button>';}
function homeView(){return '<section class="hero"><div class="hero-copy"><span class="kicker">📚 DANSKVÆRKSTEDET 5.D · LITTERATURMUSEET</span><h1>20 figurer.<br><em>20 bogverdener.</em></h1><p>Mød nogle af børnelitteraturens kendte figurer. Find ud af, hvem der har skrevet bøgerne, hvad der driver figurerne, og hvordan en god historie bliver fortalt.</p><div class="actions">'+button("📖 Vælg en bogverden","scroll","btn gold")+button("🏅 Mit litteraturpas","passport","btn light")+'</div><p class="hero-small">160 interaktive aktiviteter · 3 læseniveauer · Læs, lyt, tal, spil og skriv</p></div><div class="hero-art" aria-hidden="true"><div class="book-stack">📚</div><span class="orbit o1">✨</span><span class="orbit o2">🔎</span><span class="orbit o3">✒️</span></div></section><div class="quickstats"><strong>'+total()+' <small>/ 160 badges</small></strong><span>20 bogverdener</span><span>8 aktiviteter pr. figur</span></div><section id="choose"><div class="section-title"><span class="kicker">VÆLG EN FIGUR</span><h2>Hvem vil du lære at kende?</h2><p>Du behøver ikke have læst bogen på forhånd. Begynd med introduktionen, eller vælg en figur fra en bog, du allerede kender.</p></div>'+
 [["Danmark","🇩🇰 Danske bogverdener","Fra hverdagsfortællinger til fantasy"],["Norden","🌲 Nordiske klassikere","Fortællinger fra Sverige og Finland"],["Verden","🌍 Oversatte favoritter","Bøger fra den store verden"]].map(([reg,title,sub])=>'<div class="region-head"><h3>'+title+'</h3><span>'+sub+'</span></div><div class="character-grid">'+B.filter(b=>b.region===reg).map(characterCard).join("")+'</div>').join("")+'</section><div class="footnote"><b>En læsevej:</b> 3.–4. klasse er gode genkendelsesbøger. 5.–6. klasse rummer mere udfordrende litteratur. Du kan vælge på kryds og tværs. Præsentationerne er originale fagtekster – ikke gengivelser af bogkapitler.</div>';}
function bookView(){const n=count(book);return '<div class="backline">'+button("← Til alle 20 figurer","home","text-link")+button("🏅 Litteraturpas","passport","text-link")+'</div><section class="book-hero" style="--accent:'+book.tone+'"><div><span class="kicker">'+E(book.region)+' · '+E(book.track)+'</span><h1>'+E(book.name)+'</h1><p>'+E(book.role)+'.</p><div class="book-tags"><span>'+E(book.genre)+'</span><span>'+n+'/8 aktiviteter</span></div></div><div class="book-emoji" aria-hidden="true">'+book.icon+'</div></section><div class="facts"><div><strong>✒️ Forfatter</strong><span>'+E(book.author)+'</span></div><div><strong>📗 Værk / serie</strong><span>'+E(book.book)+'</span></div><div><strong>🌍 Fortællingens miljø</strong><span>'+E(book.place)+'</span></div><div><strong>💡 Temaer</strong><span>'+E(book.theme)+'</span></div></div><div class="helper"><img src="../assets/mette-portraet.webp" alt="Mette, danskhjælperen" loading="lazy"><div><strong>Mettes læsetip</strong><p>Start med at lytte til introduktionen. Stil dig selv tre spørgsmål: Hvad ønsker hovedpersonen? Hvad står i vejen? Hvad kan fortællingen få os til at tænke over?</p></div></div><section class="stations"><div class="section-title"><span class="kicker">OTTE STATIONER</span><h2>Undersøg bogen og figuren</h2><p>Du bestemmer rækkefølgen. Et badge betyder, at du har gennemført aktiviteten – ikke at du har fået alt rigtigt.</p></div><div class="activity-grid">'+TYPES.map((t,i)=>'<button class="activity-card" data-act="play" data-id="'+t[0]+'"><span class="activity-icon">'+t[1]+'</span><strong>'+(i+1)+'. '+t[2]+'</strong><small>'+t[3]+'</small><span class="activity-status">'+(earned(book,t[0])?"✓ Gennemført":"Start aktivitet ↗")+'</span></button>').join("")+'</div></section><div class="footnote">Læs gerne hele originalbogen eller lån den på biblioteket. En præsentation kan ikke erstatte bogens tekst, billeder og fortælleoplevelse.</div>';}
function passportView(){return '<div class="backline">'+button("← Til forsiden","home","text-link")+'</div><section class="pass-head"><span class="kicker">🏅 DIT LITTERATURPAS</span><h1>Din rejse gennem 20 bogverdener</h1><p>Her kan du se, hvilke aktiviteter du har prøvet på denne enhed.</p><strong class="big-number">'+total()+' / 160</strong><div class="meter"><div style="width:'+(100*total()/160)+'%"></div></div></section><div class="passport-grid">'+B.map(b=>'<button class="passport-card" data-act="book" data-id="'+E(b.id)+'"><span>'+b.icon+'</span><strong>'+E(b.name)+'</strong><small>'+count(b)+' / 8 badges</small><span class="mini-meter"><i style="width:'+(count(b)*12.5)+'%"></i></span></button>').join("")+'</div><div class="footnote">Fremskridt gemmes kun i browseren på denne enhed. På en delt Chromebook kan flere elever se samme badges. Skrivetekster og mikrofonoptagelser gemmes ikke sammen med badges.</div>';}
function options(question){return '<h3 class="question">'+E(question.q)+'</h3><div class="choices">'+question.options.map((x,i)=>button('<span class="letter">'+("ABC"[i])+'</span><span>'+E(x)+'</span>','answer','choice','data-n="'+i+'" '+(state.locked?"disabled":""))).join("")+'</div>';}
function makeOptions(q,right,wrong1,wrong2,why,index){const good=String(right),others=[wrong1,wrong2].map(String).filter(x=>x!==good);const vals=[good,...others];while(vals.length<3)vals.push("En helt anden mulighed");const n=(B.indexOf(book)+index*2+1)%3,out=new Array(3);out[n]=vals[0];out[(n+1)%3]=vals[1];out[(n+2)%3]=vals[2];return{q,options:out,correct:n,why};}
function other(offset){return B[(B.indexOf(book)+offset)%B.length];}
function readingQuestions(){return [
 makeOptions("Hvem har skrevet introduktionens bog?",book.author,other(5).author,other(9).author,"Forfatteren er "+book.author+".",0),
 makeOptions("Hvilket miljø hører til fortællingen?",book.place,other(6).place,other(12).place,"Historien foregår blandt andet i "+book.place+".",1),
 makeOptions("Hvilken udfordring er vigtig for "+book.name+"?",book.conflict,other(7).conflict,other(13).conflict,"Figurens konflikt handler om "+book.conflict+".",2),
 makeOptions("Hvilket tema kan man især undersøge?",book.theme,other(3).theme,other(11).theme,"Et centralt tema er "+book.theme+".",3)
 ];}
const readLimit=()=>level===1?2:level===2?3:4;
function detectiveQuestions(){return [
 makeOptions("Hvem har skrevet "+book.book+"?",book.author,other(7).author,other(12).author,"Det er "+book.author+".",0),
 makeOptions("Hvilket værk eller hvilken serie møder vi?",book.book,other(1).book,other(9).book,"Værket hedder "+book.book+".",1),
 makeOptions("Hvilken genre passer bedst?",book.genre,other(5).genre,other(11).genre,"Genren kan beskrives som "+book.genre+".",2),
 makeOptions("Hvad er figurens rolle?",book.role,other(4).role,other(10).role,"Figuren er "+book.role+".",3),
 makeOptions("Hvem eller hvad er en vigtig støtte for figuren?",book.ally,other(8).ally,other(14).ally,"En vigtig relation er "+book.ally+".",4)
 ];}
function wordQuestions(){return book.words.map((term,i)=>{const meaning=V[term]?.[1]||"",a=V[book.words[(i+1)%4]]?.[1],b=V[book.words[(i+2)%4]]?.[1];return makeOptions("Hvad betyder »"+V[term][0]+"«?",meaning,a,b,"»"+V[term][0]+"« betyder: "+meaning,4+i);});}
function factQuestions(){const all=[
 {q:book.name+" optræder i et værk af "+book.author+".",yes:true,why:"Ja. Forfatteren er "+book.author+"."},
 {q:"En væsentlig del af historien foregår i "+other(9).place+".",yes:false,why:"Nej. Miljøet er blandt andet "+book.place+"."},
 {q:"Et tema er "+book.theme+".",yes:true,why:"Ja. Det er en central del af fortællingen."},
 {q:"Fortællingen hører til genren "+other(7).genre+".",yes:false,why:"Nej. Den kan beskrives som "+book.genre+"."}
 ];const k=B.indexOf(book)%4;return all.slice(k).concat(all.slice(0,k));}
function progress(n,max){return '<div class="meter-head"><span>Trin '+Math.min(n+1,max)+' af '+max+'</span><span>🏅 '+total()+' af 160 badges</span></div><div class="meter"><div style="width:'+(100*Math.min(n,max)/max)+'%"></div></div>';}
function readingView(){if(state.stage==="quiz"){const qs=readingQuestions(),q=qs[state.idx];return progress(state.idx,readLimit())+'<span class="kicker">📖 LÆSEFORSTÅELSE · '+["","BASIS","PÅ VEJ","UDFORDRING"][level]+'</span><p class="instructions">Find svaret i den tekst, du har læst eller lyttet til. Brug oplysningerne som belæg.</p>'+options(q)+status()+(state.locked?button(state.idx===readLimit()-1?"🏅 Se opsamlingen →":"Næste spørgsmål →","next","btn green"):"")+' '+button("📖 Tilbage til teksten","back-reading","btn subtle");}
 return '<span class="kicker">📖 LÆS OG LYT</span><h2>Læs om '+E(book.name)+'</h2><p>Dette er en selvstændigt skrevet introduktion til værket. Den er ikke et uddrag af bogen.</p>'+levels()+'<div class="passages">'+book.story.slice(0,level).map((text,i)=>'<div class="passage"><span class="paragraph-label">Afsnit '+(i+1)+'</span><p>'+E(text)+'</p>'+button("🔊 Læs afsnittet højt","paragraph","inline-btn",'data-n="'+i+'"')+'</div>').join("")+'</div><div class="actions">'+button("🔊 Lyt til hele teksten","listen","btn blue")+button("🐢 Langsomt","slow","btn light")+button("⏯ Pause / fortsæt","pause","btn subtle")+button("⏹ Stop","stop","btn subtle")+'</div><p id="speech-status" class="micro">Oplæsning bruger en dansk stemme, hvis den findes på enheden.</p><div class="tip"><strong>Mettes råd:</strong> Find navne, steder og vigtige begivenheder. På niveau 3 skal du også overveje, hvad historien kan betyde.</div>'+button("Jeg har læst · Videre til spørgsmål →","start-questions","btn green");}
function quizView(){return progress(state.idx,5)+'<span class="kicker">🕵️ FORFATTERDETEKTIV</span><p class="instructions">Brug fakta om forfatter, bogverden og karakter. Hvis du er i tvivl, kan du gå tilbage til fakta på bogsiden.</p>'+options(detectiveQuestions()[state.idx])+status()+(state.locked?button(state.idx===4?"🏅 Se opsamlingen →":"Næste spørgsmål →","next","btn green"):"");}
function memoryView(){return progress(state.matched.length,4)+'<span class="kicker">🃏 LITTERÆRT VENDESPIL</span><h2>Hvilke oplysninger hører sammen?</h2><p>Vend to kort ad gangen. Find fire par, der hører til samme bogverden.</p><div class="memory-grid">'+state.cards.map((c,i)=>{const isMatched=state.matched.includes(c.pair),face=isMatched||state.flipped.includes(i);return button(face?E(c.value):"📗","flip","memory-card "+(isMatched?"matched":face?"face":""),'data-n="'+i+'" '+(isMatched||state.busy?"disabled":""));}).join("")+'</div>'+status();}
function timelineView(){const shuffled=state.tiles||(state.tiles=mix(book.sequence.map((txt,i)=>({txt,i}))));return progress(state.placed.length,4)+'<span class="kicker">🧩 FORTÆLLINGENS FORLØB</span><h2>Sæt begivenhederne i rækkefølge</h2><p>Dette er et overblik over historiens centrale udvikling – ikke et direkte boguddrag. Tryk eller træk brikkerne op i tidslinjen.</p><div class="timeline target" data-drop="timeline">'+(state.placed.length?state.placed.map((i,n)=>button((n+1)+". "+E(book.sequence[i])+" ✕","remove","tile placed",'data-n="'+n+'"')).join(""):'<span class="micro">Din tidslinje kommer her…</span>')+'</div><div class="timeline tile-pool">'+shuffled.map(item=>button(E(item.txt),"place","tile",'data-n="'+item.i+'" draggable="true" '+(state.placed.includes(item.i)?"disabled":""))).join("")+'</div><div class="actions">'+button("Kontrollér rækkefølgen","check-order","btn green")+button("Begynd forfra","clear-order","btn light")+button("🔊 Lyt til sætningerne","timeline-audio","btn blue")+'</div>'+status();}
function wordsView(){const term=book.words[state.idx];return progress(state.idx,4)+'<span class="kicker">🔤 ORD OG BEGREBER</span><div class="tip"><strong>Danskfagligt ord:</strong> '+E(V[term][0])+'<p>Hvordan kan begrebet hjælpe dig med at forstå '+E(book.name)+'?</p></div><div class="actions">'+button("🔊 Hør ordet","word-audio","btn blue")+'</div>'+options(wordQuestions()[state.idx])+status()+(state.locked?button(state.idx===3?"🏅 Se opsamlingen →":"Næste ord →","next","btn green"):"");}
function factsView(){const q=factQuestions()[state.idx];return progress(state.idx,4)+'<span class="kicker">⚖️ FAKTA ELLER PÅFUND?</span><h2>Er påstanden rigtig?</h2><div class="claim">'+E(q.q)+'</div><div class="actions">'+button("✅ Rigtigt","fact","btn green",'data-val="true" '+(state.locked?"disabled":""))+button("❌ Forkert","fact","btn dark",'data-val="false" '+(state.locked?"disabled":""))+button("🔊 Lyt","fact-audio","btn blue")+'</div>'+status()+(state.locked?button(state.idx===3?"🏅 Se opsamlingen →":"Næste påstand →","next","btn green"):"");}
function talkPrompts(){return [
 "Beskriv "+book.name+" med dine egne ord. Hvordan er figuren, og hvilken rolle spiller vedkommende?",
 "Hvilket problem møder figuren? Forklar med dine egne ord: "+book.conflict+". Brug mindst én oplysning fra introduktionen.",
 "Fortæl, hvordan du ser temaet »"+book.theme+"« i historien. Sammenlign gerne med en anden bog, du kender."
 ];}
function recordingBlock(){return '<div class="record-box"><strong>🎙️ Du kan optage din forklaring</strong><p class="micro">Optagelsen bliver på denne enhed, indtil du forlader aktiviteten. Den bliver ikke sendt til nogen.</p><div class="actions">'+button("🔴 Optag","rec-start","btn red",' '+(recorder?.state==="recording"?"disabled":""))+button("⏹ Stop optagelse","rec-stop","btn light",' '+(recorder?.state==="recording"?"":"disabled"))+'</div><p class="micro">'+(recorder?.state==="recording"?"🔴 Optagelsen er i gang":recordedUrl?"Din optagelse er klar. Lyt til den:":"Du kan også bare svare højt uden at optage.")+'</p>'+(recordedUrl?'<audio controls preload="metadata" src="'+E(recordedUrl)+'" aria-label="Min optagelse"></audio>':"")+'</div>';}
function talkView(){const prompts=talkPrompts();return progress(state.idx,3)+'<span class="kicker">🎙️ TAL OM LITTERATUREN</span><h2>Tal, lyt og forklar</h2><div class="claim smaller">'+E(prompts[state.idx])+'</div><div class="actions">'+button("🔊 Hør spørgsmålet","talk-audio","btn blue")+button("🐢 Langsomt","talk-slow","btn light")+'</div><p id="speech-status" class="micro">Forklar med dine egne ord. Det er din begrundelse, der er vigtig.</p>'+recordingBlock()+'<label class="check"><input type="checkbox" data-act="said" '+(state.said?"checked":"")+'><span>Jeg har svaret højt og brugt mindst én oplysning fra bogen eller introduktionen.</span></label>'+button(state.idx===2?"🏅 Se opsamlingen →":"Videre til næste spørgsmål →","talk-next","btn green",state.said?"":"disabled");}
function writingPrompt(){return "Skriv en kort tekst, hvor du præsenterer "+book.name+" og "+book.book+". Forklar figurens udfordring: "+book.conflict+". Giv også din egen begrundede mening om temaet »"+book.theme+"«.";}
function writeView(){const min=[0,40,65,95][level];return '<span class="kicker">✍️ FORFATTERVÆRKSTED</span><h2>Skriv om '+E(book.name)+'</h2><p>'+E(writingPrompt())+'</p>'+levels()+'<div class="tip"><b>Kom godt i gang:</b><p>Forfatteren … · Hovedpersonen … · Et vigtigt problem … · Jeg mener …, fordi …</p></div><label class="field-label" for="my-text">Din egen tekst</label><textarea id="my-text" maxlength="7000" placeholder="Skriv med dine egne ord. Inddrag mindst én oplysning fra værket eller introduktionen.">'+E(state.text)+'</textarea><p class="micro" id="word-count">'+wordCount(state.text)+' ord · Mål: mindst '+min+' ord</p><div class="checklist">'+["Jeg har skrevet, hvem forfatteren er, og givet et korrekt eksempel fra fortællingen.","Jeg har forklaret figurens konflikt eller tema og læst min tekst igennem."].map((v,i)=>'<label class="check"><input type="checkbox" data-act="write-check" data-n="'+i+'" '+(state.checks[i]?"checked":"")+'><span>'+v+'</span></label>').join("")+'</div><div class="actions">'+button("📋 Kopiér min tekst","copy-text","btn blue")+button("🏅 Gennemfør skriveværkstedet","finish-write","btn green",wordCount(state.text)>=min&&state.checks.every(Boolean)?"":"disabled")+'</div><p class="micro">Teksten gemmes ikke i litteraturpasset. Kopiér den, hvis du vil aflevere eller arbejde videre med den.</p>'+status();}
function endingView(){const summary={
 read:"Du har læst og undersøgt, hvordan tekstens oplysninger kan bruges som belæg. Næste skridt: Læs et kapitel i originalbogen og find en sætning, der viser figurens følelser.",
 quiz:"Du har undersøgt forfatter, værk, genre og figurens rolle. Næste skridt: Find en anden bog af samme forfatter og sammenlign.",
 memory:"Du har forbundet centrale oplysninger om den litterære figur. Næste skridt: Fortæl sammenhængen til en makker uden at se kortene.",
 timeline:"Du har skabt overblik over begivenhedernes rækkefølge. Næste skridt: Find bogens vendepunkt og begrund dit valg.",
 words:"Du har øvet litterære fagbegreber. Næste skridt: Brug mindst to af dem i en samtale om en bog.",
 facts:"Du har trænet i at skelne oplysninger fra påfund. Næste skridt: Find et tekstbevis til en af dine forklaringer.",
 talk:"Du har trænet mundtlig formidling. Næste skridt: Brug en tydelig indledning, en begrundelse og en afslutning.",
 write:"Du har skrevet en faglig tekst med egne begrundelser. Næste skridt: Giv teksten en præcis overskrift og forbedr én sætning."
 }[game];let score="";if(["quiz","read","words","facts"].includes(game)){const limit=game==="read"?readLimit():game==="quiz"?5:4;score='<p>Du løste '+state.right+' af '+limit+' spørgsmål korrekt, før løsningen blev vist.</p>';}
 return '<section class="finish"><span class="finish-star">🏅</span><span class="kicker">STATION GENNEMFØRT</span><h2>Du har arbejdet med '+E(book.name)+'!</h2><p>'+E(summary)+'</p>'+score+'<div class="actions">'+button("← Til de otte aktiviteter","back-book","btn gold")+button("🏅 Se mit litteraturpas","passport","btn light")+'</div></section>';}
function gameView(){return '<div class="backline">'+button("← Til "+E(book.name),"back-book","text-link")+button("🏠 Alle figurer","home","text-link")+'</div><section class="game-panel"><div class="game-head"><span class="game-large-icon">'+type(game)[1]+'</span><div><span class="kicker">'+E(book.name)+' · STATION '+(TYPES.findIndex(x=>x[0]===game)+1)+' AF 8</span><h1>'+type(game)[2]+'</h1><p>'+type(game)[3]+'</p></div></div>'+(state.done?endingView():({read:readingView,quiz:quizView,memory:memoryView,timeline:timelineView,words:wordsView,facts:factsView,talk:talkView,write:writeView})[game]())+'</section>';}
function render(){root.innerHTML=page==="home"?homeView():page==="book"?bookView():page==="passport"?passportView():gameView();}
function questionActive(){if(!state||state.done||state.locked)return null;return game==="read"?readingQuestions()[state.idx]:game==="quiz"?detectiveQuestions()[state.idx]:game==="words"?wordQuestions()[state.idx]:null;}
function lock(correct,why,solution){state.tries++;if(correct){state.right++;state.locked=true;feedbackGood=true;feedback="Godt begrundet! "+why;}else if(state.tries===1){feedbackGood=false;feedback="Ikke helt. Kig efter et spor i introduktionen eller fakta om bogen, og prøv igen.";}else{state.locked=true;feedbackGood=false;feedback="Se forklaringen: "+why+(solution?" Det korrekte svar er: "+solution+".":"");}render();}
function answer(n){const q=questionActive();if(!q||!Number.isInteger(n)||n<0||n>2)return;lock(n===q.correct,q.why,q.options[q.correct]);}
function factAnswer(value){if(game!=="facts"||state.locked)return;const q=factQuestions()[state.idx],correct=(value===q.yes);lock(correct,q.why,q.yes?"Rigtigt":"Forkert");}
function next(){if(!state?.locked)return;feedback="";feedbackGood=false;state.idx++;state.tries=0;state.locked=false;const limit=game==="read"?readLimit():game==="quiz"?5:4;if(state.idx>=limit){complete();return;}render();}
function flip(n){if(state.busy||state.flipped.includes(n)||state.matched.includes(state.cards[n]?.pair))return;state.flipped.push(n);render();if(state.flipped.length!==2)return;const [a,b]=state.flipped;if(state.cards[a].pair===state.cards[b].pair){state.matched.push(state.cards[a].pair);state.flipped=[];if(state.matched.length===4)complete();else render();return;}
 state.busy=true;memoryTimer=setTimeout(()=>{if(page!=="game"||game!=="memory"||!state)return;state.flipped=[];state.busy=false;render()},900);}
function checkOrder(){if(state.placed.length!==4){feedback="Du skal placere alle fire begivenheder, før du kan kontrollere rækkefølgen.";feedbackGood=false;render();return;}
 const correct=state.placed.every((x,i)=>x===i);if(correct){complete();return;}state.tries++;feedbackGood=false;feedback=state.tries===1?"Rækkefølgen passer ikke endnu. Find begyndelsen, vendepunktet og afslutningen.":"Prøv igen. Begivenhederne står i den rækkefølge, de beskrives i introduktionen. Du kan fjerne brikkerne enkeltvis.";render();}
function talkNext(){if(!state.said)return;if(state.idx===2){complete();return;}discardRecording();stopSpeech();state.idx++;state.said=false;render();}
function checkWritingButton(){const el=document.querySelector('[data-act="finish-write"]'),min=[0,40,65,95][level],n=wordCount(state.text);if(el)el.disabled=n<min||!state.checks.every(Boolean);const count=document.querySelector("#word-count");if(count)count.textContent=n+" ord · Mål: mindst "+min+" ord";}
root.addEventListener("input",e=>{if(e.target?.id==="my-text"&&page==="game"&&game==="write"){state.text=e.target.value;checkWritingButton();}});
root.addEventListener("change",e=>{const el=e.target;if(el.dataset?.act==="said"&&game==="talk"){state.said=el.checked;const n=document.querySelector('[data-act="talk-next"]');if(n)n.disabled=!state.said;}
 if(el.dataset?.act==="write-check"&&game==="write"){state.checks[Number(el.dataset.n)]=el.checked;checkWritingButton();}});
let dragged=null;
root.addEventListener("dragstart",e=>{const tile=e.target.closest?.('[data-act="place"]');if(tile){dragged=Number(tile.dataset.n);e.dataTransfer?.setData("text/plain",String(dragged));if(e.dataTransfer)e.dataTransfer.effectAllowed="move";}});
root.addEventListener("dragover",e=>{if(e.target.closest?.('[data-drop="timeline"]'))e.preventDefault();});
root.addEventListener("drop",e=>{if(!e.target.closest?.('[data-drop="timeline"]')||game!=="timeline"||!state)return;e.preventDefault();const n=dragged??Number(e.dataTransfer?.getData("text/plain"));if(Number.isInteger(n)&&n>=0&&n<4&&!state.placed.includes(n)){state.placed.push(n);feedback="";render();}dragged=null;});
root.addEventListener("click",e=>{const el=e.target.closest?.("[data-act]");if(!el)return;const a=el.dataset.act,n=Number(el.dataset.n),value=el.dataset.val;
 if(a==="home")return home();if(a==="passport")return passport();if(a==="scroll")return document.querySelector("#choose")?.scrollIntoView({behavior:"smooth"});
 if(a==="book")return enter(el.dataset.id);if(a==="back-book")return enter(book.id);if(a==="play")return play(el.dataset.id);
 if(a==="level"){level=Number(value)||1;if(game==="read"&&state.stage==="reading"||game==="write")render();return;}
 if(a==="listen")return say(book.story.slice(0,level).join(" "),false);if(a==="slow")return say(book.story.slice(0,level).join(" "),true);
 if(a==="paragraph")return say(book.story[n]);if(a==="pause")return pauseSpeech();if(a==="stop")return stopSpeech();
 if(a==="start-questions"){stopSpeech();state.stage="quiz";state.idx=0;state.right=0;state.tries=0;state.locked=false;feedback="";render();return;}
 if(a==="back-reading"){state.stage="reading";state.tries=0;state.locked=false;feedback="";render();return;}
 if(a==="answer")return answer(n);if(a==="fact")return factAnswer(value==="true");if(a==="next")return next();
 if(a==="flip")return flip(n);
 if(a==="place"){if(!state.placed.includes(n)){state.placed.push(n);feedback="";render();}return;}
 if(a==="remove"){state.placed.splice(n,1);feedback="";render();return;}
 if(a==="clear-order"){state.placed=[];feedback="";render();return;}
 if(a==="check-order")return checkOrder();
 if(a==="timeline-audio")return say(book.sequence.join(". "));
 if(a==="word-audio")return say(V[book.words[state.idx]][0]);
 if(a==="fact-audio")return say(factQuestions()[state.idx].q);
 if(a==="talk-audio")return say(talkPrompts()[state.idx]);if(a==="talk-slow")return say(talkPrompts()[state.idx],true);
 if(a==="rec-start")return startRecording();if(a==="rec-stop")return finishRecording();if(a==="talk-next")return talkNext();
 if(a==="copy-text"){if(navigator.clipboard?.writeText){navigator.clipboard.writeText(state.text).then(()=>notify("Din tekst er kopieret."),()=>notify("Kopiér teksten manuelt ved at markere den."));}else notify("Markér teksten og kopiér den.");return;}
 if(a==="finish-write"){const min=[0,40,65,95][level];if(wordCount(state.text)<min||!state.checks.every(Boolean)){feedback="Læs teksten igennem og brug tjeklisten.";render();return;}complete();}
});
document.getElementById("passport-nav")?.addEventListener("click",ev=>{ev.preventDefault();passport()});
window.addEventListener("hashchange",()=>{const h=decodeURIComponent(location.hash.replace(/^#/,""));if(h==="pas"&&page!=="passport")passport();else if(B.some(b=>b.id===h)&&(page!=="book"||book?.id!==h))enter(h);else if(!h&&page!=="home")home();});
window.addEventListener("pagehide",cleanup);
const initial=decodeURIComponent(location.hash.replace(/^#/,""));if(initial==="pas")passport();else if(B.some(b=>b.id===initial))enter(initial);else render();
})();