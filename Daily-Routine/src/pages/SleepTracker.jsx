// src/pages/SleepTracker.jsx
import { useState, useEffect } from "react";

const SK = "ro_sleep_v1";

function getAll(){ try{return JSON.parse(localStorage.getItem(SK))||[];}catch{return[];} }

function fmt(d,type="long"){
  const dt=new Date(d);
  if(type==="long")  return dt.toLocaleDateString("en-US",{weekday:"long",month:"long",day:"numeric"});
  if(type==="short") return dt.toLocaleDateString("en-US",{month:"short",day:"numeric"});
  if(type==="month") return dt.toLocaleDateString("en-US",{month:"long",year:"numeric"});
}

const QUALITIES = [
  {id:5,emoji:"😴",label:"Deep",   color:"#86efac"},
  {id:4,emoji:"😊",label:"Good",   color:"#a8c5b5"},
  {id:3,emoji:"😐",label:"Okay",   color:"#93c5fd"},
  {id:2,emoji:"😔",label:"Light",  color:"#c9b99a"},
  {id:1,emoji:"😣",label:"Poor",   color:"#f87171"},
];
const FACTORS = ["Stress","Late screen","Caffeine","Exercise","Noise","Temperature","Alcohol","Illness","Overthinking"];

function last7(){
  return Array.from({length:7},(_,i)=>{ const d=new Date(); d.setDate(d.getDate()-(6-i)); return d.toDateString(); });
}

function LogModal({ onSave, onClose }){
  const [bedtime,  setBedtime]  = useState("23:00");
  const [waketime, setWaketime] = useState("07:00");
  const [quality,  setQuality]  = useState(null);
  const [factors,  setFactors]  = useState([]);
  const [note,     setNote]     = useState("");

  function calcHours(){
    const [bh,bm]=bedtime.split(":").map(Number);
    const [wh,wm]=waketime.split(":").map(Number);
    let mins=(wh*60+wm)-(bh*60+bm);
    if(mins<0) mins+=24*60;
    return Math.round(mins/60*10)/10;
  }

  const hours=calcHours();
  const scoreColor=hours>=8?"#86efac":hours>=7?"#a8c5b5":hours>=6?"#93c5fd":hours>=5?"#fcd34d":"#f87171";

  return(
    <div className="sl-bg" onClick={e=>e.target===e.currentTarget&&onClose()}>
      <div className="sl-box">
        <div className="sl-hd">
          <span className="sl-ttl">Log last night's sleep</span>
          <button className="s-ib" onClick={onClose}>✕</button>
        </div>

        {/* Time inputs */}
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginBottom:8}}>
          <div>
            <div className="s-lbl">Bedtime 🌙</div>
            <input type="time" value={bedtime} onChange={e=>setBedtime(e.target.value)}
              style={{width:"100%",padding:"10px 13px",borderRadius:9,border:"1px solid rgba(255,255,255,.1)",background:"rgba(255,255,255,.05)",color:"#edecea",fontFamily:"'DM Sans',sans-serif",fontSize:".9rem",outline:"none",colorScheme:"dark"}}/>
          </div>
          <div>
            <div className="s-lbl">Wake time ☀️</div>
            <input type="time" value={waketime} onChange={e=>setWaketime(e.target.value)}
              style={{width:"100%",padding:"10px 13px",borderRadius:9,border:"1px solid rgba(255,255,255,.1)",background:"rgba(255,255,255,.05)",color:"#edecea",fontFamily:"'DM Sans',sans-serif",fontSize:".9rem",outline:"none",colorScheme:"dark"}}/>
          </div>
        </div>

        {/* Duration display */}
        <div style={{textAlign:"center",padding:"14px",background:`${scoreColor}12`,border:`1px solid ${scoreColor}33`,borderRadius:12,marginBottom:16}}>
          <div style={{fontFamily:"'Playfair Display',serif",fontSize:"2.5rem",color:scoreColor,lineHeight:1}}>{hours}h</div>
          <div style={{fontSize:".72rem",color:"rgba(237,236,234,.4)",marginTop:3}}>
            {hours>=8?"Excellent sleep":hours>=7?"Good sleep":hours>=6?"Adequate":hours>=5?"Below optimal":"Too little sleep"}
          </div>
        </div>

        {/* Quality */}
        <div className="s-lbl">Sleep quality</div>
        <div style={{display:"flex",gap:7,marginBottom:4}}>
          {QUALITIES.map(q=>(
            <button key={q.id} onClick={()=>setQuality(q)}
              style={{flex:1,padding:"10px 4px",borderRadius:11,border:`1px solid ${quality?.id===q.id?q.color+"66":"rgba(255,255,255,.08)"}`,background:quality?.id===q.id?q.color+"18":"transparent",cursor:"pointer",display:"flex",flexDirection:"column",alignItems:"center",gap:3,transition:"all .2s",transform:quality?.id===q.id?"translateY(-2px)":"translateY(0)"}}>
              <span style={{fontSize:"1.3rem"}}>{q.emoji}</span>
              <span style={{fontSize:".62rem",color:quality?.id===q.id?q.color:"rgba(237,236,234,.35)"}}>{q.label}</span>
            </button>
          ))}
        </div>

        {/* Factors */}
        <div className="s-lbl">What affected your sleep?</div>
        <div style={{display:"flex",flexWrap:"wrap",gap:6,marginBottom:16}}>
          {FACTORS.map(f=>(
            <button key={f} onClick={()=>setFactors(p=>p.includes(f)?p.filter(x=>x!==f):[...p,f])}
              style={{padding:"5px 12px",borderRadius:20,border:"1px solid",borderColor:factors.includes(f)?"rgba(147,197,253,.4)":"rgba(255,255,255,.1)",background:factors.includes(f)?"rgba(147,197,253,.12)":"transparent",color:factors.includes(f)?"#93c5fd":"rgba(237,236,234,.4)",fontSize:".74rem",cursor:"pointer",fontFamily:"'DM Sans',sans-serif",transition:"all .2s"}}>
              {f}
            </button>
          ))}
        </div>

        <div className="s-lbl">Notes</div>
        <textarea value={note} onChange={e=>setNote(e.target.value)} rows={2} placeholder="Any dreams? How you felt waking up..."
          style={{width:"100%",padding:"10px 13px",borderRadius:9,border:"1px solid rgba(255,255,255,.1)",background:"rgba(255,255,255,.05)",color:"#edecea",fontFamily:"'DM Sans',sans-serif",fontSize:".88rem",outline:"none",resize:"none",lineHeight:1.6,marginBottom:20,transition:"border-color .2s"}}/>

        <div style={{display:"flex",gap:10}}>
          <button onClick={onClose} style={{flex:1,padding:"10px",borderRadius:9,border:"1px solid rgba(255,255,255,.1)",background:"transparent",color:"rgba(237,236,234,.42)",fontFamily:"'DM Sans',sans-serif",fontSize:".85rem",cursor:"pointer"}}>Cancel</button>
          <button onClick={()=>onSave({bedtime,waketime,hours,quality:quality?.id||3,qualityEmoji:quality?.emoji||"😐",qualityLabel:quality?.label||"Okay",qualityColor:quality?.color||"#93c5fd",factors,note,date:new Date().toISOString()})}
            style={{flex:2,padding:"10px",borderRadius:9,border:"none",background:"#a8c5b5",color:"#0c0c0e",fontFamily:"'DM Sans',sans-serif",fontSize:".88rem",fontWeight:500,cursor:"pointer",transition:"all .2s"}}>
            Save sleep log →
          </button>
        </div>
      </div>
    </div>
  );
}

export default function SleepTracker(){
  const [logs,  setLogs]  = useState(getAll);
  const [modal, setModal] = useState(false);

  useEffect(()=>{ localStorage.setItem(SK,JSON.stringify(logs)); },[logs]);

  function save(entry){ setLogs(l=>[{id:Date.now(),...entry},...l]); setModal(false); }
  function remove(id){ setLogs(l=>l.filter(x=>x.id!==id)); }

  const avg7=(()=>{
    const d7=last7(); const e=logs.filter(l=>d7.includes(new Date(l.date).toDateString()));
    return e.length?Math.round(e.reduce((s,l)=>s+l.hours,0)/e.length*10)/10:0;
  })();
  const avgQ7=(()=>{
    const d7=last7(); const e=logs.filter(l=>d7.includes(new Date(l.date).toDateString()));
    return e.length?Math.round(e.reduce((s,l)=>s+l.quality,0)/e.length*10)/10:0;
  })();

  const week7=last7().map(d=>{
    const e=logs.find(l=>new Date(l.date).toDateString()===d);
    return {date:d,entry:e,lbl:["S","M","T","W","T","F","S"][new Date(d).getDay()],isToday:d===new Date().toDateString()};
  });

  const totalHours=Math.round(logs.reduce((s,l)=>s+l.hours,0));
  const debtHours =Math.max(0,Math.round(logs.slice(0,7).reduce((s,l)=>s+Math.max(0,8-l.hours),0)));

  const grouped=logs.reduce((acc,l)=>{
    const k=fmt(l.date,"month"); if(!acc[k]) acc[k]=[]; acc[k].push(l); return acc;
  },{});

  return(
    <div className="sl-wrap">
      <style>{`
        @keyframes slIn { from{opacity:0;transform:translateY(14px)} to{opacity:1;transform:translateY(0)} }
        @keyframes slUp { from{opacity:0;transform:translateY(8px)}  to{opacity:1;transform:translateY(0)} }

        .sl-wrap { height:100%; overflow-y:auto; overflow-x:hidden; scrollbar-width:thin; scrollbar-color:rgba(255,255,255,.07) transparent; }
        .sl-wrap::-webkit-scrollbar { width:3px; }
        .sl-wrap::-webkit-scrollbar-thumb { background:rgba(255,255,255,.08); border-radius:3px; }
        .sl-root { padding:32px 44px 80px; max-width:900px; font-family:'DM Sans',sans-serif; animation:slIn .5s ease both; }

        .sl-hdr { display:flex; align-items:flex-end; justify-content:space-between; margin-bottom:28px; flex-wrap:wrap; gap:14px; }
        .sl-h1  { font-family:'Playfair Display',serif; font-size:clamp(1.8rem,3.5vw,2.4rem); font-weight:400; color:#edecea; }
        .sl-h1 em { font-style:italic; color:#d8b4fe; }
        .sl-sub { font-size:.8rem; color:rgba(237,236,234,.32); margin-top:4px; }
        .sl-log-btn { display:flex; align-items:center; gap:8px; padding:11px 22px; border-radius:10px; background:#d8b4fe; color:#0c0c0e; border:none; cursor:pointer; font-family:'DM Sans',sans-serif; font-size:.88rem; font-weight:500; transition:all .2s; }
        .sl-log-btn:hover { filter:brightness(1.08); transform:translateY(-1px); }

        /* Stats */
        .sl-stats { display:grid; grid-template-columns:repeat(4,1fr); gap:12px; margin-bottom:20px; }
        .sl-sc { background:#16161a; border:1px solid rgba(255,255,255,.07); border-radius:13px; padding:16px 18px; position:relative; overflow:hidden; }
        .sl-sc-lbl { font-size:.6rem; letter-spacing:.12em; text-transform:uppercase; color:rgba(237,236,234,.26); margin-bottom:7px; }
        .sl-sc-val { font-family:'Playfair Display',serif; font-size:2rem; color:#edecea; line-height:1; }
        .sl-sc-sub { font-size:.65rem; color:rgba(237,236,234,.25); margin-top:3px; }

        /* 7-day chart */
        .sl-week-card { background:#16161a; border:1px solid rgba(255,255,255,.07); border-radius:14px; padding:20px 22px; margin-bottom:20px; }
        .sl-week { display:flex; gap:8px; align-items:flex-end; height:100px; }
        .sl-wday { flex:1; display:flex; flex-direction:column; align-items:center; gap:5px; }
        .sl-wbar { width:100%; border-radius:5px 5px 0 0; transition:height .6s ease; position:relative; min-height:4px; display:flex; align-items:center; justify-content:center; }
        .sl-wlbl { font-size:.6rem; color:rgba(237,236,234,.3); }
        .sl-wemo { font-size:.75rem; }
        .sl-wval { position:absolute; top:-18px; font-size:.6rem; color:rgba(237,236,234,.35); }

        /* Quality timeline */
        .sl-entry { background:#16161a; border:1px solid rgba(255,255,255,.07); border-radius:13px; overflow:hidden; margin-bottom:8px; transition:all .2s; animation:slUp .3s ease both; }
        .sl-entry:hover { border-color:rgba(255,255,255,.12); }
        .sl-entry-inner { display:flex; align-items:flex-start; gap:14px; padding:15px 18px; }
        .sl-entry-left { display:flex; flex-direction:column; align-items:center; gap:4px; flex-shrink:0; }
        .sl-entry-emo { font-size:1.8rem; line-height:1; }
        .sl-entry-h { font-family:'Playfair Display',serif; font-size:1.1rem; color:#edecea; line-height:1; }
        .sl-entry-hl{ font-size:.6rem; color:rgba(237,236,234,.3); }
        .sl-entry-info { flex:1; min-width:0; }
        .sl-entry-date { font-size:.85rem; color:#edecea; margin-bottom:3px; }
        .sl-entry-meta { font-size:.7rem; color:rgba(237,236,234,.35); margin-bottom:6px; }
        .sl-entry-note { font-size:.8rem; color:rgba(237,236,234,.5); font-style:italic; margin-bottom:6px; line-height:1.5; }
        .sl-entry-factors { display:flex; gap:4px; flex-wrap:wrap; }
        .sl-entry-f { font-size:.62rem; padding:2px 8px; border-radius:10px; border:1px solid rgba(147,197,253,.25); color:rgba(147,197,253,.7); background:rgba(147,197,253,.06); }
        .sl-entry-del { background:none; border:none; cursor:pointer; color:rgba(237,236,234,.2); padding:5px; border-radius:6px; transition:all .15s; line-height:0; opacity:0; }
        .sl-entry:hover .sl-entry-del { opacity:1; }
        .sl-entry-del:hover { color:#f87171; }

        /* Month group */
        .sl-mgrp { margin-bottom:24px; }
        .sl-mhead { display:flex; align-items:center; gap:10px; margin-bottom:12px; }
        .sl-mlbl  { font-size:.66rem; letter-spacing:.14em; text-transform:uppercase; color:rgba(237,236,234,.3); }
        .sl-mline { flex:1; height:1px; background:rgba(255,255,255,.05); }

        /* Modal */
        .sl-bg { position:fixed; inset:0; background:rgba(0,0,0,.8); backdrop-filter:blur(12px); z-index:600; display:flex; align-items:center; justify-content:center; padding:20px; animation:slIn .2s ease; }
        .sl-box { background:#16161a; border:1px solid rgba(255,255,255,.1); border-radius:20px; padding:28px 32px; width:100%; max-width:480px; max-height:90vh; overflow-y:auto; }
        .sl-hd  { display:flex; align-items:center; justify-content:space-between; margin-bottom:20px; }
        .sl-ttl { font-family:'Playfair Display',serif; font-size:1.25rem; color:#edecea; }
        .s-lbl  { display:block; font-size:.65rem; letter-spacing:.12em; text-transform:uppercase; color:rgba(237,236,234,.3); margin-bottom:8px; margin-top:14px; }
        .s-ib   { background:none; border:none; cursor:pointer; color:rgba(237,236,234,.3); font-size:1.1rem; padding:4px; border-radius:6px; }

        @media(max-width:760px){ .sl-root{padding:20px 18px 80px;} .sl-stats{grid-template-columns:1fr 1fr;} }
      `}</style>

      <div className="sl-root">
        <div className="sl-hdr">
          <div>
            <h1 className="sl-h1">Sleep <em>Studio</em></h1>
            <p className="sl-sub">7-day avg: {avg7}h · quality: {avgQ7}/5 · {logs.length} total logs</p>
          </div>
          <button className="sl-log-btn" onClick={()=>setModal(true)}>+ Log sleep</button>
        </div>

        {/* Stats */}
        <div className="sl-stats">
          {[
            {lbl:"7-day avg",  val:`${avg7}h`,   sub:avg7>=7?"On track":"Below 7h target",  glow:"rgba(216,180,254,.12)", color:avg7>=7?"#86efac":"#fcd34d"},
            {lbl:"Avg quality",val:avgQ7,         sub:"out of 5",                            glow:"rgba(134,239,172,.08)", color:"#edecea"},
            {lbl:"Sleep debt",  val:`${debtHours}h`, sub:"last 7 days",                     glow:"rgba(248,113,113,.08)", color:debtHours>5?"#f87171":"#edecea"},
            {lbl:"Total logs", val:logs.length,   sub:"entries",                             glow:"rgba(147,197,253,.08)", color:"#edecea"},
          ].map(s=>(
            <div key={s.lbl} className="sl-sc">
              <div style={{position:"absolute",top:-35,right:-35,width:80,height:80,borderRadius:"50%",background:`radial-gradient(circle,${s.glow},transparent)`,pointerEvents:"none"}}/>
              <div className="sl-sc-lbl">{s.lbl}</div>
              <div className="sl-sc-val" style={{color:s.color}}>{s.val}</div>
              <div className="sl-sc-sub">{s.sub}</div>
            </div>
          ))}
        </div>

        {/* 7-day chart */}
        <div className="sl-week-card">
          <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:16}}>
            <div>
              <div style={{fontSize:".88rem",fontWeight:500,color:"#edecea",marginBottom:2}}>Sleep duration — this week</div>
              <div style={{fontSize:".7rem",color:"rgba(237,236,234,.3)"}}>8h = recommended target</div>
            </div>
            {/* Legend */}
            <div style={{display:"flex",gap:12,fontSize:".65rem",color:"rgba(237,236,234,.3)"}}>
              <span>😴 &gt;8h</span><span>😊 7-8h</span><span>😐 6-7h</span><span>😔 &lt;6h</span>
            </div>
          </div>
          <div className="sl-week">
            {week7.map((d,i)=>{
              const h=d.entry?.hours||0;
              const color=h>=8?"#86efac":h>=7?"#a8c5b5":h>=6?"#93c5fd":h>=5?"#fcd34d":h>0?"#f87171":"rgba(255,255,255,.07)";
              return(
                <div key={i} className="sl-wday">
                  {d.entry&&<span className="sl-wemo">{d.entry.qualityEmoji}</span>}
                  <div className="sl-wbar" style={{height:`${h>0?(h/9)*80:4}px`,background:color}} title={d.entry?`${h}h sleep`:""}>
                    {h>0&&<span className="sl-wval">{h}h</span>}
                  </div>
                  <span className="sl-wlbl" style={{color:d.isToday?"#d8b4fe":undefined}}>{d.lbl}</span>
                </div>
              );
            })}
          </div>
          {/* 8h reference line */}
          <div style={{position:"relative",marginTop:4}}>
            <div style={{position:"absolute",bottom:0,left:0,right:0,height:1,background:"rgba(255,255,255,.08)",borderTop:"1px dashed rgba(134,239,172,.2)"}}/>
            <span style={{position:"absolute",right:0,bottom:4,fontSize:".55rem",color:"rgba(134,239,172,.5)"}}>8h goal</span>
          </div>
        </div>

        {/* Log entries */}
        {Object.entries(grouped).map(([month,entries])=>(
          <div key={month} className="sl-mgrp">
            <div className="sl-mhead">
              <span className="sl-mlbl">{month}</span>
              <div className="sl-mline"/>
              <span style={{fontSize:".63rem",color:"rgba(237,236,234,.2)",background:"rgba(255,255,255,.04)",padding:"2px 8px",borderRadius:10}}>{entries.length}</span>
            </div>
            {entries.map(l=>(
              <div key={l.id} className="sl-entry">
                <div style={{height:2,background:`linear-gradient(90deg,${l.qualityColor},transparent)`}}/>
                <div className="sl-entry-inner">
                  <div className="sl-entry-left">
                    <span className="sl-entry-emo">{l.qualityEmoji}</span>
                    <span className="sl-entry-h">{l.hours}h</span>
                    <span className="sl-entry-hl">slept</span>
                  </div>
                  <div className="sl-entry-info">
                    <div className="sl-entry-date">{fmt(l.date,"long")}</div>
                    <div className="sl-entry-meta">🌙 {l.bedtime} → ☀️ {l.waketime} · Quality: {l.qualityLabel}</div>
                    {l.note&&<div className="sl-entry-note">"{l.note}"</div>}
                    {l.factors?.length>0&&(
                      <div className="sl-entry-factors">
                        {l.factors.map(f=><span key={f} className="sl-entry-f">{f}</span>)}
                      </div>
                    )}
                  </div>
                  <button className="sl-entry-del" onClick={()=>remove(l.id)}>✕</button>
                </div>
              </div>
            ))}
          </div>
        ))}

        {logs.length===0&&(
          <div style={{textAlign:"center",padding:"80px 20px",color:"rgba(237,236,234,.22)"}}>
            <div style={{fontSize:"3rem",opacity:.15,marginBottom:12}}>🌙</div>
            <div style={{fontFamily:"'Playfair Display',serif",fontSize:"1.1rem",marginBottom:6}}>No sleep logs yet</div>
            <div style={{fontSize:".82rem"}}>Track your sleep to discover patterns and improve rest quality</div>
          </div>
        )}
      </div>
      {modal&&<LogModal onSave={save} onClose={()=>setModal(false)}/>}
    </div>
  );
}