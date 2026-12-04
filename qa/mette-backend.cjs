/* Isoleret sikkerhedstest af Google Apps Script-serveren uden personoplysninger. */
"use strict";
const vm=require("node:vm"),fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const code=fs.readFileSync(path.resolve(__dirname,"../julekalender/laererunivers/Code.gs"),"utf8");
let current="mette@skole.example",today="2026-12-10";
const props={SHEET_ID:"TEST_SHEET_1",SCHOOL_DOMAIN:"skole.example",TEACHER_EMAILS:"mette@skole.example"};
const tabs={};
function range(sheet,row,col,nr=1,nc=1){
 return {
  getValues(){return Array.from({length:nr},(_,i)=>Array.from({length:nc},(_,j)=>sheet.data[row-1+i]?.[col-1+j]??""))},
  setValues(rows){for(let i=0;i<rows.length;i++){const index=row-1+i;while(sheet.data.length<=index)sheet.data.push([]);for(let j=0;j<rows[i].length;j++)sheet.data[index][col-1+j]=rows[i][j];}return this},
  setFontWeight(){return this},setBackground(){return this},setWrap(){return this}
 };
}
function sheet(name){
 return {
  name,data:[],getLastRow(){return this.data.length},
  getRange(...a){return typeof a[0]==="string"?{setWrap(){return this}}:range(this,...a)},
  appendRow(row){this.data.push(row.slice());return this},
  setFrozenRows(){return this}
 }
}
const workbook={getSheetByName(name){return tabs[name]||null},insertSheet(name){tabs[name]=sheet(name);return tabs[name]},getUrl(){return "https://docs.google.com/spreadsheets/d/TEST_SHEET_1/edit"}};
const g={
  PropertiesService:{getScriptProperties(){return {getProperty(k){return props[k]||""}}}},
  SpreadsheetApp:{openById(k){assert.equal(k,props.SHEET_ID);return workbook},flush(){}},
  Session:{getActiveUser(){return {getEmail(){return current}}}},
  Utilities:{getUuid(){return "uuid-test"},formatDate(){return today+" 13:15:00"}},
  LockService:{getScriptLock(){return {waitLock(){},releaseLock(){}}}},
  HtmlService:{createHtmlOutput(x){return {setTitle(){return this}}},createHtmlOutputFromFile(){return {setTitle(){return this}}}},
  Date
};
const context=vm.createContext(g);
vm.runInContext(code,context,{filename:"Code.gs"});
const invoke=(fn,...args)=>vm.runInContext(fn+"(...__args)",Object.assign(context,{__args:args}));
assert.match(invoke("setupTeacherUniverse"),/Klar/);
const getRows=()=>tabs.Afleveringer.data;
assert.equal(getRows().length,1);
const mk=(day,key,answer="En danskfaglig tekst.")=>({day,type:"write",chapter:"Bogen",skill:"Skrivning",prompt:"Skriv et brev til Mette",answer,attempts:2,key});
current="elev1@skole.example";
const result=invoke("apiSubmit",mk(1,"0123456789abcdef0123","Kære Mette, vi hjælper med at redde julen!"));
assert.equal(result.saved,true);
assert.equal(getRows().length,2);
assert.equal(getRows()[1][2],current);
assert.equal(getRows()[1][8],"Kære Mette, vi hjælper med at redde julen!");
const again=invoke("apiSubmit",mk(1,"0123456789abcdef0123","En anden tekst."));
assert.equal(again.duplicate,true);
assert.equal(getRows().length,2,"Dobbeltklik må ikke give dobbeltbesvarelse");
assert.throws(()=>invoke("apiTeacherData"),/godkendte lærere/);
assert.throws(()=>invoke("apiTeacherFeedback","0123456789abcdef0123","Flot.","Læst"),/godkendte lærere/);
assert.equal(invoke("apiMySubmissions").length,1);
current="elev2@skole.example";
assert.equal(invoke("apiMySubmissions").length,0,"Anden elev må ikke læse første elevs besvarelse");
invoke("apiSubmit",mk(2,"abcdef01234567890123","=IMPORTRANGE('fake')"));
assert.ok(String(getRows()[2][8]).startsWith("'="),"Formelinjekode skal ikke udføres i Sheets");
assert.equal(invoke("apiMySubmissions").length,1);
current="udenfor@privat.example";
assert.throws(()=>invoke("apiMySubmissions"),/skolens Google-konto/);
assert.throws(()=>invoke("apiSubmit",mk(3,"12345678901234567890")) ,/skolens Google-konto/);
current="mette@skole.example";
const dashboard=invoke("apiTeacherData");
assert.equal(dashboard.count,2);
assert.equal(dashboard.records.length,2);
assert.deepEqual([...new Set(dashboard.records.map(x=>x.student))].sort(),["elev1@skole.example","elev2@skole.example"]);
const updated=invoke("apiTeacherFeedback","0123456789abcdef0123","Du har lavet en tydelig indledning. Prøv at afslutte med et konkret forslag.","Feedback givet");
assert.equal(updated.saved,true);
assert.equal(invoke("apiTeacherData").records.find(r=>r.id==="0123456789abcdef0123").feedback,"Du har lavet en tydelig indledning. Prøv at afslutte med et konkret forslag.");
current="elev1@skole.example";
assert.ok(invoke("apiMySubmissions")[0].feedback.includes("tydelig indledning"),"Kun elevens egen feedback skal returneres");
today="2026-12-29";
assert.throws(()=>invoke("apiSubmit",mk(4,"fedcba9876543210abcd")),/Afleveringsperioden sluttede/);
current="mette@skole.example";
assert.equal(invoke("apiTeacherData").count,2,"Lærerens læseadgang skal fortsætte efter jul");
console.log("Apps Script sikkerhedstest: bekræftet skolelogin, lærerrettigheder, elevadskillelse, private skrivebesvarelser, feedback, dubletkontrol, formelbeskyttelse og lukning 29/12 bestået.");
