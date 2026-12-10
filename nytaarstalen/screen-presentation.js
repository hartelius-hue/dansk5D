(function presenterModule(){
"use strict";
let overlay=null,slides=[],idx=0,previousFocus=null,previousOverflow="",wasMainInert=false;
function close(){
 if(!overlay)return;
 document.removeEventListener("keydown",keys);
 const main=document.getElementById("main");
 if(main)main.inert=wasMainInert;
 document.body.style.overflow=previousOverflow;
 overlay.remove();overlay=null;slides=[];idx=0;
 if(previousFocus?.isConnected)previousFocus.focus({preventScroll:true});
 previousFocus=null;
}
function paint(){
 if(!overlay||!slides.length)return;
 const slide=slides[idx];
 overlay.querySelector("#np-slide-kind").textContent=slide.label;
 overlay.querySelector("#np-slide-heading").textContent=slide.heading;
 overlay.querySelector("#np-slide-text").textContent=slide.text;
 overlay.querySelector("#np-slide-counter").textContent=(idx+1)+" / "+slides.length;
 overlay.querySelector('[data-p-action="prev"]').disabled=idx===0;
 overlay.querySelector('[data-p-action="next"]').disabled=idx===slides.length-1;
 overlay.querySelector(".np-slide-body").scrollTop=0;
}
function move(delta){idx=Math.max(0,Math.min(slides.length-1,idx+delta));paint()}
function keys(e){
 if(!overlay||e.altKey||e.ctrlKey||e.metaKey)return;
 if(e.key==="Escape"){e.preventDefault();close();}
 else if(e.key==="ArrowRight"||e.key==="PageDown"){e.preventDefault();move(1)}
 else if(e.key==="ArrowLeft"||e.key==="PageUp"){e.preventDefault();move(-1)}
 else if(e.key==="Home"){e.preventDefault();idx=0;paint()}
 else if(e.key==="End"){e.preventDefault();idx=slides.length-1;paint()}
}
function open(args){
 close();
 const supplied=Array.isArray(args?.sections)?args.sections:[];
 slides=supplied.filter(s=>typeof s.text==="string"&&s.text.trim()).map(s=>({
 label:String(s.label||"DIT MANUSKRIPT"),
 heading:String(s.heading||"Nytårstalen"),
 text:s.text.trim()
 }));
 if(!slides.length)return false;
 previousFocus=document.activeElement;
 previousOverflow=document.body.style.overflow;
 const main=document.getElementById("main");wasMainInert=!!main?.inert;
 overlay=document.createElement("section");
 overlay.className="np-overlay";
 overlay.dataset.scene=["sal","klasse","by","natur"].includes(args.scene)?args.scene:"sal";
 overlay.setAttribute("role","dialog");
 overlay.setAttribute("aria-modal","true");
 overlay.setAttribute("aria-label","Din nytårstale – præsentationsvisning");
 overlay.innerHTML=`
 <div class="np-stars" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>
 <div class="np-room" aria-label="Valgt scene">
  <div class="np-scene-title">✦ NYTÅRSTALEN · DANSK 5.D</div>
  <div class="np-lectern" aria-hidden="true">✦</div>
  <div class="np-slide">
   <span id="np-slide-kind"></span>
   <h1 id="np-slide-heading"></h1>
   <div class="np-slide-body" id="np-slide-text"></div>
  </div>
 </div>
 <div class="np-controls">
  <div class="np-controls-left"><strong>Din præsentation</strong><small>← og → skifter del · Esc afslutter</small></div>
  <div class="np-controls-right">
   <span id="np-slide-counter" aria-live="polite"></span>
   <button type="button" data-p-action="prev" aria-label="Forrige del">← Forrige</button>
   <button type="button" data-p-action="next" aria-label="Næste del">Næste →</button>
   <button type="button" data-p-action="hide">Skjul knapper</button>
   <button type="button" data-p-action="close">Afslut</button>
  </div>
 </div>
 <button type="button" class="np-reveal" data-p-action="show" aria-label="Vis præsentationsknapper">Vis knapper</button>`;
 document.body.appendChild(overlay);document.body.style.overflow="hidden";
 if(main)main.inert=true;
 overlay.addEventListener("click",e=>{
  const btn=e.target.closest("[data-p-action]");if(!btn)return;
  switch(btn.dataset.pAction){
   case"prev":move(-1);break;
   case"next":move(1);break;
   case"hide":overlay.classList.add("np-clean");overlay.querySelector(".np-reveal").focus({preventScroll:true});break;
   case"show":overlay.classList.remove("np-clean");overlay.querySelector('[data-p-action="next"]').focus({preventScroll:true});break;
   case"close":close();break;
  }
 });
 document.addEventListener("keydown",keys);
 idx=0;paint();
 overlay.querySelector('[data-p-action="next"]').focus({preventScroll:true});
 return true;
}
window.NYTAAR_PRESENTER={open,close};
})();
