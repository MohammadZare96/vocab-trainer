const SHEET_NAME = 'states';
function sheet_() {
  const id = PropertiesService.getScriptProperties().getProperty('SHEET_ID');
  if (!id) throw new Error('Set Script property SHEET_ID first');
  const ss = SpreadsheetApp.openById(id);
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) { sh = ss.insertSheet(SHEET_NAME); sh.appendRow(['email','deckId','stateJson','updatedAt']); }
  return sh;
}
function syncId_(e) { const id = e.parameter?.syncId || JSON.parse(e.postData?.contents || '{}').syncId; if (!id || id.length < 12 || id.length > 120) throw new Error('Invalid sync ID'); return id; }
function email_() {
  const e = Session.getActiveUser().getEmail();
  if (!e) throw new Error('Google sign-in is required');
  return e.toLowerCase();
}
function doGet() {
  try {
    const sh=sheet_(), email=email_(), rows=sh.getDataRange().getValues();
    for (let i=1;i<rows.length;i++) if (rows[i][0]===id && rows[i][1]==='essential-words-3')
      return json_({ok:true,state:JSON.parse(rows[i][2])});
    return json_({ok:true,state:null});
  } catch(e) { return json_({ok:false,error:String(e.message||e)}); }
}
function doPost(e) {
  try {
    const body=JSON.parse(e.postData.contents), id=syncId_(e), sh=sheet_();
    if (body.deckId!=='essential-words-3' || !body.state) throw new Error('Invalid deck/state');
    const rows=sh.getDataRange().getValues(), now=new Date().toISOString();
    for (let i=1;i<rows.length;i++) if (rows[i][0]===email && rows[i][1]===body.deckId) {
      sh.getRange(i+1,3,1,2).setValues([[JSON.stringify(body.state),now]]);
      return json_({ok:true});
    }
    sh.appendRow([id,body.deckId,JSON.stringify(body.state),now]);
    return json_({ok:true});
  } catch(e) { return json_({ok:false,error:String(e.message||e)}); }
}
function json_(x) { return ContentService.createTextOutput(JSON.stringify(x)).setMimeType(ContentService.MimeType.JSON); }
