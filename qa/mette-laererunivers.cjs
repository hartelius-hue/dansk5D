/* Kontrol af elevaflevering og Mettes private lærerunivers. Ingen elevdata eller netværk. */
"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm"),path=require("node:path"),crypto=require("node:crypto");
const root=path.resolve(__dirname,"..");
const read=p=>fs.readFileSync(path.join(root,p),"utf8");
const ctx=vm.createContext({});
vm.runInContext(read("julekalender/content.js"),ctx,{filename:"content.js"});
vm.runInContext(read("julekalender/tasks-v2.js"),ctx,{filename:"tasks-v2.js"});
const types=Array.from(vm.runInContext("TASKS.map(t=>t.type)",ctx));
const supported=new Set(["write","choice","type","order","match","sort"]);
assert.equal(types.length,24);
assert.ok(types.every(t=>supported.has(t)),"Samtlige 24 faglige opgavetyper kan afleveres");
const calendar=read("julekalender/calendar.js"),backend=read("julekalender/laererunivers/Code.gs");
new vm.Script(calendar);new vm.Script(backend);
for(const s of ["captureForTeacher","handoverMarkup","send-to-mette","MetteAflevering.open","window.MetteAflevering.capture"]){
 assert.ok(calendar.includes(s),"Julekalenderen mangler "+s);
}
for(const type of supported)assert.ok(calendar.includes("t.type==='"+type+"'"),"Mangler indsamling af type "+type);
for(const t of ["getActiveUser().getEmail()","teacher_()","apiSubmit","apiMySubmissions","apiTeacherData","apiTeacherFeedback","getSheet_()","SCHOOL_DOMAIN","TEACHER_EMAILS","studentOpen_()"]){
 assert.ok(backend.includes(t),"Backend mangler "+t);
}
const index=read("julekalender/index.html");
for(const fname of ["aflevering-config.js","aflevering.js","calendar.js"])assert.ok(index.includes('src="'+fname+'"'));
const cfg=read("julekalender/aflevering-config.js");
assert.ok(cfg.includes("active: false"),"Aflevering skal være slået fra, indtil skolen har godkendt systemet");
assert.ok(cfg.includes('webAppUrl: ""'),"Ingen uverificeret skole-URL må være indsat");
const student=read("julekalender/laererunivers/Student.html");
const teacher=read("julekalender/laererunivers/Teacher.html");
assert.ok(student.includes("google.script.url.getLocation"),"Privat elevside skal kunne hente afleveringen");
assert.ok(student.includes("apiSubmit(packet)"),"Elevside skal sende data til skolens backend");
assert.ok(student.includes("Kun")||student.includes("kvittering"),"Eleven skal se en rigtig kvittering");
assert.ok(teacher.includes("apiTeacherData()")&&teacher.includes("apiTeacherFeedback(id,message,status)"),"Læreruniverset skal vise og gennemgå afleveringer");
const adapter=read("julekalender/aflevering.js");
const newContext=active=>{
 const clicked=[];
 const doc={
   body:{append(){}},
   createElement(){return {
     style:{},target:"",rel:"",href:"",remove(){},
     click(){clicked.push({href:this.href,target:this.target,rel:this.rel})}
   }}
 };
 const w={document:doc,crypto:crypto.webcrypto};
 w.METTE_DELIVERY_CONFIG={active,webAppUrl:"https://script.google.com/macros/s/TEST_DUMMY123456/exec"};
 const c=vm.createContext({window:w,document:doc,URLSearchParams,Uint8Array});
 vm.runInContext(adapter,c);
 return {api:w.MetteAflevering,clicked};
};
const disabled=newContext(false);
disabled.api.capture({day:1,chapter:"Prøve",skill:"Skrivning",type:"write",prompt:"Test",answer:"Kære Mette",attempts:1});
assert.equal(disabled.api.isReady(),false);
assert.throws(()=>disabled.api.open(1),/ikke aktiveret/);
const enabled=newContext(true);
assert.equal(enabled.api.isReady(),true);
let checks=0;
for(let day=1;day<=24;day++){
 const type=types[day-1];
 const text="Eksempel på elevens besvarelse i låge "+day+" – "+type;
 assert.equal(enabled.api.capture({day,chapter:"Prøvekapitel "+day,skill:"Danskfaglig træning",type,prompt:"Opgave "+day,answer:text,attempts:2}),true);
 assert.equal(enabled.api.hasCurrent(day),true);
 if(day<24)assert.equal(enabled.api.hasCurrent(day+1),false,"En ny låge må ikke overtage den forrige låges svar");
 enabled.api.open(day);
 const url=new URL(enabled.clicked.at(-1).href);
 assert.equal(url.origin,"https://script.google.com");
 assert.equal(url.search,"","Besvarelser må ikke ligge i URL'ens forespørgselsparametre");
 const packet=JSON.parse(new URLSearchParams(url.hash.slice(1)).get("submission"));
 assert.equal(packet.answer,text);
 assert.equal(packet.day,day);
 assert.equal(packet.type,type);
 assert.match(packet.key,/^[a-f0-9]{40}$/);
 assert.equal(enabled.clicked.at(-1).rel,"noopener noreferrer");
 checks++;
}
assert.ok(!/localStorage\.setItem|fetch\(/.test(adapter),"Ingen elevtekster skal lagres offentligt eller sendes udenfor skolens afleveringsside");
console.log("Mettes lærerunivers QA bestået: "+checks+" kalenderlåger, alle "+supported.size+" opgavetyper, privat aflevering, elevkvittering, læreradgang og aktiv sikkerhedsblokering.");
