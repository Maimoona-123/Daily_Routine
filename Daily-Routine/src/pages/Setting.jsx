// src/pages/SettingsPage.jsx
import { useState } from "react";

const THEMES = [
  {id:"dark",    label:"Dark",    desc:"Default dark theme",    preview:"#0c0c0e"},
  {id:"dim",     label:"Dim",     desc:"Softer dark tone",      preview:"#1a1a2e"},
  {id:"midnight",label:"Midnight",desc:"Deep blue dark",        preview:"#0d1117"},
];

const ACCENT_COLORS = [
  {id:"sage",   color:"#a8c5b5", label:"Sage Green"},
  {id:"gold",   color:"#c9b99a", label:"Warm Gold"},
  {id:"sky",    color:"#93c5fd", label:"Sky Blue"},
  {id:"rose",   color:"#f9a8d4", label:"Rose Pink"},
  {id:"mint",   color:"#86efac", label:"Mint"},
  {id:"violet", color:"#d8b4fe", label:"Violet"},
];

const NOTIF_OPTIONS = [
  {id:"water",   label:"Water reminders",     desc:"Remind me to drink water every 2 hours"},
  {id:"habits",  label:"Daily habit reminder", desc:"Morning reminder to check habits"},
  {id:"journal", label:"Journal prompt",       desc:"Evening writing prompt"},
  {id:"sleep",   label:"Sleep reminder",       desc:"Bedtime reminder"},
  {id:"focus",   label:"Focus session end",    desc:"Notify when timer completes"},
];

export default function SettingsPage(){
  const [notifs,    setNotifs]    = useState({water:true,habits:true,journal:true,sleep:false,focus:true});
  const [accent,    setAccent]    = useState(localStorage.getItem("ro_accent")||"sage");
  const [sounds,    setSounds]    = useState(true);
  const [compact,   setCompact]   = useState(false);
  const [autoBreak, setAutoBreak] = useState(false);
  const [weekStart, setWeekStart] = useState("monday");
  const [saved,     setSaved]     = useState(false);
  const [clearing,  setClearing]  = useState(false);
  const [section,   setSection]   = useState("general");

  function save(){
    localStorage.setItem("ro_accent", accent);
    setSaved(true); setTimeout(()=>setSaved(false),2500);
  }

  function clearData(){
    if(!window.confirm("This will delete all your local data (habits, mood logs, water, sleep). Journal and Goals (server) are not affected. Continue?")) return;
    setClearing(true);
    const keep=["token","user","ro_accent","ro_avatar_color"];
    Object.keys(localStorage).forEach(k=>{ if(!keep.includes(k)) localStorage.removeItem(k); });
    setTimeout(()=>setClearing(false),1000);
  }

  const Toggle = ({on,onChange})=>(
    <button onClick={onChange} style={{width:42,height:24,borderRadius:12,border:"none",background:on?"#a8c5b5":"rgba(255,255,255,.1)",cursor:"pointer",position:"relative",transition:"background .25s",flexShrink:0}}>
      <span style={{position:"absolute",top:3,left:on?21:3,width:18,height:18,borderRadius:"50%",background:"#fff",transition:"left .25s",display:"block",boxShadow:"0 1px 4px rgba(0,0,0,.3)"}}/>
    </button>
  );

  const Row = ({label,desc,right,danger})=>(
    <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"14px 18px",background:"#16161a",border:"1px solid rgba(255,255,255,.07)",borderRadius:11,marginBottom:6,gap:12}}>
      <div>
        <div style={{fontSize:".88rem",color:danger?"#f87171":"#edecea",marginBottom:2}}>{label}</div>
        {desc&&<div style={{fontSize:".72rem",color:"rgba(237,236,234,.32)"}}>{desc}</div>}
      </div>
      {right}
    </div>
  );

  return(
    <div className="sp-wrap">
      <style>{`
        @keyframes spIn { from{opacity:0;transform:translateY(14px)} to{opacity:1;transform:translateY(0)} }
        .sp-wrap { height:100%; overflow-y:auto; overflow-x:hidden; scrollbar-width:thin; scrollbar-color:rgba(255,255,255,.07) transparent; }
        .sp-wrap::-webkit-scrollbar { width:3px; }
        .sp-wrap::-webkit-scrollbar-thumb { background:rgba(255,255,255,.08); border-radius:3px; }
        .sp-root { padding:32px 44px 80px; max-width:720px; font-family:'DM Sans',sans-serif; animation:spIn .5s ease both; }
        .sp-h1  { font-family:'Playfair Display',serif; font-size:clamp(1.8rem,3.5vw,2.4rem); font-weight:400; color:#edecea; margin-bottom:6px; }
        .sp-h1 em { font-style:italic; color:#a8c5b5; }
        .sp-sub { font-size:.8rem; color:rgba(237,236,234,.32); margin-bottom:28px; }
        .sp-nav { display:flex; gap:4px; background:rgba(255,255,255,.04); border:1px solid rgba(255,255,255,.08); border-radius:12px; padding:4px; margin-bottom:24px; }
        .sp-navbtn { flex:1; padding:9px; border-radius:9px; border:none; background:transparent; cursor:pointer; font-family:'DM Sans',sans-serif; font-size:.8rem; color:rgba(237,236,234,.45); transition:all .2s; }
        .sp-navbtn.on { background:#16161a; color:#edecea; border:1px solid rgba(255,255,255,.1); font-weight:500; }
        .sp-section-title { font-size:.62rem; letter-spacing:.16em; text-transform:uppercase; color:rgba(237,236,234,.26); margin-bottom:10px; margin-top:6px; }
        .sp-msg { padding:10px 16px; border-radius:9px; font-size:.82rem; color:#86efac; background:rgba(134,239,172,.1); border:1px solid rgba(134,239,172,.25); margin-bottom:14px; }
        .sp-save { padding:11px 28px; border-radius:10px; border:none; background:#a8c5b5; color:#0c0c0e; font-family:'DM Sans',sans-serif; font-size:.88rem; font-weight:500; cursor:pointer; transition:all .2s; margin-top:20px; }
        .sp-save:hover { filter:brightness(1.08); transform:translateY(-1px); }
        .sp-danger-btn { padding:10px 20px; border-radius:9px; border:1px solid rgba(248,113,113,.28); background:transparent; color:rgba(248,113,113,.7); font-family:'DM Sans',sans-serif; font-size:.82rem; cursor:pointer; transition:all .2s; }
        .sp-danger-btn:hover { background:rgba(248,113,113,.1); color:#f87171; }
        @media(max-width:640px){ .sp-root{padding:20px 18px 80px;} }
      `}</style>

      <div className="sp-root">
        <h1 className="sp-h1"><em>Preferences</em></h1>
        <p className="sp-sub">Customize your RoutineOS experience</p>

        <div className="sp-nav">
          {["general","notifications","data"].map(s=>(
            <button key={s} className={`sp-navbtn${section===s?" on":""}`} onClick={()=>setSection(s)}>
              {s==="general"?"⚙️ General":s==="notifications"?"🔔 Notifications":"💾 Data"}
            </button>
          ))}
        </div>

        {saved&&<div className="sp-msg">✓ Settings saved!</div>}

        {/* GENERAL */}
        {section==="general"&&(
          <div>
            {/* Accent color */}
            <div className="sp-section-title">Accent color</div>
            <div style={{background:"#16161a",border:"1px solid rgba(255,255,255,.07)",borderRadius:13,padding:"18px 20px",marginBottom:8}}>
              <div style={{display:"flex",gap:10,flexWrap:"wrap"}}>
                {ACCENT_COLORS.map(c=>(
                  <button key={c.id} onClick={()=>setAccent(c.id)}
                    style={{display:"flex",flexDirection:"column",alignItems:"center",gap:6,padding:"10px 14px",borderRadius:10,border:`1px solid ${accent===c.id?c.color+"66":"rgba(255,255,255,.09)"}`,background:accent===c.id?c.color+"14":"transparent",cursor:"pointer",transition:"all .2s"}}>
                    <div style={{width:24,height:24,borderRadius:"50%",background:c.color,boxShadow:accent===c.id?`0 0 12px ${c.color}88`:"none"}}/>
                    <span style={{fontSize:".65rem",color:accent===c.id?c.color:"rgba(237,236,234,.4)",fontFamily:"'DM Sans',sans-serif"}}>{c.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="sp-section-title" style={{marginTop:20}}>App behavior</div>
            <Row label="Sound effects" desc="Play sounds for timer, completion events" right={<Toggle on={sounds} onChange={()=>setSounds(s=>!s)}/>}/>
            <Row label="Compact mode" desc="Reduce padding and spacing throughout the app" right={<Toggle on={compact} onChange={()=>setCompact(c=>!c)}/>}/>
            <Row label="Auto-start breaks" desc="Automatically begin break after focus session" right={<Toggle on={autoBreak} onChange={()=>setAutoBreak(a=>!a)}/>}/>

            <div className="sp-section-title" style={{marginTop:20}}>Week settings</div>
            <div style={{background:"#16161a",border:"1px solid rgba(255,255,255,.07)",borderRadius:11,padding:"14px 18px",marginBottom:6}}>
              <div style={{fontSize:".88rem",color:"#edecea",marginBottom:8}}>Week starts on</div>
              <div style={{display:"flex",gap:6}}>
                {["monday","sunday"].map(d=>(
                  <button key={d} onClick={()=>setWeekStart(d)}
                    style={{flex:1,padding:"8px",borderRadius:8,border:`1px solid ${weekStart===d?"rgba(168,197,181,.4)":"rgba(255,255,255,.1)"}`,background:weekStart===d?"rgba(168,197,181,.1)":"transparent",color:weekStart===d?"#a8c5b5":"rgba(237,236,234,.45)",fontFamily:"'DM Sans',sans-serif",fontSize:".82rem",cursor:"pointer",transition:"all .2s",textTransform:"capitalize"}}>
                    {d}
                  </button>
                ))}
              </div>
            </div>

            <button className="sp-save" onClick={save}>Save preferences</button>
          </div>
        )}

        {/* NOTIFICATIONS */}
        {section==="notifications"&&(
          <div>
            <div style={{padding:"12px 16px",background:"rgba(168,197,181,.06)",border:"1px solid rgba(168,197,181,.15)",borderRadius:11,marginBottom:16,fontSize:".78rem",color:"rgba(237,236,234,.5)"}}>
              🔔 Enable browser notifications to get reminders. Make sure notifications are allowed for this site.
            </div>
            <div className="sp-section-title">Reminder types</div>
            {NOTIF_OPTIONS.map(n=>(
              <Row key={n.id} label={n.label} desc={n.desc}
                right={<Toggle on={notifs[n.id]} onChange={()=>setNotifs(p=>({...p,[n.id]:!p[n.id]}))}/>}/>
            ))}
            <button className="sp-save" onClick={()=>{
              if(Notification.permission==="default") Notification.requestPermission();
              save();
            }}>Save & enable notifications</button>
          </div>
        )}

        {/* DATA */}
        {section==="data"&&(
          <div>
            <div className="sp-section-title">Export</div>
            <Row label="Export all data" desc="Download habits, mood logs, sleep, water as JSON"
              right={
                <button onClick={()=>{
                  const data={habits:localStorage.getItem("ro_habits_v5"),mood:localStorage.getItem("ro_mood_v1"),water:localStorage.getItem("ro_water_v2"),sleep:localStorage.getItem("ro_sleep_v1"),focus:localStorage.getItem("ro_focus_log")};
                  const blob=new Blob([JSON.stringify(data,null,2)],{type:"application/json"});
                  const url=URL.createObjectURL(blob);
                  const a=document.createElement("a"); a.href=url; a.download="routineos-export.json"; a.click();
                }}
                style={{padding:"7px 16px",borderRadius:8,border:"1px solid rgba(255,255,255,.12)",background:"transparent",color:"rgba(237,236,234,.55)",fontFamily:"'DM Sans',sans-serif",fontSize:".78rem",cursor:"pointer",transition:"all .2s",whiteSpace:"nowrap"}}>
                  Export JSON
                </button>
              }/>

            <div className="sp-section-title" style={{marginTop:20}}>Danger zone</div>
            <div style={{background:"rgba(248,113,113,.05)",border:"1px solid rgba(248,113,113,.15)",borderRadius:13,padding:"18px 20px"}}>
              <div style={{fontSize:".88rem",color:"#f87171",marginBottom:4}}>Clear local data</div>
              <div style={{fontSize:".78rem",color:"rgba(237,236,234,.4)",marginBottom:14,lineHeight:1.6}}>
                Removes habits, mood logs, water, sleep and focus data from this browser. Your journal and goals (saved on server) will not be affected.
              </div>
              <button className="sp-danger-btn" onClick={clearData} disabled={clearing}>
                {clearing?"Clearing...":"Clear local data"}
              </button>
            </div>

            <div style={{marginTop:12,background:"rgba(248,113,113,.04)",border:"1px solid rgba(248,113,113,.12)",borderRadius:13,padding:"18px 20px"}}>
              <div style={{fontSize:".88rem",color:"#f87171",marginBottom:4}}>Delete account</div>
              <div style={{fontSize:".78rem",color:"rgba(237,236,234,.4)",marginBottom:14,lineHeight:1.6}}>
                Permanently deletes your account and all server data. This cannot be undone.
              </div>
              <button className="sp-danger-btn">Delete my account</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}