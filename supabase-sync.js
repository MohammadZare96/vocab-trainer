/* Optional cloud sync for Vocab Trainer.
   Configure SUPABASE_URL and SUPABASE_ANON_KEY below after creating a Supabase project.
   Offline/localStorage mode remains the default when these are blank. */
(() => {
  const SUPABASE_URL = window.VOCAB_SUPABASE_URL || "";
  const SUPABASE_ANON_KEY = window.VOCAB_SUPABASE_ANON_KEY || "";
  const LOCAL_KEY = "essential3-fa-7day-v1";
  let client = null, lastUploaded = "";
  const configured = () => !!(SUPABASE_URL && SUPABASE_ANON_KEY && window.supabase?.createClient);
  const state = () => { try { return JSON.parse(localStorage.getItem(LOCAL_KEY)||"null"); } catch { return null; } };
  const msg = (text) => { if (typeof window.notify === "function") window.notify(text); else alert(text); };
  async function ensureClient(){ if (!configured()) return null; if (!client) client=window.supabase.createClient(SUPABASE_URL,SUPABASE_ANON_KEY); return client; }
  async function user(){ const c=await ensureClient(); if(!c) return null; const r=await c.auth.getUser(); return r.data?.user||null; }
  async function upload(silent=false){
    const c=await ensureClient(), u=await user(), s=state(); if(!c||!u||!s) return false;
    const payload={user_id:u.id,deck_id:"essential-words-3",state:s,updated_at:new Date().toISOString()};
    const r=await c.from("vocab_states").upsert(payload,{onConflict:"user_id,deck_id"});
    if(r.error){ if(!silent) msg("ذخیرهٔ ابری انجام نشد: "+r.error.message); return false; }
    lastUploaded=JSON.stringify(s); if(!silent) msg("پیشرفت روی سرور ذخیره شد ✓"); return true;
  }
  async function download(silent=false){
    const c=await ensureClient(), u=await user(); if(!c||!u) return false;
    const r=await c.from("vocab_states").select("state").eq("user_id",u.id).eq("deck_id","essential-words-3").maybeSingle();
    if(r.error){ if(!silent) msg("بازیابی ابری انجام نشد: "+r.error.message); return false; }
    if(!r.data?.state) return false;
    if(confirm("پیشرفت فعلی با نسخهٔ ذخیره‌شده روی سرور جایگزین شود؟")){
      localStorage.setItem(LOCAL_KEY,JSON.stringify(r.data.state)); location.reload();
    }
    return true;
  }
  async function login(){
    const c=await ensureClient(); if(!c){msg("برای فعال‌کردن همگام‌سازی، تنظیمات Supabase در کد وارد نشده است."); return;}
    const r=await c.auth.signInWithOAuth({provider:"google",options:{redirectTo:location.origin+location.pathname}});
    if(r.error) msg("ورود با Google انجام نشد: "+r.error.message);
  }
  async function logout(){ const c=await ensureClient(); if(c){await c.auth.signOut(); msg("از حساب خارج شد."); renderCloud();} }
  async function renderCloud(){
    let box=document.getElementById("cloudSyncBox"); if(!box){box=document.createElement("section");box.id="cloudSyncBox";box.className="panel"; document.querySelector("#app")?.prepend(box);}
    if(!configured()){box.innerHTML="<h2>همگام‌سازی ابری</h2><p>نسخهٔ فعلی به‌صورت آفلاین روی همین مرورگر کار می‌کند. برای Google login و همگام‌سازی بین دستگاه‌ها، تنظیمات Supabase را اضافه کن.</p>";return;}
    const u=await user();
    box.innerHTML=u?("<h2>همگام‌سازی ابری</h2><p>وارد شده: "+(u.email||"Google user")+"</p><div class=\"actions\"><button class=\"btn primary\" id=\"cloudUpload\">ذخیره روی سرور</button><button class=\"btn secondary\" id=\"cloudDownload\">بازیابی از سرور</button><button class=\"btn ghost\" id=\"cloudLogout\">خروج</button></div>"):("<h2>همگام‌سازی ابری</h2><p>با Google وارد شو تا پیشرفتت بین گوشی و کامپیوتر همگام شود.</p><button class=\"btn primary\" id=\"cloudLogin\">ورود با Google</button>");
    box.querySelector("#cloudLogin")?.addEventListener("click",login); box.querySelector("#cloudUpload")?.addEventListener("click",()=>upload()); box.querySelector("#cloudDownload")?.addEventListener("click",()=>download()); box.querySelector("#cloudLogout")?.addEventListener("click",logout);
  }
  async function boot(){
    if(!configured()) return;
    const c=await ensureClient(); c?.auth.onAuthStateChange((_e)=>renderCloud());
    const u=await user(); if(u){ const s=state(), key=JSON.stringify(s); if(key!==lastUploaded) await upload(true); }
    setInterval(async()=>{ const u=await user(), s=state(); if(u&&s){const k=JSON.stringify(s); if(k!==lastUploaded) await upload(true);}},5000);
  }
  let lastSettings=false;
  const obs=new MutationObserver(()=>{ const on=!!document.querySelector("#nav")?.querySelector('[data-nav="settings"]')?.classList.contains("active"); if(on&&!lastSettings) renderCloud(); lastSettings=on; });
  obs.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:["class"]});
  window.VocabCloudSync={login,logout,upload,download,configured};
  boot();
})();