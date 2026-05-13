// src/pages/ProfilePage.jsx
import { useState, useEffect } from "react";

const BASE = "http://localhost:5000/api/profile";
const hdrs = (ct=true) => ({ ...(ct?{"Content-Type":"application/json"}:{}), Authorization:`Bearer ${localStorage.getItem("token")}` });

const AVATAR_COLORS = ["#a8c5b5","#c9b99a","#93c5fd","#f9a8d4","#86efac","#fcd34d","#f87171","#d8b4fe","#fb923c","#34d399"];
const BADGES = [
  {id:"streak7",   emoji:"🔥", label:"7-Day Warrior",    desc:"7 day streak"},
  {id:"writer",    emoji:"✍️",  label:"Thought Keeper",   desc:"10+ journal entries"},
  {id:"hydrated",  emoji:"💧", label:"Hydration Hero",   desc:"Hit water goal 5 days"},
  {id:"sleep8",    emoji:"😴", label:"Sleep Champion",   desc:"8h sleep 3 nights"},
  {id:"goalsetter",emoji:"🎯", label:"Goal Setter",      desc:"Created 3+ goals"},
  {id:"habitual",  emoji:"⚡", label:"Habit Machine",    desc:"50+ habit check-ins"},
];

export default function ProfilePage({ user: propUser }){
  const [user,     setUser]     = useState(propUser||JSON.parse(localStorage.getItem("user")||"{}"));
  const [form,     setForm]     = useState({ name:user?.name||"", bio:user?.bio||"", goal:user?.goal||"", avatarColor:user?.avatarColor||"#a8c5b5" });
  const [pwForm,   setPwForm]   = useState({ current:"", newPw:"", confirm:"" });
  const [avatar,   setAvatar]   = useState(user?.avatarColor||"#a8c5b5");
  const [tab,      setTab]      = useState("profile"); // profile | password | badges
  const [saving,   setSaving]   = useState(false);
  const [pwSaving, setPwSaving] = useState(false);
  const [msg,      setMsg]      = useState("");
  const [err,      setErr]      = useState("");

  // Load from backend
  useEffect(()=>{
    async function load(){
      try{
        const res=await fetch(`${BASE}/me`,{headers:hdrs(false)});
        if(!res.ok) return;
        const {user:u}=await res.json();
        setUser(u); setForm({name:u.name||"",bio:u.bio||"",goal:u.goal||"",avatarColor:u.avatarColor||"#a8c5b5"});
        setAvatar(u.avatarColor||"#a8c5b5");
      }catch{}
    }
    load();
  },[]);

  async function saveProfile(){
    setSaving(true); setMsg(""); setErr("");
    try{
      const res=await fetch(`${BASE}/update`,{method:"PATCH",headers:hdrs(),body:JSON.stringify({...form,avatarColor:avatar})});
      const data=await res.json();
      if(!res.ok) throw new Error(data.message);
      setUser(data.user);
      localStorage.setItem("user",JSON.stringify(data.user));
      localStorage.setItem("ro_avatar_color",avatar);
      setMsg("Profile saved successfully!");
      setTimeout(()=>setMsg(""),3000);
    }catch(e){ setErr(e.message); }
    finally{ setSaving(false); }
  }

  async function savePassword(){
    if(pwForm.newPw!==pwForm.confirm){ setErr("Passwords don't match"); return; }
    if(pwForm.newPw.length<6){ setErr("Password must be at least 6 characters"); return; }
    setPwSaving(true); setMsg(""); setErr("");
    try{
      const res=await fetch(`${BASE}/password`,{method:"PATCH",headers:hdrs(),body:JSON.stringify({currentPassword:pwForm.current,newPassword:pwForm.newPw})});
      const data=await res.json();
      if(!res.ok) throw new Error(data.message);
      setMsg("Password updated successfully!");
      setPwForm({current:"",newPw:"",confirm:""});
      setTimeout(()=>setMsg(""),3000);
    }catch(e){ setErr(e.message); }
    finally{ setPwSaving(false); }
  }

  const initial = (form.name||user?.name||"U")[0]?.toUpperCase()||"U";

  // Stats from localStorage
  const habits  = JSON.parse(localStorage.getItem("ro_habits_v5")||"[]");
  const journal = JSON.parse(localStorage.getItem("ro_journal_v2")||"[]");
  const goals   = JSON.parse(localStorage.getItem("ro_goals")||"[]");
  const focusLogs = JSON.parse(localStorage.getItem("ro_focus_log")||"[]");
  const totalFocusMins = focusLogs.reduce((s,l)=>s+l.mins,0);
  const totalCheckins  = habits.reduce((s,h)=>s+(h.dates?.length||0),0);

  const memberDays = user?.createdAt ? Math.floor((Date.now()-new Date(user.createdAt).getTime())/86400000) : 0;

  return(
    <div className="pp-wrap">
      <style>{`
        @keyframes ppIn { from{opacity:0;transform:translateY(14px)} to{opacity:1;transform:translateY(0)} }
        .pp-wrap { height:100%; overflow-y:auto; overflow-x:hidden; scrollbar-width:thin; scrollbar-color:rgba(255,255,255,.07) transparent; }
        .pp-wrap::-webkit-scrollbar { width:3px; }
        .pp-wrap::-webkit-scrollbar-thumb { background:rgba(255,255,255,.08); border-radius:3px; }
        .pp-root { padding:32px 44px 80px; max-width:820px; font-family:'DM Sans',sans-serif; animation:ppIn .5s ease both; }

        .pp-h1  { font-family:'Playfair Display',serif; font-size:clamp(1.8rem,3.5vw,2.4rem); font-weight:400; color:#edecea; margin-bottom:24px; }
        .pp-h1 em { font-style:italic; color:#c9b99a; }

        /* Avatar hero */
        .pp-hero { background:#16161a; border:1px solid rgba(255,255,255,.07); border-radius:18px; padding:28px; display:flex; align-items:center; gap:24px; margin-bottom:24px; }
        .pp-avatar { width:88px; height:88px; border-radius:22px; display:flex; align-items:center; justify-content:center; font-family:'Playfair Display',serif; font-size:2.4rem; color:#0c0c0e; font-weight:500; flex-shrink:0; transition:all .3s; }
        .pp-color-row { display:flex; gap:8px; flex-wrap:wrap; margin-top:10px; }
        .pp-color-btn { width:28px; height:28px; border-radius:50%; border:none; cursor:pointer; transition:outline .15s; }
        .pp-info-name { font-family:'Playfair Display',serif; font-size:1.4rem; color:#edecea; }
        .pp-info-email{ font-size:.8rem; color:rgba(237,236,234,.35); margin-top:3px; }
        .pp-info-since{ font-size:.72rem; color:rgba(237,236,234,.25); margin-top:4px; }

        /* Stats */
        .pp-stats { display:grid; grid-template-columns:repeat(4,1fr); gap:10px; margin-bottom:24px; }
        .pp-stat  { background:#16161a; border:1px solid rgba(255,255,255,.07); border-radius:12px; padding:14px 16px; }
        .pp-stat-val { font-family:'Playfair Display',serif; font-size:1.8rem; color:#edecea; line-height:1; }
        .pp-stat-lbl { font-size:.6rem; color:rgba(237,236,234,.3); margin-top:3px; text-transform:uppercase; letter-spacing:.05em; }

        /* Tabs */
        .pp-tabs { display:flex; gap:4px; background:rgba(255,255,255,.04); border:1px solid rgba(255,255,255,.08); border-radius:12px; padding:4px; margin-bottom:22px; }
        .pp-tab  { flex:1; padding:9px; border-radius:9px; border:none; background:transparent; cursor:pointer; font-family:'DM Sans',sans-serif; font-size:.82rem; color:rgba(237,236,234,.45); transition:all .2s; }
        .pp-tab.on { background:#16161a; color:#edecea; border:1px solid rgba(255,255,255,.1); font-weight:500; }

        /* Form */
        .pp-card { background:#16161a; border:1px solid rgba(255,255,255,.07); border-radius:14px; padding:24px 26px; }
        .pp-lbl  { display:block; font-size:.65rem; letter-spacing:.12em; text-transform:uppercase; color:rgba(237,236,234,.3); margin-bottom:7px; margin-top:16px; }
        .pp-lbl:first-child { margin-top:0; }
        .pp-inp  { width:100%; padding:10px 14px; border-radius:9px; background:rgba(255,255,255,.05); border:1px solid rgba(255,255,255,.1); color:#edecea; font-family:'DM Sans',sans-serif; font-size:.9rem; outline:none; transition:all .2s; }
        .pp-inp:focus { border-color:rgba(201,185,154,.4); background:rgba(201,185,154,.03); }
        .pp-inp::placeholder { color:rgba(237,236,234,.2); }
        .pp-inp:read-only { opacity:.5; cursor:not-allowed; }
        .pp-save { margin-top:20px; padding:11px 28px; border-radius:10px; border:none; background:#c9b99a; color:#0c0c0e; font-family:'DM Sans',sans-serif; font-size:.88rem; font-weight:500; cursor:pointer; transition:all .2s; }
        .pp-save:hover:not(:disabled) { filter:brightness(1.08); transform:translateY(-1px); }
        .pp-save:disabled { opacity:.6; cursor:not-allowed; }
        .pp-msg { padding:10px 14px; border-radius:9px; font-size:.82rem; margin-bottom:14px; }
        .pp-msg.ok  { background:rgba(134,239,172,.1); border:1px solid rgba(134,239,172,.25); color:#86efac; }
        .pp-msg.err { background:rgba(248,113,113,.1); border:1px solid rgba(248,113,113,.25); color:#fca5a5; }

        /* Badges */
        .pp-badges { display:grid; grid-template-columns:repeat(3,1fr); gap:12px; }
        .pp-badge  { background:#16161a; border:1px solid rgba(255,255,255,.07); border-radius:12px; padding:16px; display:flex; flex-direction:column; align-items:center; gap:6px; text-align:center; transition:all .2s; }
        .pp-badge:hover { border-color:rgba(255,255,255,.14); transform:translateY(-2px); }
        .pp-badge-emo { font-size:2rem; }
        .pp-badge-name{ font-size:.82rem; color:#edecea; font-weight:500; }
        .pp-badge-desc{ font-size:.68rem; color:rgba(237,236,234,.3); }

        @media(max-width:760px){ .pp-root{padding:20px 18px 80px;} .pp-stats{grid-template-columns:1fr 1fr;} .pp-badges{grid-template-columns:1fr 1fr;} .pp-hero{flex-direction:column;align-items:flex-start;} }
      `}</style>

      <div className="pp-root">
        <h1 className="pp-h1">My <em>Space</em></h1>

        {/* Avatar hero */}
        <div className="pp-hero">
          <div className="pp-avatar" style={{background:`linear-gradient(135deg,${avatar}88,${avatar})`}}>
            {initial}
          </div>
          <div style={{flex:1}}>
            <div className="pp-info-name">{form.name||user?.name||"User"}</div>
            <div className="pp-info-email">{user?.email}</div>
            <div className="pp-info-since">Member for {memberDays} days</div>
            <div style={{fontSize:".7rem",color:"rgba(237,236,234,.3)",marginTop:8,marginBottom:8}}>Avatar color</div>
            <div className="pp-color-row">
              {AVATAR_COLORS.map(c=>(
                <button key={c} className="pp-color-btn" onClick={()=>setAvatar(c)}
                  style={{background:c, outline:avatar===c?"3px solid #fff":"3px solid transparent", outlineOffset:2}}/>
              ))}
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="pp-stats">
          {[
            {lbl:"Habits",       val:habits.length},
            {lbl:"Journal",      val:journal.length},
            {lbl:"Focus mins",   val:Math.round(totalFocusMins)},
            {lbl:"Check-ins",    val:totalCheckins},
          ].map(s=>(
            <div key={s.lbl} className="pp-stat">
              <div className="pp-stat-val">{s.val}</div>
              <div className="pp-stat-lbl">{s.lbl}</div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="pp-tabs">
          {["profile","password","badges"].map(t=>(
            <button key={t} className={`pp-tab${tab===t?" on":""}`} onClick={()=>{setTab(t);setMsg("");setErr("");}}>
              {t==="profile"?"Profile":t==="password"?"Password":"Badges"}
            </button>
          ))}
        </div>

        {/* Messages */}
        {msg&&<div className="pp-msg ok">{msg}</div>}
        {err&&<div className="pp-msg err">{err}</div>}

        {/* Profile tab */}
        {tab==="profile"&&(
          <div className="pp-card">
            <label className="pp-lbl">Full name</label>
            <input className="pp-inp" value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))} placeholder="Your name"/>
            <label className="pp-lbl">Email address</label>
            <input className="pp-inp" value={user?.email||""} readOnly/>
            <label className="pp-lbl">Bio</label>
            <textarea className="pp-inp" value={form.bio} onChange={e=>setForm(f=>({...f,bio:e.target.value}))} placeholder="A little about yourself..." rows={3} style={{resize:"none",lineHeight:1.6}}/>
            <label className="pp-lbl">Main goal this year</label>
            <input className="pp-inp" value={form.goal} onChange={e=>setForm(f=>({...f,goal:e.target.value}))} placeholder="e.g. Get fit, launch a product, learn guitar..."/>
            <button className="pp-save" disabled={saving} onClick={saveProfile}>
              {saving?"Saving...":"Save profile →"}
            </button>
          </div>
        )}

        {/* Password tab */}
        {tab==="password"&&(
          <div className="pp-card">
            <div style={{marginBottom:16,padding:"12px 16px",background:"rgba(255,255,255,.03)",borderRadius:10,border:"1px solid rgba(255,255,255,.07)",fontSize:".8rem",color:"rgba(237,236,234,.45)"}}>
              🔒 Password must be at least 6 characters long
            </div>
            <label className="pp-lbl">Current password</label>
            <input className="pp-inp" type="password" value={pwForm.current} onChange={e=>setPwForm(f=>({...f,current:e.target.value}))} placeholder="Enter current password"/>
            <label className="pp-lbl">New password</label>
            <input className="pp-inp" type="password" value={pwForm.newPw} onChange={e=>setPwForm(f=>({...f,newPw:e.target.value}))} placeholder="Enter new password"/>
            <label className="pp-lbl">Confirm new password</label>
            <input className="pp-inp" type="password" value={pwForm.confirm} onChange={e=>setPwForm(f=>({...f,confirm:e.target.value}))} placeholder="Repeat new password"/>
            {pwForm.newPw&&pwForm.confirm&&pwForm.newPw!==pwForm.confirm&&(
              <div style={{fontSize:".75rem",color:"#f87171",marginTop:6}}>⚠ Passwords don't match</div>
            )}
            <button className="pp-save" disabled={pwSaving||!pwForm.current||!pwForm.newPw||pwForm.newPw!==pwForm.confirm} onClick={savePassword}>
              {pwSaving?"Updating...":"Update password →"}
            </button>
          </div>
        )}

        {/* Badges tab */}
        {tab==="badges"&&(
          <div>
            <div style={{fontSize:".78rem",color:"rgba(237,236,234,.35)",marginBottom:16}}>
              Earn badges by completing milestones across RoutineOS
            </div>
            <div className="pp-badges">
              {BADGES.map(b=>(
                <div key={b.id} className="pp-badge">
                  <span className="pp-badge-emo">{b.emoji}</span>
                  <span className="pp-badge-name">{b.label}</span>
                  <span className="pp-badge-desc">{b.desc}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}