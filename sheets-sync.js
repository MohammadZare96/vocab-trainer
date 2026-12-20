/* Optional Google Sheets sync. The Apps Script endpoint should execute as the
   owner and require Google sign-in; the browser never receives a service credential. */
(() => {
  const ENDPOINT = window.VOCAB_SHEETS_ENDPOINT || "";
  const LOCAL_KEY = "essential3-fa-7day-v1";
  const ID_KEY = "vocab-trainer-sync-id";
  const syncId = () => { let id=localStorage.getItem(ID_KEY); if(!id){ id=crypto.randomUUID?.() || ("id-"+Date.now()+"-"+Math.random().toString(36).slice(2)); localStorage.setItem(ID_KEY,id); } return id; };
  let lastUploaded = "";
  const configured=()=>/^https:\/\/script\.google\.com\/macros\/s\//.test(ENDPOINT);
  const state=()=>{try{return JSON.parse(localStorage.getItem(LOCAL_KEY)||"null")}catch{return null}};
  const msg=t=>{if(typeof window.notify==="function")window.notify(t);else alert(t)};
  async function request(method,body){if(!configured())return null;const url=method==="GET"?ENDPOINT+"?syncId="+encodeURIComponent(syncId())+"&deckId=essential-words-3":ENDPOINT;const r=await fetch(url,{method,headers:{"Content-Type":"text/plain;charset=utf-8"},body:body?JSON.stringify(body):undefined,redirect:"follow"});if(!r.ok)throw Error("HTTP "+r.status);return r.json()}
  async function upload(silent=false){const s=state();if(!configured()||!s)return false;try{const r=await request("POST",{deckId:"essential-words-3",state:s});if(r?.ok){lastUploaded=JSON.stringify(s);if(!silent)msg("پیشرفت روی Google Sheets ذخیره شد ✓");return true}throw Error(r?.error||"unknown")}catch(e){if(!silent)msg("ذخیرهٔ ابری انجام نشد: "+e.message);return false}}
  async function download(){if(!configured())return false;try{const r=await request("GET");if(!r?.state){msg("هنوز پشتیبان ابری برای این حساب وجود ندارد.");return false}if(confirm("پیشرفت فعلی با نسخهٔ Google Sheets جایگزین شود؟")){localStorage.setItem(LOCAL_KEY,JSON.stringify(r.state));location.reload()}return true}catch(e){msg("بازیابی ابری انجام نشد: "+e.message);return false}}
  function login(){if(!configured()){msg("ابتدا آدرس Google Apps Script را در sheets-config.js وارد کن.");return}window.open(ENDPOINT,"_blank","noopener")}
  function render(){let box=document.getElementById("cloudSyncBox");if(!box){box=document.createElement("section");box.id="cloudSyncBox";box.className="panel";document.querySelector("#app")?.prepend(box)}if(!configured()){box.innerHTML="<h2>ذخیره روی Google Sheets</h2><p>نسخهٔ فعلی آفلاین است. برای همگام‌سازی، Google Apps Script را طبق README تنظیم کن.</p>";return}box.innerHTML="<h2>ذخیره روی Google Sheets</h2><p>شناسهٔ همگام‌سازی روی همین مرورگر ساخته می‌شود؛ ورود Google لازم نیست. این شناسه را خصوصی نگه دار.</p><div class=\"actions\"><button class=\"btn primary\" id=\"sheetLogin\">ورود/بررسی Google</button><button class=\"btn secondary\" id=\"sheetUpload\">ذخیره روی سرور</button><button class=\"btn secondary\" id=\"sheetDownload\">بازیابی از سرور</button></div>";box.querySelector("#sheetUpload").onclick=()=>upload();box.querySelector("#sheetDownload").onclick=download}
  let wasSettings=false;const obs=new MutationObserver(()=>{const on=!!document.querySelector("#nav")?.querySelector('[data-nav="settings"]')?.classList.contains("active");if(on&&!wasSettings)render();wasSettings=on});obs.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:["class"]});
  window.VocabCloudSync={upload,download,configured};if(configured())setInterval(async()=>{const s=state();if(s&&JSON.stringify(s)!==lastUploaded)await upload(true)},10000);
})();