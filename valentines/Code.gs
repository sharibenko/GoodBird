const EVENT = "valentines-doubles-2027";
function reply_(data) {
  return ContentService.createTextOutput(JSON.stringify({event:EVENT,...data})).setMimeType(ContentService.MimeType.JSON);
}
function sheet_() {
  const id = PropertiesService.getScriptProperties().getProperty("SPREADSHEET_ID");
  return SpreadsheetApp.openById(id).getSheetByName("Valentines2027");
}
function read_(sheet) {
  const raw = sheet.getRange("A2").getValue();
  return raw ? JSON.parse(raw) : {revision:0,teams:[]};
}
function doGet() {
  try { return reply_({ok:true,state:read_(sheet_())}); }
  catch { return reply_({ok:false,error:"Could not load the Valentine’s scores."}); }
}
function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    const body = JSON.parse(e.postData.contents);
    const pin = PropertiesService.getScriptProperties().getProperty("ADMIN_PIN");
    if (!pin || body.pin !== pin || body.event !== EVENT) return reply_({ok:false,error:"Check the event PIN and connection."});
    lock.waitLock(10000);
    const sheet = sheet_();
    const state = read_(sheet);
    if (state.revision !== body.revision) return reply_({ok:false,error:"Scores changed. Review the latest scores and try again."});
    const {id,name,score} = body.team;
    if (typeof id !== "string" || !/^[a-z0-9-]{1,64}$/i.test(id) || typeof name !== "string" || !name.trim() || name.length>90 ||
        (score !== null && (!Number.isInteger(score) || score<1 || score>999))) return reply_({ok:false,error:"Invalid team or total."});
    const teams = state.teams.filter(t=>t.id!==id);
    if (!body.remove) {
      if (teams.some(t=>t.name.toLowerCase()===name.trim().toLowerCase())) return reply_({ok:false,error:"Team already exists."});
      teams.unshift({id,name:name.trim(),score});
    }
    const next = {revision:state.revision+1,teams};
    sheet.getRange("A2").setValue(JSON.stringify(next));
    SpreadsheetApp.flush();
    return reply_({ok:true,state:next});
  } catch { return reply_({ok:false,error:"Could not save. Check the latest scores before retrying."}); }
  finally { if (lock.hasLock()) lock.releaseLock(); }
}
