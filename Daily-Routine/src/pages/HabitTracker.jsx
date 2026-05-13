import { useState, useEffect } from "react";

// ── Constants ──
const ICONS = ['🏃','💪','📚','🧘','💧','🥗','😴','✍️','🎯','🎸','🚴','🌿','🧠','❤️','☀️','🍎','🏋️','🎨','🧹','💊','🐕','☕','🥤','🎵'];

const COLORS = [
  { id:'green',  fill:'#22c55e', bg:'rgba(34,197,94,.12)',   icon:'#16a34a' },
  { id:'blue',   fill:'#3b82f6', bg:'rgba(59,130,246,.12)',  icon:'#2563eb' },
  { id:'purple', fill:'#a78bfa', bg:'rgba(167,139,250,.12)', icon:'#7c3aed' },
  { id:'amber',  fill:'#f59e0b', bg:'rgba(245,158,11,.12)',  icon:'#d97706' },
  { id:'rose',   fill:'#f43f5e', bg:'rgba(244,63,94,.12)',   icon:'#e11d48' },
  { id:'teal',   fill:'#14b8a6', bg:'rgba(20,184,166,.12)',  icon:'#0d9488' },
  { id:'orange', fill:'#fb923c', bg:'rgba(251,146,60,.12)',  icon:'#ea580c' },
  { id:'gold',   fill:'#eab308', bg:'rgba(234,179,8,.12)',   icon:'#ca8a04' },
];

const HM_SHADES = ['rgba(255,255,255,.05)','rgba(34,197,94,.25)','rgba(34,197,94,.5)','rgba(34,197,94,.85)'];
const DAYS_LBL  = ['S','M','T','W','T','F','S'];

function fmtDate(d) { return d.toISOString().split('T')[0]; }
function getColor(id) { return COLORS.find(c => c.id === id) || COLORS[0]; }

function defaultHabits() {
  return [
    { id:1, name:'Morning Run',  icon:'🏃', color:'green',  log:{} },
    { id:2, name:'Read 20 Mins', icon:'📚', color:'blue',   log:{} },
    { id:3, name:'Drink Water',  icon:'💧', color:'teal',   log:{} },
    { id:4, name:'Meditate',     icon:'🧘', color:'purple', log:{} },
  ];
}

// ── Mini Calendar ──
function DeliveryCalendar({ value, onChange }) {
  const today   = new Date();
  const [month, setMonth] = useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const minDate = new Date(today); minDate.setDate(today.getDate() + 1);
  const maxDate = new Date(today); maxDate.setDate(today.getDate() + 14);

  const dim   = new Date(month.getFullYear(), month.getMonth()+1, 0).getDate();
  const first = new Date(month.getFullYear(), month.getMonth(),   1).getDay();
  const cells = [...Array(first).fill(null), ...Array.from({length:dim},(_,i)=>i+1)];

  const isDisabled = day => {
    if (!day) return true;
    const d = new Date(month.getFullYear(), month.getMonth(), day);
    return d < minDate || d > maxDate || d.getDay() === 0;
  };
  const isSelected = day => {
    if (!day || !value) return false;
    return new Date(month.getFullYear(), month.getMonth(), day).toDateString() === new Date(value).toDateString();
  };
  const pick = day => {
    if (isDisabled(day)) return;
    onChange(new Date(month.getFullYear(), month.getMonth(), day).toISOString().split('T')[0]);
  };

  return (
    <div style={{ background:"rgba(255,255,255,.03)", border:"1px solid var(--border)", borderRadius:"var(--r-lg)", padding:16 }}>
      <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:12 }}>
        <button onClick={()=>setMonth(m=>new Date(m.getFullYear(),m.getMonth()-1,1))}
          style={{ width:28,height:28,borderRadius:7,background:"rgba(255,255,255,.06)",border:"1px solid var(--border)",color:"var(--muted)",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center" }}>‹</button>
        <span style={{ fontFamily:"'Cormorant Garamond',serif", fontSize:".95rem", color:"var(--text)" }}>
          {month.toLocaleDateString("en-US",{month:"long",year:"numeric"})}
        </span>
        <button onClick={()=>setMonth(m=>new Date(m.getFullYear(),m.getMonth()+1,1))}
          style={{ width:28,height:28,borderRadius:7,background:"rgba(255,255,255,.06)",border:"1px solid var(--border)",color:"var(--muted)",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center" }}>›</button>
      </div>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(7,1fr)", gap:2, marginBottom:4 }}>
        {DAYS_LBL.map((d,i)=><div key={i} style={{ textAlign:"center",fontSize:".6rem",color:"var(--dim)",padding:"3px 0" }}>{d}</div>)}
      </div>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(7,1fr)", gap:2 }}>
        {cells.map((day,i)=>(
          <button key={i} onClick={()=>pick(day)} disabled={isDisabled(day)}
            style={{ aspectRatio:"1", borderRadius:7, fontSize:".78rem", cursor:isDisabled(day)||!day?"default":"pointer",
              border:`1.5px solid ${isSelected(day)?"var(--gold)":"transparent"}`,
              background:isSelected(day)?"rgba(212,165,42,.18)":!day||isDisabled(day)?"transparent":"rgba(255,255,255,.03)",
              color:isSelected(day)?"var(--gold)":!day||isDisabled(day)?"rgba(255,255,255,.12)":"var(--text)",
              fontWeight:isSelected(day)?600:400 }}>
            {day||""}
          </button>
        ))}
      </div>
      {value && (
        <div style={{ marginTop:10,padding:"7px 11px",background:"rgba(212,165,42,.1)",border:"1px solid rgba(212,165,42,.25)",borderRadius:"var(--r-sm)",fontSize:".76rem",color:"var(--gold2)" }}>
          ✅ {new Date(value).toLocaleDateString("en-PK",{weekday:"long",day:"numeric",month:"long"})}
        </div>
      )}
    </div>
  );
}

// ── Main HabitTracker ──
export default function HabitTracker() {
  const today    = new Date();
  const todayStr = fmtDate(today);

  const [habits, setHabits] = useState(() => {
    try { const s = localStorage.getItem("ko_habits_v1"); return s ? JSON.parse(s) : defaultHabits(); }
    catch { return defaultHabits(); }
  });

  const [modal,   setModal]   = useState(false);
  const [editIdx, setEditIdx] = useState(null);
  const [form,    setForm]    = useState({ name:"", icon:ICONS[0], color:"green" });
  const [toast,   setToast]   = useState("");
  const [toastV,  setToastV]  = useState(false);
  const [selDate, setSelDate] = useState("");
  const [showCal, setShowCal] = useState(false);

  useEffect(() => {
    try { localStorage.setItem("ko_habits_v1", JSON.stringify(habits)); } catch {}
  }, [habits]);

  // toast helper
  let toastTimer;
  function showToast(msg) {
    setToast(msg); setToastV(true);
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => setToastV(false), 2400);
  }

  // calculations
  function streak(log) {
    let s=0; const d=new Date(today);
    while(true) { if(log[fmtDate(d)]){s++;d.setDate(d.getDate()-1);}else break; }
    return s;
  }
  function bestStreak(log) {
    const keys=Object.keys(log).filter(k=>log[k]).sort();
    if(!keys.length)return 0;
    let best=1,cur=1;
    for(let i=1;i<keys.length;i++){
      const diff=(new Date(keys[i])-new Date(keys[i-1]))/86400000;
      if(diff===1){cur++;if(cur>best)best=cur;}else cur=1;
    }
    return best;
  }
  function perfectStreak() {
    if(!habits.length)return 0;
    let s=0;const d=new Date(today);
    while(true){const k=fmtDate(d);if(habits.every(h=>h.log[k])){s++;d.setDate(d.getDate()-1);}else break;}
    return s;
  }
  function last7(log) {
    return Array.from({length:7},(_,i)=>{
      const d=new Date(today);d.setDate(today.getDate()-(6-i));
      return{key:fmtDate(d),label:DAYS_LBL[d.getDay()],isToday:i===6,done:!!log[fmtDate(d)]};
    });
  }
  function heatmapCells() {
    const WEEKS=16,cells=[];
    const start=new Date(today);start.setDate(today.getDate()-WEEKS*7+1);
    for(let w=0;w<WEEKS;w++){
      const col=[];
      for(let d=0;d<7;d++){
        const dt=new Date(start);dt.setDate(start.getDate()+w*7+d);
        const k=fmtDate(dt);
        const count=habits.filter(h=>h.log[k]).length;
        const total=habits.length;
        let ci=0;
        if(total>0&&count>0){const r=count/total;ci=r<.34?1:r<.67?2:3;}
        col.push({k,ci,isToday:k===todayStr});
      }
      cells.push(col);
    }
    return cells;
  }

  // toggle
  function toggle(idx) {
    setHabits(hs => {
      const next=[...hs];
      const h={...next[idx],log:{...next[idx].log}};
      if(h.log[todayStr]){delete h.log[todayStr];showToast("Unmarked for today");}
      else{h.log[todayStr]=true;showToast(`${h.icon} Done! 🎉`);}
      next[idx]=h; return next;
    });
  }

  // modal
  function openAdd() { setEditIdx(null); setForm({name:"",icon:ICONS[0],color:"green"}); setModal(true); }
  function openEdit(idx) { setEditIdx(idx); setForm({name:habits[idx].name,icon:habits[idx].icon,color:habits[idx].color}); setModal(true); }
  function saveHabit() {
    if(!form.name.trim()){showToast("Enter a habit name");return;}
    if(editIdx!==null){
      setHabits(hs=>hs.map((h,i)=>i===editIdx?{...h,...form}:h));
      showToast("Habit updated!");
    } else {
      setHabits(hs=>[...hs,{id:Date.now(),...form,log:{}}]);
      showToast(`${form.icon} ${form.name} added!`);
    }
    setModal(false);
  }
  function deleteHabit() {
    const name=habits[editIdx].name;
    setHabits(hs=>hs.filter((_,i)=>i!==editIdx));
    showToast(`${name} deleted`); setModal(false);
  }

  const doneToday = habits.filter(h=>h.log[todayStr]).length;
  const maxBest   = habits.length ? Math.max(0,...habits.map(h=>bestStreak(h.log))) : 0;
  const hm        = heatmapCells();

  const inputStyle = {
    width:"100%", padding:"9px 12px", borderRadius:"var(--r-md)",
    border:"1px solid var(--border)", background:"rgba(255,255,255,.04)",
    color:"var(--text)", fontSize:".86rem", outline:"none", fontFamily:"'DM Sans',sans-serif",
  };

  return (
    <div style={{ paddingTop:80, minHeight:"100vh", background:"var(--bg)" }}>
      <div className="container" style={{ paddingTop:32, paddingBottom:80, maxWidth:860 }}>

        {/* ── Header ── */}
        <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:28, flexWrap:"wrap", gap:12 }}>
          <div>
            <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:4 }}>
              <span style={{ fontSize:"1.6rem" }}>🎯</span>
              <h1 style={{ fontFamily:"'Cormorant Garamond',serif", fontSize:"2rem", color:"var(--text)", lineHeight:1 }}>
                Habit <em style={{ color:"var(--gold2)" }}>Tracker</em>
              </h1>
            </div>
            <div style={{ fontSize:".78rem", color:"var(--dim)" }}>
              {today.toLocaleDateString("en-US",{weekday:"long",month:"long",day:"numeric",year:"numeric"})}
            </div>
          </div>
          <div style={{ display:"flex", gap:9 }}>
            <button onClick={()=>setShowCal(v=>!v)}
              style={{ padding:"9px 16px", borderRadius:"var(--r-md)", border:"1px solid var(--border)", background:showCal?"rgba(212,165,42,.1)":"transparent", color:showCal?"var(--gold)":"var(--muted)", fontSize:".83rem", cursor:"pointer", fontFamily:"'DM Sans',sans-serif", transition:"all .2s" }}>
              📅 Plan Ahead
            </button>
            <button onClick={openAdd}
              style={{ padding:"9px 20px", borderRadius:"var(--r-md)", border:"none", background:"linear-gradient(135deg,#22c55e,#16a34a)", color:"#0a1a0a", fontSize:".83rem", fontWeight:600, cursor:"pointer", fontFamily:"'DM Sans',sans-serif", transition:"all .2s" }}>
              + Add Habit
            </button>
          </div>
        </div>

        {/* ── Plan ahead calendar ── */}
        {showCal && (
          <div style={{ marginBottom:20, background:"var(--surface)", border:"1px solid var(--border)", borderRadius:"var(--r-lg)", padding:20 }}>
            <div style={{ fontFamily:"'Cormorant Garamond',serif", fontSize:"1.05rem", color:"var(--text)", marginBottom:14 }}>Plan ahead — pick a focus date</div>
            <DeliveryCalendar value={selDate} onChange={setSelDate}/>
            {selDate && (
              <div style={{ marginTop:12, fontSize:".82rem", color:"var(--muted)" }}>
                Viewing: <strong style={{ color:"var(--gold2)" }}>{new Date(selDate).toLocaleDateString("en-PK",{weekday:"long",day:"numeric",month:"long"})}</strong>
                <button onClick={()=>{setSelDate("");setShowCal(false);}} style={{ marginLeft:10,background:"none",border:"none",color:"var(--dim)",cursor:"pointer",fontSize:".78rem" }}>Clear</button>
              </div>
            )}
          </div>
        )}

        {/* ── Stats ── */}
        <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:12, marginBottom:26 }}>
          {[
            {l:"Today",         v:`${doneToday}/${habits.length}`, sub:`${habits.length?Math.round(doneToday/habits.length*100):0}% done`,             c:"var(--text)"    },
            {l:"Perfect Days",  v:perfectStreak(),                 sub:"all habits done",                                                              c:"var(--gold2)"   },
            {l:"Habits",        v:habits.length,                   sub:"being tracked",                                                                c:"var(--text)"    },
            {l:"Best Streak",   v:maxBest,                         sub:"days in a row",                                                                c:"#22c55e"        },
          ].map(s=>(
            <div key={s.l} style={{ background:"var(--surface)", border:"1px solid var(--border)", borderRadius:"var(--r-lg)", padding:"16px 18px", transition:"all .2s" }}
              onMouseEnter={e=>{e.currentTarget.style.borderColor="var(--border2)";e.currentTarget.style.transform="translateY(-2px)";}}
              onMouseLeave={e=>{e.currentTarget.style.borderColor="var(--border)";e.currentTarget.style.transform="";}}>
              <div style={{ fontSize:".6rem", color:"var(--dim)", textTransform:"uppercase", letterSpacing:".1em", marginBottom:8 }}>{s.l}</div>
              <div style={{ fontFamily:"'Cormorant Garamond',serif", fontSize:"1.9rem", color:s.c, lineHeight:1, marginBottom:3 }}>{s.v}</div>
              <div style={{ fontSize:".68rem", color:"var(--dim)" }}>{s.sub}</div>
            </div>
          ))}
        </div>

        {/* ── Section head ── */}
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:14 }}>
          <div style={{ fontSize:".68rem", color:"var(--dim)", textTransform:"uppercase", letterSpacing:".1em", fontWeight:600 }}>
            {selDate ? `Habits for ${new Date(selDate).toLocaleDateString("en-US",{month:"short",day:"numeric"})}` : "Today's Habits"}
          </div>
          {habits.length>0 && (
            <div style={{ fontSize:".76rem", color:"#22c55e", fontWeight:500 }}>
              {doneToday} of {habits.length} done
            </div>
          )}
        </div>

        {/* ── Habit List ── */}
        {habits.length===0 ? (
          <div style={{ textAlign:"center", padding:"3rem 1rem", border:"1px dashed var(--border2)", borderRadius:"var(--r-lg)", marginBottom:24 }}>
            <div style={{ fontSize:"2.5rem", opacity:.25, marginBottom:12 }}>🎯</div>
            <div style={{ fontFamily:"'Cormorant Garamond',serif", fontSize:"1.2rem", color:"var(--text)", marginBottom:6 }}>No habits yet</div>
            <div style={{ fontSize:".82rem", color:"var(--dim)", marginBottom:18 }}>Click "Add Habit" to start tracking your daily habits</div>
            <button onClick={openAdd} style={{ padding:"9px 20px", borderRadius:"var(--r-md)", border:"none", background:"linear-gradient(135deg,#22c55e,#16a34a)", color:"#0a1a0a", fontSize:".83rem", fontWeight:600, cursor:"pointer" }}>
              + Add your first habit
            </button>
          </div>
        ) : (
          <div style={{ display:"flex", flexDirection:"column", gap:10, marginBottom:26 }}>
            {habits.map((h,idx)=>{
              const c      = getColor(h.color);
              const viewDate = selDate || todayStr;
              const done   = !!h.log[viewDate];
              const s      = streak(h.log);
              const days   = last7(h.log);
              const wkDone = days.filter(d=>d.done).length;
              const pct    = Math.round(wkDone/7*100);

              return (
                <div key={h.id}
                  style={{ background:"var(--surface)", border:`1px solid ${done?"rgba(34,197,94,.25)":"var(--border)"}`, borderRadius:"var(--r-lg)", padding:"16px 18px", transition:"all .25s", position:"relative",
                    background:done?"linear-gradient(135deg,var(--surface),rgba(34,197,94,.04))":"var(--surface)" }}>

                  {/* Edit button */}
                  <button onClick={()=>openEdit(idx)}
                    style={{ position:"absolute", top:14, right:14, width:26, height:26, borderRadius:7, border:"1px solid var(--border)", background:"transparent", color:"var(--dim)", fontSize:".75rem", cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center", opacity:0, transition:"opacity .2s" }}
                    className="edit-trigger">✏</button>

                  {/* Top row */}
                  <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:12 }}>
                    <div style={{ width:38, height:38, borderRadius:10, background:c.bg, display:"flex", alignItems:"center", justifyContent:"center", fontSize:"1.2rem", flexShrink:0 }}>
                      {h.icon}
                    </div>
                    <div style={{ flex:1, minWidth:0 }}>
                      <div style={{ fontSize:".9rem", fontWeight:500, color:"var(--text)", marginBottom:2 }}>{h.name}</div>
                      <div style={{ fontSize:".7rem", color:"var(--muted)", display:"flex", alignItems:"center", gap:7 }}>
                        {s>0 ? <span style={{ color:"#f0cd60" }}>🔥 {s} day streak</span> : <span>Start your streak today</span>}
                        <span style={{ color:"var(--dim)" }}>·</span>
                        <span>{wkDone}/7 this week</span>
                      </div>
                    </div>
                    {/* Check button */}
                    <button onClick={()=>toggle(idx)}
                      style={{ width:32, height:32, borderRadius:"50%", border:`2px solid ${done?c.fill:"var(--border2)"}`, background:done?c.fill:"transparent", cursor:"pointer", flexShrink:0, display:"flex", alignItems:"center", justifyContent:"center", transition:"all .2s", fontSize:"1rem" }}>
                      {done && <span style={{ color:"#0a1a0a", fontSize:".75rem", fontWeight:700 }}>✓</span>}
                    </button>
                  </div>

                  {/* 7-day dots */}
                  <div style={{ display:"flex", gap:4, marginBottom:10 }}>
                    {days.map((d,i)=>(
                      <div key={i} style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:3 }}>
                        <div style={{ width:24, height:24, borderRadius:7, border:`1px solid ${d.done?"transparent":"var(--border)"}`, background:d.done?c.fill:"transparent", outline:d.isToday?"2px solid rgba(255,255,255,.22)":"none", outlineOffset:2, opacity:d.done&&!d.isToday?.6:1, transition:"all .2s" }}/>
                        <span style={{ fontSize:"9px", color:"var(--dim)" }}>{d.label}</span>
                      </div>
                    ))}
                  </div>

                  {/* Progress bar */}
                  <div style={{ height:3, background:"rgba(255,255,255,.06)", borderRadius:3, overflow:"hidden" }}>
                    <div style={{ width:`${pct}%`, height:"100%", background:c.fill, borderRadius:3, transition:"width .4s ease" }}/>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Hover show edit btn via CSS trick */}
        <style>{`.edit-trigger { opacity:0!important; } *:hover > .edit-trigger { opacity:1!important; }`}</style>

        {/* ── 16-Week Heatmap ── */}
        <div style={{ background:"var(--surface)", border:"1px solid var(--border)", borderRadius:"var(--r-lg)", padding:"20px 22px" }}>
          <div style={{ fontSize:".68rem", color:"var(--dim)", textTransform:"uppercase", letterSpacing:".1em", fontWeight:600, marginBottom:14 }}>
            Activity — Last 16 Weeks
          </div>
          <div style={{ overflowX:"auto", paddingBottom:4 }}>
            <div style={{ display:"flex", gap:3, minWidth:"fit-content" }}>
              {hm.map((col,wi)=>(
                <div key={wi} style={{ display:"flex", flexDirection:"column", gap:3 }}>
                  {col.map((cell,di)=>(
                    <div key={di}
                      title={`${cell.k}: ${habits.filter(h=>h.log[cell.k]).length}/${habits.length} habits`}
                      style={{ width:13, height:13, borderRadius:3, background:HM_SHADES[cell.ci], outline:cell.isToday?"1.5px solid rgba(255,255,255,.35)":"none", outlineOffset:1, transition:"all .15s", cursor:"default" }}/>
                  ))}
                </div>
              ))}
            </div>
          </div>
          {/* Legend */}
          <div style={{ display:"flex", alignItems:"center", gap:5, marginTop:10 }}>
            <span style={{ fontSize:".62rem", color:"var(--dim)" }}>Less</span>
            {HM_SHADES.map((bg,i)=><div key={i} style={{ width:12,height:12,borderRadius:3,background:bg }}/>)}
            <span style={{ fontSize:".62rem", color:"var(--dim)" }}>More</span>
          </div>
        </div>
      </div>

      {/* ══ ADD/EDIT MODAL ══ */}
      {modal && (
        <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,.8)", backdropFilter:"blur(10px)", zIndex:900, display:"flex", alignItems:"center", justifyContent:"center", padding:20, animation:"fadeIn .2s ease" }}
          onClick={e=>e.target===e.currentTarget&&setModal(false)}>
          <div style={{ background:"var(--surface)", border:"1px solid var(--border2)", borderRadius:"var(--r-xl)", padding:"26px 28px", width:"100%", maxWidth:400, animation:"scaleIn .22s ease" }}>

            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:20 }}>
              <h2 style={{ fontFamily:"'Cormorant Garamond',serif", fontSize:"1.4rem", color:"var(--text)" }}>
                {editIdx!==null?"Edit Habit":"New Habit"}
              </h2>
              <button onClick={()=>setModal(false)} style={{ width:30,height:30,borderRadius:"50%",background:"rgba(255,255,255,.07)",border:"none",color:"var(--muted)",cursor:"pointer",fontSize:".9rem" }}>✕</button>
            </div>

            {/* Name */}
            <div style={{ marginBottom:16 }}>
              <label style={{ fontSize:".65rem",color:"var(--dim)",textTransform:"uppercase",letterSpacing:".1em",display:"block",marginBottom:6 }}>Habit Name</label>
              <input {...{...inputStyle}} value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))} placeholder="e.g. Morning run, Read 20 mins..." maxLength={40}
                onKeyDown={e=>e.key==="Enter"&&saveHabit()} autoFocus/>
            </div>

            {/* Icon picker */}
            <div style={{ marginBottom:16 }}>
              <label style={{ fontSize:".65rem",color:"var(--dim)",textTransform:"uppercase",letterSpacing:".1em",display:"block",marginBottom:6 }}>Icon</label>
              <div style={{ display:"flex", flexWrap:"wrap", gap:6 }}>
                {ICONS.map(ic=>(
                  <button key={ic} onClick={()=>setForm(f=>({...f,icon:ic}))}
                    style={{ width:36,height:36,borderRadius:8,border:`1.5px solid ${form.icon===ic?"var(--gold)":"var(--border)"}`,background:form.icon===ic?"rgba(212,165,42,.12)":"rgba(255,255,255,.03)",fontSize:"1.1rem",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",transition:"all .15s" }}>
                    {ic}
                  </button>
                ))}
              </div>
            </div>

            {/* Color picker */}
            <div style={{ marginBottom:22 }}>
              <label style={{ fontSize:".65rem",color:"var(--dim)",textTransform:"uppercase",letterSpacing:".1em",display:"block",marginBottom:8 }}>Color</label>
              <div style={{ display:"flex", gap:9, flexWrap:"wrap" }}>
                {COLORS.map(c=>(
                  <button key={c.id} onClick={()=>setForm(f=>({...f,color:c.id}))} title={c.id}
                    style={{ width:28,height:28,borderRadius:"50%",background:c.fill,border:`2.5px solid ${form.color===c.id?"#fff":"transparent"}`,outline:form.color===c.id?`2.5px solid ${c.fill}`:"none",outlineOffset:2,cursor:"pointer",transition:"all .15s" }}/>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div style={{ display:"flex", gap:8, alignItems:"center" }}>
              {editIdx!==null && (
                <button onClick={deleteHabit}
                  style={{ padding:"9px 14px",borderRadius:"var(--r-md)",border:"1px solid rgba(248,113,113,.3)",background:"rgba(248,113,113,.08)",color:"#f87171",fontSize:".82rem",cursor:"pointer",fontFamily:"'DM Sans',sans-serif" }}>
                  Delete
                </button>
              )}
              <button onClick={()=>setModal(false)}
                style={{ padding:"9px 14px",borderRadius:"var(--r-md)",border:"1px solid var(--border)",background:"transparent",color:"var(--muted)",fontSize:".82rem",cursor:"pointer",fontFamily:"'DM Sans',sans-serif",marginLeft:"auto" }}>
                Cancel
              </button>
              <button onClick={saveHabit}
                style={{ padding:"9px 22px",borderRadius:"var(--r-md)",border:"none",background:"linear-gradient(135deg,#22c55e,#16a34a)",color:"#0a1a0a",fontSize:".82rem",fontWeight:600,cursor:"pointer",fontFamily:"'DM Sans',sans-serif" }}>
                {editIdx!==null?"Save Changes →":"Add Habit →"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Toast ── */}
      <div style={{
        position:"fixed", bottom:24, right:24,
        padding:"10px 18px", borderRadius:"var(--r-md)",
        background:"var(--surface2)", border:"1px solid var(--border2)",
        color:"var(--text)", fontSize:".82rem",
        transform:toastV?"translateY(0)":"translateY(20px)",
        opacity:toastV?1:0, transition:"all .25s",
        pointerEvents:"none", zIndex:1000,
      }}>
        {toast}
      </div>

      <style>{`
        @keyframes fadeIn  { from{opacity:0} to{opacity:1} }
        @keyframes scaleIn { from{opacity:0;transform:scale(.93)} to{opacity:1;transform:scale(1)} }
      `}</style>
    </div>
  );
}