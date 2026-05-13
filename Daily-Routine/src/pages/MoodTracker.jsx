// src/pages/MoodLog.jsx
import { useState, useEffect } from "react";

const SK = "ro_mood_v1";
const MOODS = [
  { id:5, emoji:"🌟", label:"Amazing",  color:"#fcd34d", bg:"rgba(252,211,77,.12)"  },
  { id:4, emoji:"😊", label:"Good",     color:"#86efac", bg:"rgba(134,239,172,.12)" },
  { id:3, emoji:"😐", label:"Okay",     color:"#93c5fd", bg:"rgba(147,197,253,.12)" },
  { id:2, emoji:"😔", label:"Low",      color:"#c9b99a", bg:"rgba(201,185,154,.12)" },
  { id:1, emoji:"⛈️", label:"Stormy",   color:"#f87171", bg:"rgba(248,113,113,.12)" },
];
const FACTORS = ["Sleep","Work","Exercise","Social","Food","Weather","Family","Health","Finance","Creativity"];
const TAGS    = FACTORS;

function today(){ return new Date().toDateString(); }
function fmt(d,type="long"){
  const dt=new Date(d);
  if(type==="long")  return dt.toLocaleDateString("en-US",{weekday:"long",month:"long",day:"numeric"});
  if(type==="time")  return dt.toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"});
  if(type==="month") return dt.toLocaleDateString("en-US",{month:"long",year:"numeric"});
  if(type==="short") return dt.toLocaleDateString("en-US",{month:"short",day:"numeric"});
}
function last7(){
  return Array.from({length:7},(_,i)=>{ const d=new Date(); d.setDate(d.getDate()-(6-i)); return d.toDateString(); });
}
function last30(){
  return Array.from({length:30},(_,i)=>{ const d=new Date(); d.setDate(d.getDate()-(29-i)); return d.toDateString(); });
}

const Ico={
  close:  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>,
  plus:   <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M12 5v14"/><path d="M5 12h14"/></svg>,
  trash:  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M9 6V4h6v2"/></svg>,
  spark:  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3 9.5 9.5 3 12l6.5 2.5L12 21l2.5-6.5L21 12l-6.5-2.5L12 3z"/></svg>,
  chart:  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-3 3"/></svg>,
};

function LogModal({ onSave, onClose }){
  const [mood,    setMood]    = useState(null);
  const [note,    setNote]    = useState("");
  const [factors, setFactors] = useState([]);
  const [energy,  setEnergy]  = useState(5);

  function toggle(f){ setFactors(p=>p.includes(f)?p.filter(x=>x!==f):[...p,f]); }

  return(
    <div className="ml-bg" onClick={e=>e.target===e.currentTarget&&onClose()}>
      <div className="ml-box">
        <div className="ml-head">
          <span className="ml-ttl">How are you feeling?</span>
          <button className="m-ib" onClick={onClose}>{Ico.close}</button>
        </div>

        {/* Big mood selector */}
        <div className="ml-moods">
          {MOODS.map(m=>(
            <button key={m.id} className={`ml-mood${mood?.id===m.id?" on":""}`}
              style={mood?.id===m.id?{background:m.bg,borderColor:m.color+"66",transform:"translateY(-4px)",boxShadow:`0 8px 24px ${m.color}22`}:{}}
              onClick={()=>setMood(m)}>
              <span style={{fontSize:"2rem"}}>{m.emoji}</span>
              <span style={{fontSize:".7rem",color:mood?.id===m.id?m.color:"rgba(237,236,234,.4)",marginTop:4,fontWeight:mood?.id===m.id?500:400}}>{m.label}</span>
            </button>
          ))}
        </div>

        {/* Energy level */}
        <div className="m-lbl">Energy level</div>
        <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:16}}>
          <input type="range" min={1} max={10} value={energy} onChange={e=>setEnergy(Number(e.target.value))}
            style={{flex:1,accentColor:mood?.color||"#a8c5b5",cursor:"pointer"}}/>
          <div style={{display:"flex",alignItems:"baseline",gap:2}}>
            <span style={{fontFamily:"'Playfair Display',serif",fontSize:"1.5rem",color:mood?.color||"#a8c5b5"}}>{energy}</span>
            <span style={{fontSize:".7rem",color:"rgba(237,236,234,.3)"}}>/10</span>
          </div>
        </div>

        {/* Factors */}
        <div className="m-lbl">What affected your mood?</div>
        <div className="ml-factors">
          {FACTORS.map(f=>(
            <button key={f} className={`ml-factor${factors.includes(f)?" on":""}`}
              style={factors.includes(f)?{background:(mood?.color||"#a8c5b5")+"18",borderColor:(mood?.color||"#a8c5b5")+"44",color:mood?.color||"#a8c5b5"}:{}}
              onClick={()=>toggle(f)}>{f}</button>
          ))}
        </div>

        {/* Note */}
        <div className="m-lbl">Quick note</div>
        <textarea className="ml-note" placeholder="What's on your mind? Any reflections..." rows={3}
          value={note} onChange={e=>setNote(e.target.value)}/>

        <div className="ml-ft">
          <button className="ml-cancel" onClick={onClose}>Cancel</button>
          <button className="ml-save" disabled={!mood}
            style={{background:mood?.color||"#a8c5b5",opacity:mood?1:.5}}
            onClick={()=>onSave({moodId:mood.id,moodEmoji:mood.emoji,moodLabel:mood.label,moodColor:mood.color,note,factors,energy,time:new Date().toISOString()})}>
            Log mood →
          </button>
        </div>
      </div>
    </div>
  );
}

export default function MoodLog(){
  const [logs,    setLogs]    = useState(()=>{ try{return JSON.parse(localStorage.getItem(SK))||[];}catch{return[];} });
  const [modal,   setModal]   = useState(false);
  const [del,     setDel]     = useState(null);

  useEffect(()=>{ localStorage.setItem(SK,JSON.stringify(logs)); },[logs]);

  function save(entry){ setLogs(l=>[{id:Date.now(),...entry},...l]); setModal(false); }
  function remove(id){ setLogs(l=>l.filter(x=>x.id!==id)); }

  // Stats
  const avg7 = ()=>{
    const d7=last7(); const entries=logs.filter(l=>d7.includes(new Date(l.time).toDateString()));
    return entries.length?Math.round(entries.reduce((s,l)=>s+l.moodId,0)/entries.length*10)/10:0;
  };
  const todayLog = logs.find(l=>new Date(l.time).toDateString()===today());
  const streak   = (()=>{ let s=0,d=new Date(); while(logs.some(l=>new Date(l.time).toDateString()===d.toDateString())){ s++; d.setDate(d.getDate()-1); } return s; })();
  const moodDist = MOODS.map(m=>({ ...m, count:logs.filter(l=>l.moodId===m.id).length }));

  // 30-day heatmap data
  const heatmap=last30().map(d=>{
    const e=logs.find(l=>new Date(l.time).toDateString()===d);
    return { date:d, entry:e, isToday:d===today() };
  });

  // 7-day chart
  const week7=last7().map(d=>{
    const e=logs.find(l=>new Date(l.time).toDateString()===d);
    return { date:d, entry:e, lbl:["S","M","T","W","T","F","S"][new Date(d).getDay()], isToday:d===today() };
  });

  // Group by month
  const grouped=logs.reduce((acc,l)=>{
    const k=fmt(l.time,"month"); if(!acc[k]) acc[k]=[]; acc[k].push(l); return acc;
  },{});

  return(
    <div className="ml-wrap">
      <style>{`
        @keyframes mlIn { from{opacity:0;transform:translateY(14px)} to{opacity:1;transform:translateY(0)} }
        @keyframes mlUp { from{opacity:0;transform:translateY(8px)}  to{opacity:1;transform:translateY(0)} }

        .ml-wrap { height:100%; overflow-y:auto; overflow-x:hidden; scrollbar-width:thin; scrollbar-color:rgba(255,255,255,.07) transparent; }
        .ml-wrap::-webkit-scrollbar { width:3px; }
        .ml-wrap::-webkit-scrollbar-thumb { background:rgba(255,255,255,.08); border-radius:3px; }
        .ml-root { padding:32px 44px 80px; max-width:900px; font-family:'DM Sans',sans-serif; animation:mlIn .5s ease both; }

        .ml-hdr { display:flex; align-items:flex-end; justify-content:space-between; margin-bottom:28px; flex-wrap:wrap; gap:14px; }
        .ml-h1  { font-family:'Playfair Display',serif; font-size:clamp(1.8rem,3.5vw,2.4rem); font-weight:400; color:#edecea; }
        .ml-h1 em { font-style:italic; color:#f9a8d4; }
        .ml-sub { font-size:.8rem; color:rgba(237,236,234,.32); margin-top:4px; }
        .ml-log-btn { display:flex; align-items:center; gap:8px; padding:11px 22px; border-radius:10px; background:#f9a8d4; color:#0c0c0e; border:none; cursor:pointer; font-family:'DM Sans',sans-serif; font-size:.88rem; font-weight:500; transition:all .2s; }
        .ml-log-btn:hover { filter:brightness(1.08); transform:translateY(-1px); }

        /* Stats */
        .ml-stats { display:grid; grid-template-columns:repeat(4,1fr); gap:12px; margin-bottom:20px; }
        .ml-sc { background:#16161a; border:1px solid rgba(255,255,255,.07); border-radius:13px; padding:16px 18px; position:relative; overflow:hidden; }
        .ml-sc-glow { position:absolute; top:-35px; right:-35px; width:80px; height:80px; border-radius:50%; pointer-events:none; }
        .ml-sc-lbl { font-size:.6rem; letter-spacing:.12em; text-transform:uppercase; color:rgba(237,236,234,.26); margin-bottom:7px; }
        .ml-sc-val { font-family:'Playfair Display',serif; font-size:2rem; color:#edecea; line-height:1; }
        .ml-sc-sub { font-size:.65rem; color:rgba(237,236,234,.25); margin-top:3px; }

        /* Today card */
        .ml-today { border-radius:14px; padding:18px 22px; margin-bottom:20px; display:flex; align-items:center; gap:18px; }

        /* 30-day heatmap */
        .ml-hm-card { background:#16161a; border:1px solid rgba(255,255,255,.07); border-radius:14px; padding:20px 22px; margin-bottom:20px; }
        .ml-hm-grid { display:grid; grid-template-columns:repeat(7,1fr); gap:5px; margin-top:12px; }
        .ml-hm-cell { aspect-ratio:1; border-radius:5px; cursor:default; transition:transform .15s; display:flex; align-items:center; justify-content:center; font-size:.65rem; }
        .ml-hm-cell:hover { transform:scale(1.2); }

        /* 7-day chart */
        .ml-week-card { background:#16161a; border:1px solid rgba(255,255,255,.07); border-radius:14px; padding:20px 22px; margin-bottom:20px; }
        .ml-week-bars { display:flex; gap:8px; align-items:flex-end; height:80px; }
        .ml-week-col  { flex:1; display:flex; flex-direction:column; align-items:center; gap:5px; }
        .ml-week-bar  { width:100%; border-radius:5px 5px 0 0; transition:height .6s ease; min-height:4px; }
        .ml-week-lbl  { font-size:.6rem; color:rgba(237,236,234,.3); }
        .ml-week-emo  { font-size:.75rem; }

        /* Distribution */
        .ml-dist-card { background:#16161a; border:1px solid rgba(255,255,255,.07); border-radius:14px; padding:20px 22px; margin-bottom:20px; }
        .ml-dist-row  { display:flex; align-items:center; gap:10px; margin-bottom:8px; }
        .ml-dist-lbl  { font-size:.75rem; color:rgba(237,236,234,.5); width:70px; flex-shrink:0; }
        .ml-dist-bar  { flex:1; height:6px; background:rgba(255,255,255,.06); border-radius:3px; overflow:hidden; }
        .ml-dist-fill { height:100%; border-radius:3px; transition:width .7s ease; }
        .ml-dist-cnt  { font-size:.7rem; color:rgba(237,236,234,.3); min-width:20px; text-align:right; }

        /* Log entries */
        .ml-entry { background:#16161a; border:1px solid rgba(255,255,255,.07); border-radius:13px; overflow:hidden; margin-bottom:8px; transition:all .2s; animation:mlUp .3s ease both; }
        .ml-entry:hover { border-color:rgba(255,255,255,.12); }
        .ml-entry-inner { display:flex; align-items:flex-start; gap:14px; padding:14px 18px; }
        .ml-entry-emo { font-size:1.8rem; flex-shrink:0; line-height:1; }
        .ml-entry-info { flex:1; min-width:0; }
        .ml-entry-mood { font-family:'Playfair Display',serif; font-size:1rem; color:#edecea; margin-bottom:2px; }
        .ml-entry-meta { font-size:.7rem; color:rgba(237,236,234,.3); margin-bottom:6px; }
        .ml-entry-note { font-size:.82rem; color:rgba(237,236,234,.5); line-height:1.6; font-style:italic; margin-bottom:6px; }
        .ml-entry-factors { display:flex; gap:4px; flex-wrap:wrap; }
        .ml-entry-factor { font-size:.62rem; padding:2px 8px; border-radius:10px; border:1px solid rgba(255,255,255,.08); color:rgba(237,236,234,.35); background:rgba(255,255,255,.03); }
        .ml-entry-del { background:none; border:none; cursor:pointer; color:rgba(237,236,234,.2); padding:5px; border-radius:6px; transition:all .15s; line-height:0; opacity:0; }
        .ml-entry:hover .ml-entry-del { opacity:1; }
        .ml-entry-del:hover { color:#f87171; background:rgba(248,113,113,.1); }

        /* Month group */
        .ml-mgrp { margin-bottom:24px; }
        .ml-mhead { display:flex; align-items:center; gap:10px; margin-bottom:12px; }
        .ml-mlbl  { font-size:.66rem; letter-spacing:.14em; text-transform:uppercase; color:rgba(237,236,234,.3); }
        .ml-mline { flex:1; height:1px; background:rgba(255,255,255,.05); }

        /* Modal */
        .ml-bg { position:fixed; inset:0; background:rgba(0,0,0,.8); backdrop-filter:blur(12px); z-index:600; display:flex; align-items:center; justify-content:center; padding:20px; animation:mlIn .2s ease; }
        .ml-box { background:#16161a; border:1px solid rgba(255,255,255,.1); border-radius:20px; padding:28px 32px; width:100%; max-width:500px; max-height:90vh; overflow-y:auto; }
        .ml-head { display:flex; align-items:center; justify-content:space-between; margin-bottom:22px; }
        .ml-ttl  { font-family:'Playfair Display',serif; font-size:1.3rem; color:#edecea; }
        .m-lbl   { display:block; font-size:.65rem; letter-spacing:.12em; text-transform:uppercase; color:rgba(237,236,234,.3); margin-bottom:8px; margin-top:16px; }
        .m-ib    { background:none; border:none; cursor:pointer; color:rgba(237,236,234,.3); padding:5px; border-radius:6px; line-height:0; transition:all .15s; }
        .m-ib:hover { color:#edecea; background:rgba(255,255,255,.07); }
        .ml-moods { display:flex; gap:8px; margin-bottom:4px; }
        .ml-mood  { flex:1; padding:12px 6px; border-radius:12px; border:1px solid rgba(255,255,255,.08); background:transparent; cursor:pointer; display:flex; flex-direction:column; align-items:center; gap:3px; transition:all .2s; }
        .ml-mood:hover { background:rgba(255,255,255,.05); }
        .ml-factors { display:flex; flex-wrap:wrap; gap:6px; margin-bottom:4px; }
        .ml-factor { padding:6px 13px; border-radius:20px; border:1px solid rgba(255,255,255,.1); background:transparent; color:rgba(237,236,234,.4); font-size:.75rem; cursor:pointer; font-family:'DM Sans',sans-serif; transition:all .2s; }
        .ml-note { width:100%; padding:10px 13px; border-radius:10px; background:rgba(255,255,255,.05); border:1px solid rgba(255,255,255,.1); color:#edecea; font-family:'DM Sans',sans-serif; font-size:.88rem; outline:none; resize:none; line-height:1.6; transition:border-color .2s; }
        .ml-note:focus { border-color:rgba(249,168,212,.35); }
        .ml-note::placeholder { color:rgba(237,236,234,.2); }
        .ml-ft { display:flex; gap:10px; margin-top:20px; }
        .ml-cancel { flex:1; padding:10px; border-radius:9px; border:1px solid rgba(255,255,255,.1); background:transparent; color:rgba(237,236,234,.42); font-family:'DM Sans',sans-serif; font-size:.85rem; cursor:pointer; }
        .ml-save { flex:2; padding:10px; border-radius:9px; border:none; color:#0c0c0e; font-family:'DM Sans',sans-serif; font-size:.88rem; font-weight:500; cursor:pointer; transition:all .2s; }
        .ml-save:hover:not(:disabled) { filter:brightness(1.08); transform:translateY(-1px); }

        @media(max-width:760px){ .ml-root{padding:20px 18px 80px;} .ml-stats{grid-template-columns:1fr 1fr;} }
      `}</style>

      <div className="ml-root">
        {/* Header */}
        <div className="ml-hdr">
          <div>
            <h1 className="ml-h1">Mood <em>Check</em></h1>
            <p className="ml-sub">{logs.length} logs · {streak} day streak · avg {avg7()} this week</p>
          </div>
          <button className="ml-log-btn" onClick={()=>setModal(true)}>{Ico.plus} Log mood</button>
        </div>

        {/* Stats */}
        <div className="ml-stats">
          {[
            {lbl:"Today's mood",   val:todayLog?todayLog.moodEmoji:"—",     sub:todayLog?.moodLabel||"not logged yet", glow:"rgba(249,168,212,.1)"},
            {lbl:"Streak",         val:streak,                               sub:"🔥 days in a row",                   glow:"rgba(252,211,77,.1)"},
            {lbl:"This week avg",  val:avg7()||"—",                          sub:"mood score /5",                       glow:"rgba(134,239,172,.08)"},
            {lbl:"Total logs",     val:logs.length,                          sub:"entries",                             glow:"rgba(147,197,253,.08)"},
          ].map(s=>(
            <div key={s.lbl} className="ml-sc">
              <div className="ml-sc-glow" style={{background:`radial-gradient(circle,${s.glow},transparent)`}}/>
              <div className="ml-sc-lbl">{s.lbl}</div>
              <div className="ml-sc-val">{s.val}</div>
              <div className="ml-sc-sub">{s.sub}</div>
            </div>
          ))}
        </div>

        {/* Today banner */}
        {todayLog ? (
          <div className="ml-today" style={{background:todayLog.moodColor+"12",border:`1px solid ${todayLog.moodColor}33`}}>
            <span style={{fontSize:"2.5rem"}}>{todayLog.moodEmoji}</span>
            <div>
              <div style={{fontFamily:"'Playfair Display',serif",fontSize:"1.1rem",color:todayLog.moodColor,marginBottom:3}}>Feeling {todayLog.moodLabel} today</div>
              <div style={{fontSize:".78rem",color:"rgba(237,236,234,.4)"}}>Energy {todayLog.energy}/10 · {fmt(todayLog.time,"time")}</div>
              {todayLog.note&&<div style={{fontSize:".8rem",color:"rgba(237,236,234,.5)",marginTop:6,fontStyle:"italic"}}>"{todayLog.note}"</div>}
            </div>
          </div>
        ):(
          <div className="ml-today" style={{background:"rgba(249,168,212,.05)",border:"1px solid rgba(249,168,212,.15)"}}>
            <span style={{fontSize:"2.5rem"}}>💗</span>
            <div>
              <div style={{fontFamily:"'Playfair Display',serif",fontSize:"1rem",color:"#edecea",marginBottom:3}}>Haven't logged today yet</div>
              <div style={{fontSize:".78rem",color:"rgba(237,236,234,.4)"}}>How are you feeling right now?</div>
            </div>
            <button className="ml-log-btn" style={{marginLeft:"auto"}} onClick={()=>setModal(true)}>Log now</button>
          </div>
        )}

        {/* 2-col layout */}
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16,marginBottom:20}}>
          {/* 7-day chart */}
          <div className="ml-week-card">
            <div style={{fontSize:".82rem",fontWeight:500,color:"#edecea",marginBottom:4}}>7-day mood trend</div>
            <div style={{fontSize:".7rem",color:"rgba(237,236,234,.3)",marginBottom:16}}>Your emotional journey this week</div>
            <div className="ml-week-bars">
              {week7.map((d,i)=>{
                const m=d.entry?MOODS.find(x=>x.id===d.entry.moodId):null;
                return(
                  <div key={i} className="ml-week-col">
                    <span className="ml-week-emo">{d.entry?d.entry.moodEmoji:""}</span>
                    <div className="ml-week-bar" style={{height:`${d.entry?(d.entry.moodId/5)*60:4}px`,background:m?m.color:"rgba(255,255,255,.07)"}} title={d.entry?`${d.entry.moodLabel} · Energy ${d.entry.energy}/10`:"No entry"}/>
                    <span className="ml-week-lbl" style={{color:d.isToday?"#f9a8d4":undefined}}>{d.lbl}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Mood distribution */}
          <div className="ml-dist-card">
            <div style={{fontSize:".82rem",fontWeight:500,color:"#edecea",marginBottom:4}}>Mood distribution</div>
            <div style={{fontSize:".7rem",color:"rgba(237,236,234,.3)",marginBottom:16}}>All time breakdown</div>
            {moodDist.map(m=>(
              <div key={m.id} className="ml-dist-row">
                <span className="ml-dist-lbl">{m.emoji} {m.label}</span>
                <div className="ml-dist-bar">
                  <div className="ml-dist-fill" style={{width:logs.length?`${(m.count/logs.length)*100}%`:"0%",background:m.color}}/>
                </div>
                <span className="ml-dist-cnt">{m.count}</span>
              </div>
            ))}
          </div>
        </div>

        {/* 30-day heatmap */}
        <div className="ml-hm-card">
          <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:4}}>
            <div style={{fontSize:".82rem",fontWeight:500,color:"#edecea"}}>30-day mood map</div>
            <div style={{display:"flex",gap:6,fontSize:".65rem",color:"rgba(237,236,234,.3)"}}>
              {MOODS.slice().reverse().map(m=><span key={m.id}>{m.emoji}</span>)}
            </div>
          </div>
          <div style={{fontSize:".7rem",color:"rgba(237,236,234,.3)"}}>Each cell = one day</div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(7,1fr)",gap:3,marginTop:12,marginBottom:4}}>
            {["S","M","T","W","T","F","S"].map((d,i)=><div key={i} style={{textAlign:"center",fontSize:".55rem",color:"rgba(237,236,234,.2)"}}>{d}</div>)}
          </div>
          <div className="ml-hm-grid">
            {heatmap.map((d,i)=>{
              const m=d.entry?MOODS.find(x=>x.id===d.entry.moodId):null;
              return(
                <div key={i} className="ml-hm-cell"
                  style={{background:m?m.color+"30":"rgba(255,255,255,.04)",border:d.isToday?"1.5px solid rgba(249,168,212,.5)":"none"}}
                  title={d.entry?`${fmt(d.date,"short")} · ${d.entry.moodLabel}`:fmt(d.date,"short")}>
                  {d.entry&&<span style={{fontSize:".7rem"}}>{d.entry.moodEmoji}</span>}
                </div>
              );
            })}
          </div>
        </div>

        {/* Log entries */}
        {Object.entries(grouped).map(([month,entries])=>(
          <div key={month} className="ml-mgrp">
            <div className="ml-mhead">
              <span className="ml-mlbl">{month}</span>
              <div className="ml-mline"/>
              <span style={{fontSize:".63rem",color:"rgba(237,236,234,.2)",background:"rgba(255,255,255,.04)",padding:"2px 8px",borderRadius:10}}>{entries.length}</span>
            </div>
            {entries.map(l=>(
              <div key={l.id} className="ml-entry">
                <div style={{height:2,background:`linear-gradient(90deg,${l.moodColor},transparent)`}}/>
                <div className="ml-entry-inner">
                  <span className="ml-entry-emo">{l.moodEmoji}</span>
                  <div className="ml-entry-info">
                    <div className="ml-entry-mood">{l.moodLabel} <span style={{fontSize:".75rem",color:"rgba(237,236,234,.3)",fontFamily:"'DM Sans',sans-serif",fontWeight:300}}>· Energy {l.energy}/10</span></div>
                    <div className="ml-entry-meta">{fmt(l.time,"long")} · {fmt(l.time,"time")}</div>
                    {l.note&&<div className="ml-entry-note">"{l.note}"</div>}
                    {l.factors?.length>0&&(
                      <div className="ml-entry-factors">
                        {l.factors.map(f=><span key={f} className="ml-entry-factor">{f}</span>)}
                      </div>
                    )}
                  </div>
                  <button className="ml-entry-del" onClick={()=>remove(l.id)}>{Ico.trash}</button>
                </div>
              </div>
            ))}
          </div>
        ))}

        {logs.length===0&&(
          <div style={{textAlign:"center",padding:"80px 20px",color:"rgba(237,236,234,.22)"}}>
            <div style={{fontSize:"3rem",opacity:.15,marginBottom:12}}>💗</div>
            <div style={{fontFamily:"'Playfair Display',serif",fontSize:"1.1rem",marginBottom:6}}>No mood logs yet</div>
            <div style={{fontSize:".82rem"}}>Start tracking how you feel each day</div>
          </div>
        )}
      </div>
      {modal&&<LogModal onSave={save} onClose={()=>setModal(false)}/>}
    </div>
  );
}