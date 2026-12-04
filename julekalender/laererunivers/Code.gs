/**
 * METTES LÆRERUNIVERS – privat Google Workspace / Apps Script.
 * Elevdata må ALDRIG gemmes i GitHub, på et offentligt Sheet eller i ScriptProperties.
 * Opsæt i Apps Script (projekt under skolens konto):
 *   SHEET_ID: ID for en PRIVAT Google Sheet ejet af skolen
 *   SCHOOL_DOMAIN: skolens godkendte Google Workspace-domæne, fx skole.example
 *   TEACHER_EMAILS: kommaadskilte, autoriserede skolemailadresser
 *
 * Udgiv som Web app: Execute as "Me", Who has access "Within <school organization>".
 * Bekræft, at Session.getActiveUser().getEmail() returnerer elevens skolemail.
 * Hvis identitet er tom, afvises afleveringen af sikkerhedshensyn.
 */
const CONFIG = Object.freeze({
  sheet: 'Afleveringer',
  timezone: 'Europe/Copenhagen',
  lastSubmissionDate: '2026-12-28',
  allowedTypes: ['write','choice','type','order','match','sort'],
  headers: ['Id','Modtaget','Elev (skolemail)','Låge','Kapitel','Fagligt område',
    'Opgavetype','Opgavetekst','Elevbesvarelse','Forsøg','Status','Feedback',
    'Gennemgået af','Gennemgået den']
});
function getSettings_() {
  const prop = PropertiesService.getScriptProperties();
  const id = (prop.getProperty('SHEET_ID')||'').trim();
  const domain = (prop.getProperty('SCHOOL_DOMAIN')||'').trim().toLowerCase().replace(/^@/,'');
  const teachers = (prop.getProperty('TEACHER_EMAILS')||'')
    .toLowerCase().split(',').map(s=>s.trim()).filter(Boolean);
  if (!id || !/^[a-z0-9.-]+\.[a-z]{2,}$/.test(domain) || !teachers.length) {
    throw new Error('Læreruniverset er ikke konfigureret med SHEET_ID, SCHOOL_DOMAIN og TEACHER_EMAILS.');
  }
  return {id,domain,teachers};
}
function activeStudent_() {
  const cfg = getSettings_();
  const email = String(Session.getActiveUser().getEmail()||'').trim().toLowerCase();
  if (!email || !email.endsWith('@'+cfg.domain) || email.split('@').length!==2) {
    throw new Error('Log ind med skolens Google-konto. Din identitet kunne ikke bekræftes, så intet er afleveret.');
  }
  return email;
}
function teacher_() {
  const email=activeStudent_();
  if (!getSettings_().teachers.includes(email)) {
    throw new Error('Kun Mette og udtrykkeligt godkendte lærere kan se klassens afleveringer.');
  }
  return email;
}
function spreadsheet_() {
  return SpreadsheetApp.openById(getSettings_().id);
}
function getSheet_() {
  const s=spreadsheet_().getSheetByName(CONFIG.sheet);
  if (!s) throw new Error('Fanen Afleveringer mangler. Projektets ejer skal køre setupTeacherUniverse() først.');
  const header=s.getRange(1,1,1,CONFIG.headers.length).getValues()[0];
  if (header.join('|')!==CONFIG.headers.join('|')) throw new Error('Arkets kolonner er ændret. Kontakt skolens administrator.');
  return s;
}
/* Kør denne funktion EN GANG i Apps Script-editoren som projektets ejer. */
function setupTeacherUniverse() {
  const cfg=getSettings_(),who=activeStudent_();
  if(!cfg.teachers.includes(who))throw new Error('Kun en godkendt lærer kan oprette læreruniverset.');
  const ss=spreadsheet_();
  let sheet=ss.getSheetByName(CONFIG.sheet);
  if(!sheet) sheet=ss.insertSheet(CONFIG.sheet);
  if(sheet.getLastRow()===0) {
    sheet.appendRow(CONFIG.headers);
    sheet.setFrozenRows(1);
    sheet.getRange(1,1,1,CONFIG.headers.length).setFontWeight('bold').setBackground('#e9f4f0');
    sheet.getRange('I:I').setWrap(true);
  } else if (sheet.getRange(1,1,1,CONFIG.headers.length).getValues()[0].join('|')!==CONFIG.headers.join('|')) {
    throw new Error('Arket indeholder allerede andre data. Brug et tomt ark.');
  }
  return 'Klar. ' + ss.getUrl();
}
function doGet(e) {
  const view=(e && e.parameter && e.parameter.view)||'student';
  if(view==='teacher') {
    try {teacher_();} catch(err) {
      return HtmlService.createHtmlOutput('<!doctype html><meta charset="utf-8"><h1>Adgang nægtet</h1><p>Du skal være en godkendt lærer på skolens Google Workspace.</p>')
        .setTitle('Mettes lærerunivers – adgang nægtet');
    }
    return HtmlService.createHtmlOutputFromFile('Teacher').setTitle('Mettes lærerunivers · 5.D');
  }
  return HtmlService.createHtmlOutputFromFile('Student').setTitle('Aflever til Mette · 5.D');
}
function safeText_(value,max) {
  const text=String(value==null?'':value).replace(/\u0000/g,'').trim();
  if(text.length>max)throw new Error('Teksten er for lang ('+max+' tegn er maksimum).');
  return text;
}
function sheetSafe_(value) {
  const text=String(value==null?'':value);
  return /^[\s]*[=+\-@]/.test(text) ? "'"+text : text;
}
function validatePacket_(o) {
  if(!o || typeof o!=='object' || Array.isArray(o))throw new Error('Afleveringen er ugyldig.');
  const day=Number(o.day);
  if(!Number.isInteger(day)||day<1||day>24)throw new Error('Forkert lågenummer.');
  const type=safeText_(o.type,20);
  if(!CONFIG.allowedTypes.includes(type))throw new Error('Denne opgavetype kan ikke afleveres.');
  const chapter=safeText_(o.chapter,140);
  const skill=safeText_(o.skill,140);
  const prompt=safeText_(o.prompt,900);
  const answer=safeText_(o.answer,10000);
  const attempt=Number(o.attempts);
  if(!chapter || !skill || !prompt || !answer)throw new Error('Besvarelsen mangler indhold.');
  if(!Number.isInteger(attempt)||attempt<1||attempt>500)throw new Error('Antallet af forsøg er ugyldigt.');
  const key=safeText_(o.key,100);
  if(!/^[a-zA-Z0-9_-]{12,100}$/.test(key))throw new Error('Afleveringsnøglen er ugyldig.');
  return {day,type,chapter,skill,prompt,answer,attempt,key};
}
function studentOpen_() {
  return Utilities.formatDate(new Date(),CONFIG.timezone,'yyyy-MM-dd')<=CONFIG.lastSubmissionDate;
}
function rowAsObject_(row) {
  return {id:String(row[0]),received:String(row[1]),student:String(row[2]),day:Number(row[3]),
    chapter:String(row[4]),skill:String(row[5]),type:String(row[6]),prompt:String(row[7]),
    answer:String(row[8]),attempts:Number(row[9]),status:String(row[10]),
    feedback:String(row[11]||''),reviewer:String(row[12]||''),reviewedAt:String(row[13]||'')};
}
function apiSubmit(packet) {
  const email=activeStudent_();
  if(!studentOpen_())throw new Error('Afleveringsperioden sluttede 28. december 2026. Din tekst blev ikke sendt.');
  const p=validatePacket_(packet);
  const lock=LockService.getScriptLock();
  lock.waitLock(20000);
  try{
    const sh=getSheet_(),rows=sh.getLastRow();
    // Idempotens: dobbeltklik eller gentaget opkald opretter ikke endnu en aflevering.
    const recent=Math.max(2,rows-1500);
    if(rows>=recent) {
      const current=sh.getRange(recent,1,rows-recent+1,3).getValues();
      const existing=current.find(row=>String(row[0])===p.key && String(row[2])===email);
      if(existing)return {saved:true,duplicate:true,id:p.key,received:String(existing[1]),student:email};
    }
    const now=Utilities.formatDate(new Date(),CONFIG.timezone,"yyyy-MM-dd HH:mm:ss");
    sh.appendRow([p.key,now,email,p.day,sheetSafe_(p.chapter),sheetSafe_(p.skill),p.type,
      sheetSafe_(p.prompt),sheetSafe_(p.answer),p.attempt,'Ny','','','']);
    SpreadsheetApp.flush();
    return {saved:true,duplicate:false,id:p.key,received:now,student:email};
  }finally{lock.releaseLock();}
}
function apiMySubmissions() {
  const email=activeStudent_(),sh=getSheet_(),last=sh.getLastRow();
  if(last<2)return [];
  return sh.getRange(2,1,last-1,CONFIG.headers.length).getValues()
    .filter(r=>String(r[2]).toLowerCase()===email)
    .map(rowAsObject_).map(r=>({id:r.id,received:r.received,day:r.day,skill:r.skill,
      answer:r.answer,status:r.status,feedback:r.feedback})).reverse().slice(0,100);
}
function apiTeacherData() {
  teacher_();
  const sh=getSheet_(),last=sh.getLastRow();
  if(last<2)return {records:[],count:0};
  // Begræns mængden, hvis kalenderen bruges mere end ét skoleår.
  const first=Math.max(2,last-1999);
  return {records:sh.getRange(first,1,last-first+1,CONFIG.headers.length).getValues()
    .map(rowAsObject_).reverse(),count:last-1};
}
function apiTeacherFeedback(id,message,status) {
  const reviewer=teacher_();
  const key=safeText_(id,100);
  const feedback=safeText_(message,3000);
  if(!['Ny','Læst','Feedback givet'].includes(status))throw new Error('Ukendt status.');
  const sh=getSheet_(),n=sh.getLastRow();
  if(n<2)throw new Error('Ingen afleveringer.');
  const cells=sh.getRange(2,1,n-1,1).getValues();
  const index=cells.findIndex(row=>String(row[0])===key);
  if(index<0)throw new Error('Afleveringen findes ikke.');
  const row=index+2;
  const when=Utilities.formatDate(new Date(),CONFIG.timezone,'yyyy-MM-dd HH:mm:ss');
  sh.getRange(row,11,1,4).setValues([[status,sheetSafe_(feedback),reviewer,when]]);
  SpreadsheetApp.flush();
  return {saved:true,status,reviewer,when};
}
