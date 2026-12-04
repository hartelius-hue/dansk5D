/* Klientadapter for 5.D's kalender til Mettes private Google Workspace-webapp.
   Elevbesvarelser sendes aldrig til GitHub eller browserens localStorage. */
(function(root){
  "use strict";
  const pending=new Map();
  const cfg=root.METTE_DELIVERY_CONFIG||{};
  const url=String(cfg.webAppUrl||"").trim();
  const valid=cfg.active===true && /^https:\/\/script\.google\.com\/macros\/s\/[a-zA-Z0-9_-]+\/exec$/.test(url);
  const generateKey=()=>{
    if(!root.crypto||!root.crypto.getRandomValues)throw new Error("Sikker identifikation af afleveringen er ikke tilgængelig.");
    const bytes=new Uint8Array(20);
    root.crypto.getRandomValues(bytes);
    return Array.from(bytes,v=>v.toString(16).padStart(2,"0")).join("");
  };
  function capture(record){
    if(!record || !Number.isInteger(record.day) || record.day<1 || record.day>24) return false;
    const latest={
      day:record.day,chapter:String(record.chapter||""),skill:String(record.skill||""),
      type:String(record.type||""),prompt:String(record.prompt||""),
      answer:String(record.answer||""),attempts:Number(record.attempts)||1
    };
    pending.set(record.day,latest);
    return true;
  }
  function canSend(day){
    return valid && Boolean(pending.get(day)?.answer.trim());
  }
  function open(day){
    if(!valid)throw new Error("Skolens private afleveringsforbindelse er endnu ikke aktiveret.");
    if(!canSend(day))throw new Error("Ingen aktuel elevbesvarelse er klar. Løs dagens opgave igen.");
    const packet=Object.assign({},pending.get(day),{key:generateKey()});
    const encoded=new URLSearchParams({submission:JSON.stringify(packet)}).toString();
    const link=document.createElement("a");
    link.href=url+"#"+encoded;
    link.target="_blank";
    link.rel="noopener noreferrer";
    link.style.display="none";
    document.body.append(link);
    link.click();
    link.remove();
    // Læreren har IKKE modtaget noget, før skolens system viser en kvittering.
    return true;
  }
  root.MetteAflevering=Object.freeze({
    isReady:()=>valid,
    hasCurrent:canSend,
    capture,open,
    clear:(day)=>{if(Number.isInteger(day))pending.delete(day);else pending.clear();}
  });
})(window);
