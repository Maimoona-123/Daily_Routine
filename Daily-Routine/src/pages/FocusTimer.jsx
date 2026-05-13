// src/pages/FocusTimer.jsx
import { useState, useEffect, useRef, useCallback } from "react";

// ── Constants ──
const MODES = [
  { id:"focus",  label:"Deep Focus",   mins:25, color:"#a8c5b5", desc:"Lock in. No distractions." },
  { id:"short",  label:"Short Break",  mins:5,  color:"#93c5fd", desc:"Breathe. Stretch. Reset." },
  { id:"long",   label:"Long Break",   mins:15, color:"#c9b99a", desc:"Rest well. You earned it." },
  { id:"custom", label:"Custom",       mins:45, color:"#d8b4fe", desc:"Your rules, your rhythm." },
];

const TASKS_KEY  = "ro_focus_tasks";
const STATS_KEY  = "ro_focus_stats";
const LOG_KEY    = "ro_focus_log";

const QUOTES = [
  { text:"The secret of getting ahead is getting started.", author:"Mark Twain" },
  { text:"Focus is not about saying yes — it's about saying no.", author:"Steve Jobs" },
  { text:"Where focus goes, energy flows.", author:"Tony Robbins" },
  { text:"Do the hard work, especially when you don't feel like it.", author:"Seth Godin" },
  { text:"Concentrate all your thoughts upon the work at hand.", author:"Alexander Graham Bell" },
  { text:"It is not enough to be busy. What are we busy about?", author:"Henry David Thoreau" },
  { text:"The ability to concentrate is one form of meditation.", author:"Deepak Chopra" },
];

const SOUNDS = ["🔕 Silent","🌧 Rain","🌊 Ocean","🔥 Fireplace","🎵 Lo-fi","🌿 Forest"];
const AMBIENCE_EMOJIS = { "🔕 Silent":"🔕","🌧 Rain":"🌧️","🌊 Ocean":"🌊","🔥 Fireplace":"🔥","🎵 Lo-fi":"🎵","🌿 Forest":"🌿" };

function pad(n){ return String(n).padStart(2,"0"); }
function today(){ return new Date().toDateString(); }

// ── Icons ──
const Ico = {
  play:   <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" stroke="none"><polygon points="5 3 19 12 5 21 5 3"/></svg>,
  pause:  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" stroke="none"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>,
  reset:  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>,
  skip:   <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="5 4 15 12 5 20 5 4"/><line x1="19" y1="5" x2="19" y2="19"/></svg>,
  plus:   <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>,
  check:  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>,
  trash:  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M9 6V4h6v2"/></svg>,
  flame:  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 17c0 1.657-1.343 3-3 3s-3-1.343-3-3a6 6 0 0 1 3-5.196"/><path d="M15 5.2C13.5 6.5 12 8.5 12 11a4 4 0 0 0 8 0c0-3-1.5-5.5-5-6.8z"/></svg>,
  target: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2" fill="currentColor" stroke="none"/></svg>,
  clock:  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>,
  music:  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>,
  bolt:   <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>,
  trophy: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><polyline points="8 21 12 17 16 21"/><path d="M17 5H7a2 2 0 0 0-2 2v4a6 6 0 0 0 12 0V7a2 2 0 0 0-2-2z"/><path d="M5 9H2"/><path d="M22 9h-3"/></svg>,
};

// ── Animated ring ──
function TimerRing({ pct, size=260, color, running, children }) {
  const stroke = 8;
  const r      = (size - stroke) / 2;
  const circ   = 2 * Math.PI * r;
  const dash   = (pct / 100) * circ;

  return (
    <div style={{ position:"relative", width:size, height:size }}>
      {/* Glow */}
      <div style={{
        position:"absolute", inset:0, borderRadius:"50%",
        background:`radial-gradient(circle, ${color}15 0%, transparent 70%)`,
        pointerEvents:"none",
      }}/>
      <svg width={size} height={size} style={{ transform:"rotate(-90deg)" }}>
        {/* Track */}
        <circle cx={size/2} cy={size/2} r={r} fill="none"
          stroke="rgba(255,255,255,.06)" strokeWidth={stroke}/>
        {/* Ticks */}
        {Array.from({length:60},(_,i)=>{
          const angle = (i/60)*2*Math.PI - Math.PI/2;
          const r1=r+6, r2=r+(i%5===0?12:7);
          return (
            <line key={i}
              x1={size/2+r1*Math.cos(angle)} y1={size/2+r1*Math.sin(angle)}
              x2={size/2+r2*Math.cos(angle)} y2={size/2+r2*Math.sin(angle)}
              stroke={i%5===0?"rgba(255,255,255,.18)":"rgba(255,255,255,.07)"}
              strokeWidth={i%5===0?1.5:1}/>
          );
        })}
        {/* Progress */}
        <circle cx={size/2} cy={size/2} r={r} fill="none"
          stroke={color} strokeWidth={stroke}
          strokeDasharray={`${dash} ${circ}`}
          strokeLinecap="round"
          style={{ transition: running ? "stroke-dasharray 1s linear" : "stroke-dasharray .5s ease" }}/>
        {/* Glowing dot at progress end */}
        {pct > 0 && pct < 100 && (
          <circle
            cx={size/2 + r * Math.cos((dash/circ)*2*Math.PI - Math.PI/2)}
            cy={size/2 + r * Math.sin((dash/circ)*2*Math.PI - Math.PI/2)}
            r={stroke/2+1} fill={color}
            style={{ filter:`drop-shadow(0 0 6px ${color})` }}/>
        )}
      </svg>
      <div style={{
        position:"absolute", inset:0,
        display:"flex", flexDirection:"column",
        alignItems:"center", justifyContent:"center",
      }}>
        {children}
      </div>
    </div>
  );
}

// ── Session log bar chart ──
function SessionChart({ log }) {
  const last7 = Array.from({length:7},(_,i)=>{
    const d=new Date(); d.setDate(d.getDate()-(6-i));
    const ds=d.toDateString();
    const sessions=log.filter(l=>l.date===ds);
    return {
      lbl:["S","M","T","W","T","F","S"][d.getDay()],
      mins:sessions.reduce((s,l)=>s+l.mins,0),
      count:sessions.length,
      isToday:i===6,
    };
  });
  const maxMins=Math.max(...last7.map(d=>d.mins),1);

  return (
    <div style={{ display:"flex", gap:6, alignItems:"flex-end", height:60 }}>
      {last7.map((d,i)=>(
        <div key={i} style={{ flex:1, display:"flex", flexDirection:"column", alignItems:"center", gap:4 }}>
          <div style={{
            width:"100%", borderRadius:"3px 3px 0 0",
            minHeight:d.mins>0?4:0,
            height:`${(d.mins/maxMins)*52}px`,
            background:d.isToday?"rgba(168,197,181,.6)":"rgba(255,255,255,.1)",
            transition:"height .6s ease",
            position:"relative",
          }} title={`${d.mins} min, ${d.count} sessions`}/>
          <span style={{ fontSize:".6rem", color:d.isToday?"#a8c5b5":"rgba(237,236,234,.28)" }}>{d.lbl}</span>
        </div>
      ))}
    </div>
  );
}

// ─────────────── MAIN PAGE ───────────────
export default function FocusTimer() {
  // Timer state
  const [modeIdx,  setModeIdx]  = useState(0);
  const [customMin,setCustomMin]= useState(45);
  const [seconds,  setSeconds]  = useState(MODES[0].mins * 60);
  const [running,  setRunning]  = useState(false);
  const [done,     setDone]     = useState(false);

  // Tasks
  const [tasks,    setTasks]    = useState(()=>{ try{return JSON.parse(localStorage.getItem(TASKS_KEY))||[];}catch{return [];} });
  const [taskText, setTaskText] = useState("");
  const [addingTask,setAddingTask]=useState(false);

  // Stats
  const [stats, setStats] = useState(() => {
  try {
    return JSON.parse(localStorage.getItem(STATS_KEY)) || {
      sessions: 0,
      totalMins: 0,
      todayMins: 0,
      todayDate: ""
    };
  } catch {
    return {
      sessions: 0,
      totalMins: 0,
      todayMins: 0,
      todayDate: ""
    };
  }
});
  const [log,      setLog]      = useState(()=>{ try{return JSON.parse(localStorage.getItem(LOG_KEY))||[];}catch{return [];} });

  // Settings
  const [sound,    setSound]    = useState("🔕 Silent");
  const [autoNext, setAutoNext] = useState(false);
  const [quoteIdx, setQuoteIdx] = useState(0);

  // Session tracking
  const intervalRef  = useRef(null);
  const startTimeRef = useRef(null);
  const sessionMins  = useRef(0);

  const mode         = MODES[modeIdx];
  const totalSecs    = modeIdx === 3 ? customMin * 60 : mode.mins * 60;
  const pct          = ((totalSecs - seconds) / totalSecs) * 100;
  const mins         = Math.floor(seconds / 60);
  const secs         = seconds % 60;

  useEffect(()=>{ localStorage.setItem(TASKS_KEY, JSON.stringify(tasks)); },[tasks]);
  useEffect(()=>{ localStorage.setItem(STATS_KEY, JSON.stringify(stats)); },[stats]);
  useEffect(()=>{ localStorage.setItem(LOG_KEY,   JSON.stringify(log));   },[log]);

  // Rotate quotes every 10s
  useEffect(()=>{
    const t = setInterval(()=>setQuoteIdx(i=>(i+1)%QUOTES.length), 10000);
    return ()=>clearInterval(t);
  },[]);

  // Timer tick
  useEffect(()=>{
    if(running){
      intervalRef.current = setInterval(()=>{
        setSeconds(s=>{
          if(s<=1){
            clearInterval(intervalRef.current);
            handleComplete();
            return 0;
          }
          return s-1;
        });
      },1000);
    } else {
      clearInterval(intervalRef.current);
    }
    return ()=>clearInterval(intervalRef.current);
  },[running]);

  // Update document title
  useEffect(()=>{
    if(running) document.title = `${pad(mins)}:${pad(secs)} — ${mode.label} | RoutineOS`;
    else document.title = "Focus Timer | RoutineOS";
    return ()=>{ document.title = "RoutineOS"; };
  },[running, mins, secs]);

  function handleComplete(){
    setRunning(false);
    setDone(true);
    if(modeIdx === 0){
      const earned = totalSecs/60;
      const td = today();
      setStats(s=>({
        ...s,
        sessions: s.sessions+1,
        totalMins: s.totalMins+earned,
        todayMins: s.todayDate===td ? s.todayMins+earned : earned,
        todayDate: td,
      }));
      setLog(l=>[...l,{date:td,mins:earned,mode:mode.label}]);
      sessionMins.current += earned;
    }
    // Browser notification
    if(Notification.permission==="granted"){
      new Notification("Session complete! 🎯",{body:`${mode.label} finished. Time for a break!`});
    }
  }

  function startStop(){
    if(done){ reset(); return; }
    if(!running && seconds === totalSecs) startTimeRef.current = Date.now();
    setRunning(r=>!r);
    setDone(false);
    // Request notification permission
    if(Notification.permission === "default") Notification.requestPermission();
  }

  function reset(){
    setRunning(false);
    setDone(false);
    setSeconds(totalSecs);
    sessionMins.current = 0;
  }

  function switchMode(i){
    setModeIdx(i);
    setRunning(false);
    setDone(false);
    const newMins = i===3 ? customMin : MODES[i].mins;
    setSeconds(newMins*60);
  }

  function addTask(){
    if(!taskText.trim()) return;
    setTasks(t=>[...t,{id:Date.now(),text:taskText.trim(),done:false}]);
    setTaskText("");
    setAddingTask(false);
  }

  function toggleTask(id){ setTasks(t=>t.map(x=>x.id===id?{...x,done:!x.done}:x)); }
  function deleteTask(id){ setTasks(t=>t.filter(x=>x.id!==id)); }

  const todayStats = stats.todayDate===today()?stats.todayMins:0;
  const todaySessions = log.filter(l=>l.date===today()).length;

  return (
    <div className="ft-wrap">
      <style>{`
        @keyframes ftIn  { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} }
        @keyframes pulse { 0%,100%{opacity:.4} 50%{opacity:1} }
        @keyframes glow  { 0%,100%{box-shadow:0 0 20px var(--c,.3)} 50%{box-shadow:0 0 40px var(--c,.6)} }
        @keyframes tickIn{ from{opacity:0;transform:scale(.8)} to{opacity:1;transform:scale(1)} }
        @keyframes fadeQ { from{opacity:0;transform:translateY(6px)} to{opacity:1;transform:translateY(0)} }

        .ft-wrap {
          height:100%; overflow-y:auto; overflow-x:hidden;
          scrollbar-width:thin; scrollbar-color:rgba(255,255,255,.07) transparent;
        }
        .ft-wrap::-webkit-scrollbar { width:3px; }
        .ft-wrap::-webkit-scrollbar-thumb { background:rgba(255,255,255,.08); border-radius:3px; }

        .ft-root {
          padding:36px 44px 80px; max-width:1060px;
          font-family:'DM Sans',sans-serif;
          animation:ftIn .5s ease both;
        }

        /* ── HEADER ── */
        .ft-hdr { display:flex; align-items:flex-end; justify-content:space-between; margin-bottom:32px; flex-wrap:wrap; gap:14px; }
        .ft-h1  { font-family:'Playfair Display',serif; font-size:clamp(1.8rem,3.5vw,2.4rem); font-weight:400; color:#edecea; line-height:1.1; }
        .ft-h1 em { font-style:italic; color:#a8c5b5; }
        .ft-sub { font-size:.8rem; color:rgba(237,236,234,.32); margin-top:4px; }

        /* ── LAYOUT ── */
        .ft-layout { display:grid; grid-template-columns:1fr 340px; gap:24px; align-items:start; }

        /* ── CENTER PANEL ── */
        .ft-center { display:flex; flex-direction:column; align-items:center; }

        /* ── MODE TABS ── */
        .ft-modes { display:flex; gap:4px; background:rgba(255,255,255,.04); border:1px solid rgba(255,255,255,.08); border-radius:14px; padding:4px; margin-bottom:32px; width:100%; }
        .ft-mode  { flex:1; padding:9px 8px; border-radius:10px; border:none; background:transparent; cursor:pointer; font-family:'DM Sans',sans-serif; font-size:.78rem; color:rgba(237,236,234,.4); transition:all .2s; text-align:center; }
        .ft-mode:hover { color:rgba(237,236,234,.75); background:rgba(255,255,255,.05); }
        .ft-mode.on { color:#0c0c0e; font-weight:500; }

        /* ── TIMER DISPLAY ── */
        .ft-time {
          font-family:'Playfair Display',serif;
          font-size:4.5rem; font-weight:400;
          letter-spacing:-.02em; line-height:1;
          transition:color .4s;
        }
        .ft-time-label {
          font-size:.7rem; letter-spacing:.16em; text-transform:uppercase;
          color:rgba(237,236,234,.32); margin-top:4px;
          animation:pulse 3s ease infinite;
        }
        .ft-session-dots { display:flex; gap:5px; margin-top:12px; }
        .ft-sdot { width:7px; height:7px; border-radius:50%; transition:all .3s; }

        /* ── CONTROLS ── */
        .ft-controls { display:flex; align-items:center; gap:14px; margin-top:28px; }
        .ft-btn-play {
          width:68px; height:68px; border-radius:50%; border:none; cursor:pointer;
          display:flex; align-items:center; justify-content:center;
          transition:all .25s; color:#0c0c0e;
        }
        .ft-btn-play:hover { transform:scale(1.06); }
        .ft-btn-play:active { transform:scale(.97); }
        .ft-btn-sm {
          width:44px; height:44px; border-radius:50%; border:1px solid rgba(255,255,255,.1);
          background:rgba(255,255,255,.05); color:rgba(237,236,234,.55);
          cursor:pointer; display:flex; align-items:center; justify-content:center;
          transition:all .2s;
        }
        .ft-btn-sm:hover { background:rgba(255,255,255,.1); color:#edecea; border-color:rgba(255,255,255,.2); }

        /* ── QUOTE ── */
        .ft-quote {
          margin-top:28px; max-width:340px; text-align:center;
          animation:fadeQ .6s ease both;
        }
        .ft-quote-text { font-family:'Playfair Display',serif; font-size:.95rem; color:rgba(237,236,234,.4); font-style:italic; line-height:1.6; }
        .ft-quote-author { font-size:.68rem; color:rgba(237,236,234,.22); margin-top:6px; letter-spacing:.06em; }

        /* ── RIGHT SIDEBAR ── */
        .ft-side { display:flex; flex-direction:column; gap:16px; }

        /* ── STAT CARD ── */
        .ft-card { background:#16161a; border:1px solid rgba(255,255,255,.07); border-radius:14px; padding:18px 20px; }
        .ft-card-title { font-size:.65rem; letter-spacing:.14em; text-transform:uppercase; color:rgba(237,236,234,.28); margin-bottom:14px; display:flex; align-items:center; gap:6px; }

        /* Stats row */
        .ft-stats-row { display:grid; grid-template-columns:repeat(3,1fr); gap:8px; }
        .ft-stat { background:rgba(255,255,255,.03); border:1px solid rgba(255,255,255,.06); border-radius:10px; padding:11px 12px; text-align:center; }
        .ft-stat-val { font-family:'Playfair Display',serif; font-size:1.5rem; color:#edecea; line-height:1; }
        .ft-stat-lbl { font-size:.58rem; color:rgba(237,236,234,.28); margin-top:3px; text-transform:uppercase; letter-spacing:.05em; }

        /* ── TASK LIST ── */
        .ft-task { display:flex; align-items:center; gap:9px; padding:9px 10px; border-radius:9px; transition:background .15s; }
        .ft-task:hover { background:rgba(255,255,255,.04); }
        .ft-task-chk { width:20px; height:20px; border-radius:6px; border:1.5px solid rgba(255,255,255,.18); background:transparent; flex-shrink:0; cursor:pointer; display:flex; align-items:center; justify-content:center; transition:all .2s; color:#0c0c0e; }
        .ft-task-txt { flex:1; font-size:.83rem; color:rgba(237,236,234,.65); transition:all .2s; }
        .ft-task.done .ft-task-txt { color:rgba(237,236,234,.28); text-decoration:line-through; }
        .ft-task-del { background:none; border:none; cursor:pointer; color:rgba(237,236,234,.2); padding:3px; border-radius:5px; line-height:0; transition:all .15s; opacity:0; }
        .ft-task:hover .ft-task-del { opacity:1; }
        .ft-task-del:hover { color:#f87171; background:rgba(248,113,113,.1); }

        /* ── ADD TASK ── */
        .ft-add-row { display:flex; gap:6px; margin-top:8px; }
        .ft-add-inp { flex:1; padding:8px 11px; border-radius:8px; background:rgba(255,255,255,.05); border:1px solid rgba(255,255,255,.1); color:#edecea; font-family:'DM Sans',sans-serif; font-size:.83rem; outline:none; transition:border-color .2s; }
        .ft-add-inp:focus { border-color:rgba(168,197,181,.4); }
        .ft-add-inp::placeholder { color:rgba(237,236,234,.2); }
        .ft-add-go { padding:8px 12px; border-radius:8px; border:none; background:#a8c5b5; color:#0c0c0e; cursor:pointer; font-size:.8rem; font-family:'DM Sans',sans-serif; font-weight:500; transition:all .2s; white-space:nowrap; }
        .ft-add-go:hover { background:#bdd4c7; }

        /* ── SOUND SELECTOR ── */
        .ft-sounds { display:grid; grid-template-columns:repeat(3,1fr); gap:5px; }
        .ft-snd { padding:7px 4px; border-radius:8px; border:1px solid rgba(255,255,255,.08); background:transparent; cursor:pointer; font-size:.75rem; color:rgba(237,236,234,.4); transition:all .2s; text-align:center; font-family:'DM Sans',sans-serif; }
        .ft-snd:hover { background:rgba(255,255,255,.06); color:rgba(237,236,234,.7); }
        .ft-snd.on { background:rgba(168,197,181,.12); border-color:rgba(168,197,181,.3); color:#a8c5b5; }

        /* ── TOGGLE ── */
        .ft-toggle { width:38px; height:22px; border-radius:11px; border:none; cursor:pointer; position:relative; transition:background .25s; flex-shrink:0; }
        .ft-toggle-knob { position:absolute; top:2px; left:2px; width:18px; height:18px; border-radius:50%; background:#fff; transition:left .25s; display:block; box-shadow:0 1px 3px rgba(0,0,0,.3); }

        /* ── DONE OVERLAY ── */
        .ft-done { position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:8px; border-radius:50%; background:rgba(12,12,14,.5); backdrop-filter:blur(4px); animation:tickIn .4s ease; }

        /* ── CUSTOM INPUT ── */
        .ft-custom-row { display:flex; align-items:center; gap:10px; padding:10px 14px; background:rgba(255,255,255,.03); border-radius:10px; border:1px solid rgba(255,255,255,.08); }

        @media(max-width:900px){
          .ft-layout { grid-template-columns:1fr; }
          .ft-center { margin:0 auto; }
          .ft-root { padding:24px 20px 80px; }
        }
      `}</style>

      <div className="ft-root">
        {/* HEADER */}
        <div className="ft-hdr">
          <div>
            <h1 className="ft-h1">Deep <em>Focus</em></h1>
            <p className="ft-sub">Pomodoro timer with session tracking · {todaySessions} sessions today · {Math.round(todayStats)} mins focused</p>
          </div>
          {/* Today stats chips */}
          <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
            {[
              {ico:Ico.flame, val:`${todaySessions}`, lbl:"today",  c:"#fcd34d"},
              {ico:Ico.clock, val:`${Math.round(todayStats)}m`, lbl:"focused", c:"#a8c5b5"},
              {ico:Ico.bolt,  val:`${stats.sessions}`, lbl:"total",  c:"#93c5fd"},
            ].map(s=>(
              <div key={s.lbl} style={{display:"flex",alignItems:"center",gap:6,padding:"6px 12px",borderRadius:20,background:"rgba(255,255,255,.05)",border:"1px solid rgba(255,255,255,.09)"}}>
                <span style={{color:s.c,lineHeight:0}}>{s.ico}</span>
                <span style={{fontFamily:"'Playfair Display',serif",fontSize:".95rem",color:s.c}}>{s.val}</span>
                <span style={{fontSize:".65rem",color:"rgba(237,236,234,.35)"}}>{s.lbl}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="ft-layout">
          {/* ── CENTER ── */}
          <div className="ft-center">
            {/* Mode tabs */}
            <div className="ft-modes">
              {MODES.map((m,i)=>(
                <button key={m.id} className={`ft-mode${modeIdx===i?" on":""}`}
                  style={modeIdx===i?{background:m.color,color:"#0c0c0e"}:{}}
                  onClick={()=>switchMode(i)}>
                  {m.label}
                </button>
              ))}
            </div>

            {/* Custom duration */}
            {modeIdx===3 && (
              <div className="ft-custom-row" style={{marginBottom:24,width:"100%",maxWidth:360}}>
                <span style={{fontSize:".78rem",color:"rgba(237,236,234,.45)"}}>Duration:</span>
                <input type="range" min={5} max={120} step={5} value={customMin}
                  onChange={e=>{
                    const v=Number(e.target.value);
                    setCustomMin(v);
                    if(!running){ setSeconds(v*60); }
                  }}
                  style={{flex:1,accentColor:"#d8b4fe",cursor:"pointer"}}/>
                <span style={{fontFamily:"'Playfair Display',serif",fontSize:"1.1rem",color:"#d8b4fe",minWidth:40}}>{customMin}m</span>
              </div>
            )}

            {/* Timer ring */}
            <TimerRing pct={pct} size={280} color={mode.color} running={running}>
              {done ? (
                <div className="ft-done">
                  <div style={{fontSize:"2.5rem"}}>🎯</div>
                  <div style={{fontFamily:"'Playfair Display',serif",fontSize:"1.1rem",color:mode.color}}>Complete!</div>
                  <div style={{fontSize:".72rem",color:"rgba(237,236,234,.4)"}}>Tap to reset</div>
                </div>
              ) : (
                <>
                  <div className="ft-time" style={{color:running?mode.color:"#edecea"}}>
                    {pad(mins)}:{pad(secs)}
                  </div>
                  <div className="ft-time-label">{mode.label}</div>
                  {/* Pomodoro dots */}
                  <div className="ft-session-dots">
                    {Array.from({length:4},(_,i)=>(
                      <div key={i} className="ft-sdot"
                        style={{
                          background: i < (stats.sessions % 4)
                            ? mode.color
                            : "rgba(255,255,255,.1)",
                          boxShadow: i < (stats.sessions % 4) ? `0 0 6px ${mode.color}` : "none",
                        }}/>
                    ))}
                  </div>
                </>
              )}
            </TimerRing>

            {/* Controls */}
            <div className="ft-controls">
              <button className="ft-btn-sm" onClick={reset} title="Reset">{Ico.reset}</button>
              <button className="ft-btn-play"
                style={{
                  background:mode.color,
                  boxShadow:running?`0 0 32px ${mode.color}66`:"none",
                  transform:running?"scale(1.04)":"scale(1)",
                }}
                onClick={startStop}>
                {done ? Ico.reset : running ? Ico.pause : Ico.play}
              </button>
              <button className="ft-btn-sm" onClick={()=>switchMode((modeIdx+1)%MODES.length)} title="Next mode">{Ico.skip}</button>
            </div>

            {/* Mode description */}
            <div style={{marginTop:14,fontSize:".8rem",color:"rgba(237,236,234,.35)",fontStyle:"italic"}}>
              {mode.desc}
            </div>

            {/* Quote */}
            <div className="ft-quote" key={quoteIdx}>
              <div className="ft-quote-text">"{QUOTES[quoteIdx].text}"</div>
              <div className="ft-quote-author">— {QUOTES[quoteIdx].author}</div>
            </div>
          </div>

          {/* ── RIGHT SIDEBAR ── */}
          <div className="ft-side">

            {/* Stats card */}
            <div className="ft-card">
              <div className="ft-card-title">{Ico.trophy} Session stats</div>
              <div className="ft-stats-row">
                {[
                  {lbl:"Today",   val:todaySessions,            sub:"sessions"},
                  {lbl:"Minutes", val:Math.round(todayStats),   sub:"focused"},
                  {lbl:"Total",   val:stats.sessions,           sub:"sessions"},
                ].map(s=>(
                  <div key={s.lbl} className="ft-stat">
                    <div className="ft-stat-val">{s.val}</div>
                    <div className="ft-stat-lbl">{s.lbl}</div>
                  </div>
                ))}
              </div>
              {/* Weekly chart */}
              <div style={{marginTop:16}}>
                <div style={{fontSize:".62rem",color:"rgba(237,236,234,.25)",letterSpacing:".1em",textTransform:"uppercase",marginBottom:10}}>This week</div>
                <SessionChart log={log}/>
              </div>
            </div>

            {/* Auto-next + sound */}
            <div className="ft-card">
              <div className="ft-card-title">{Ico.music} Ambience & settings</div>
              <div className="ft-sounds">
                {SOUNDS.map(s=>(
                  <button key={s} className={`ft-snd${sound===s?" on":""}`} onClick={()=>setSound(s)}>{s}</button>
                ))}
              </div>
              <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginTop:14,paddingTop:12,borderTop:"1px solid rgba(255,255,255,.05)"}}>
                <div>
                  <div style={{fontSize:".82rem",color:"#edecea",marginBottom:2}}>Auto-start breaks</div>
                  <div style={{fontSize:".7rem",color:"rgba(237,236,234,.3)"}}>Automatically start after session ends</div>
                </div>
                <button className="ft-toggle"
                  style={{background:autoNext?"#a8c5b5":"rgba(255,255,255,.1)"}}
                  onClick={()=>setAutoNext(n=>!n)}>
                  <span className="ft-toggle-knob" style={{left:autoNext?18:2}}/>
                </button>
              </div>
            </div>

            {/* Focus tasks */}
            <div className="ft-card">
              <div className="ft-card-title">{Ico.target} Session tasks</div>
              <div style={{display:"flex",flexDirection:"column",gap:2,marginBottom:4}}>
                {tasks.length===0&&!addingTask&&(
                  <div style={{fontSize:".78rem",color:"rgba(237,236,234,.25)",padding:"8px 10px",fontStyle:"italic"}}>
                    Add tasks to focus on this session...
                  </div>
                )}
                {tasks.map(t=>(
                  <div key={t.id} className={`ft-task${t.done?" done":""}`}>
                    <button className="ft-task-chk"
                      style={t.done?{background:"#a8c5b5",borderColor:"#a8c5b5"}:{}}
                      onClick={()=>toggleTask(t.id)}>
                      {t.done&&Ico.check}
                    </button>
                    <span className="ft-task-txt">{t.text}</span>
                    <button className="ft-task-del" onClick={()=>deleteTask(t.id)}>{Ico.trash}</button>
                  </div>
                ))}
              </div>

              {addingTask ? (
                <div className="ft-add-row">
                  <input className="ft-add-inp" placeholder="What are you working on?" value={taskText}
                    onChange={e=>setTaskText(e.target.value)}
                    onKeyDown={e=>{ if(e.key==="Enter") addTask(); if(e.key==="Escape") setAddingTask(false); }}
                    autoFocus/>
                  <button className="ft-add-go" onClick={addTask}>Add</button>
                </div>
              ):(
                <button onClick={()=>setAddingTask(true)}
                  style={{display:"flex",alignItems:"center",gap:6,padding:"7px 10px",borderRadius:8,border:"1px dashed rgba(168,197,181,.2)",background:"transparent",color:"rgba(168,197,181,.55)",fontFamily:"'DM Sans',sans-serif",fontSize:".78rem",cursor:"pointer",transition:"all .2s",width:"100%",marginTop:4}}
                  onMouseEnter={e=>{e.currentTarget.style.background="rgba(168,197,181,.07)";e.currentTarget.style.color="#a8c5b5";}}
                  onMouseLeave={e=>{e.currentTarget.style.background="transparent";e.currentTarget.style.color="rgba(168,197,181,.55)";}}>
                  {Ico.plus} Add task
                </button>
              )}
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}