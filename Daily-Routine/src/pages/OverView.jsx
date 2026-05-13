// src/pages/OverviewPage.jsx
import { useState, useEffect, useRef } from "react";

function getGreeting() {
  const h = new Date().getHours();
  if (h >= 5  && h < 12) return { text:"Good morning",   emoji:"☀️", color:"#fcd34d" };
  if (h >= 12 && h < 17) return { text:"Good afternoon", emoji:"🌤️", color:"#f9a8d4" };
  if (h >= 17 && h < 21) return { text:"Good evening",   emoji:"🌇", color:"#c9b99a" };
  return                         { text:"Good night",     emoji:"🌙", color:"#93c5fd" };
}
function getDate() {
  return new Date().toLocaleDateString("en-US",{ weekday:"long", month:"long", day:"numeric" });
}

const Ico = {
  flame:  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2C6 9 4 13 4 16a8 8 0 0 0 16 0c0-3-2-7-8-14z"/></svg>,
  check:  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>,
  clock:  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>,
  target: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2" fill="currentColor" stroke="none"/></svg>,
  drop:   <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2C6 9 4 13 4 16a8 8 0 0 0 16 0c0-3-2-7-8-14z"/></svg>,
  plus:   <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>,
  trash:  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/></svg>,
  edit:   <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>,
  smile:  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><line x1="9" y1="9" x2="9.01" y2="9" strokeWidth="2.5"/><line x1="15" y1="9" x2="15.01" y2="9" strokeWidth="2.5"/></svg>,
  play:   <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" stroke="none"><polygon points="5 3 19 12 5 21 5 3"/></svg>,
  pause:  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" stroke="none"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>,
  reset:  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 .49-4"/></svg>,
  pen:    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>,
};

function Ring({ pct, size=56, stroke=4, color="#a8c5b5", children }) {
  const r=(size-stroke)/2, circ=2*Math.PI*r, dash=(pct/100)*circ;
  return (
    <div style={{ width:size, height:size, position:"relative", flexShrink:0 }}>
      <svg width={size} height={size} style={{ transform:"rotate(-90deg)" }}>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={stroke}/>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth={stroke}
          strokeDasharray={`${dash} ${circ}`} strokeLinecap="round"
          style={{ transition:"stroke-dasharray 0.8s ease" }}/>
      </svg>
      <div style={{ position:"absolute", inset:0, display:"flex", alignItems:"center", justifyContent:"center" }}>{children}</div>
    </div>
  );
}

const HABIT_COLORS = ["#a8c5b5","#c9b99a","#93c5fd","#f9a8d4","#86efac","#fcd34d","#f87171","#d8b4fe"];

// ── HABITS CARD ──
function HabitsCard() {
  const SK = "ro_habits";
  const [habits, setHabits] = useState(() => {
    try { return JSON.parse(localStorage.getItem(SK)) || [
      { id:1, name:"Morning meditation", done:false, color:"#a8c5b5" },
      { id:2, name:"30-min workout",     done:false, color:"#c9b99a" },
      { id:3, name:"Read 20 minutes",    done:false, color:"#93c5fd" },
      { id:4, name:"No social media",    done:false, color:"#f9a8d4" },
    ]; } catch { return []; }
  });
  const [addOpen,  setAddOpen]  = useState(false);
  const [newName,  setNewName]  = useState("");
  const [newColor, setNewColor] = useState(HABIT_COLORS[0]);
  const [editId,   setEditId]   = useState(null);
  const [editName, setEditName] = useState("");

  useEffect(()=>{ localStorage.setItem(SK, JSON.stringify(habits)); },[habits]);

  const done = habits.filter(h=>h.done).length;
  const pct  = habits.length ? Math.round((done/habits.length)*100) : 0;

  return (
    <div className="db-card">
      <div className="db-card-head">
        <div className="db-card-title">
          <span className="db-card-ico" style={{background:"rgba(168,197,181,0.12)",color:"#a8c5b5"}}>{Ico.check}</span>
          Today's Habits
        </div>
        <div style={{display:"flex",alignItems:"center",gap:8}}>
          <div className="db-card-badge">{done}/{habits.length}</div>
          <button className="db-add-btn" onClick={()=>setAddOpen(o=>!o)}>{Ico.plus} Add</button>
        </div>
      </div>
      <div className="db-progress-bar"><div className="db-progress-fill" style={{width:`${pct}%`,background:"#a8c5b5"}}/></div>
      {addOpen && (
        <div className="db-add-form">
          <input className="db-add-input" placeholder="Habit name e.g. Drink water"
            value={newName} onChange={e=>setNewName(e.target.value)}
            onKeyDown={e=>e.key==="Enter"&&(setHabits(h=>[...h,{id:Date.now(),name:newName.trim(),done:false,color:newColor}]),setNewName(""),setAddOpen(false))} autoFocus/>
          <div style={{display:"flex",gap:6,marginBottom:10,flexWrap:"wrap"}}>
            {HABIT_COLORS.map(c=>(
              <button key={c} onClick={()=>setNewColor(c)} style={{
                width:20,height:20,borderRadius:"50%",border:"none",background:c,cursor:"pointer",
                outline:newColor===c?"2px solid #fff":"2px solid transparent",outlineOffset:2,transition:"outline 0.15s"
              }}/>
            ))}
          </div>
          <button className="db-add-confirm" onClick={()=>{
            if(!newName.trim()) return;
            setHabits(h=>[...h,{id:Date.now(),name:newName.trim(),done:false,color:newColor}]);
            setNewName(""); setAddOpen(false);
          }}>Add habit →</button>
        </div>
      )}
      <div className="db-habit-list">
        {habits.map(h=>(
          <div key={h.id} className={`db-habit-row${h.done?" done":""}`}>
            <div className="db-habit-check" onClick={()=>setHabits(p=>p.map(x=>x.id===h.id?{...x,done:!x.done}:x))}
              style={{borderColor:h.done?h.color:undefined,background:h.done?h.color:undefined}}>
              {h.done && <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#0c0c0e" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>}
            </div>
            {editId===h.id ? (
              <input className="db-habit-edit-input" value={editName}
                onChange={e=>setEditName(e.target.value)}
                onKeyDown={e=>{ if(e.key==="Enter"){setHabits(p=>p.map(x=>x.id===h.id?{...x,name:editName}:x));setEditId(null);} if(e.key==="Escape") setEditId(null); }}
                onBlur={()=>{setHabits(p=>p.map(x=>x.id===h.id?{...x,name:editName}:x));setEditId(null);}} autoFocus/>
            ) : (
              <span className="db-habit-name" onClick={()=>setHabits(p=>p.map(x=>x.id===h.id?{...x,done:!x.done}:x))}>{h.name}</span>
            )}
            <div className="db-habit-dot" style={{background:h.color,opacity:h.done?0.7:0.25}}/>
            <div className="db-habit-actions">
              <button className="db-icon-btn" onClick={()=>{setEditId(h.id);setEditName(h.name);}} title="Edit">{Ico.edit}</button>
              <button className="db-icon-btn danger" onClick={()=>setHabits(p=>p.filter(x=>x.id!==h.id))} title="Delete">{Ico.trash}</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── WATER TRACKER ──
function WaterTracker() {
  const SK = "ro_water";
  const GOAL = 8;
  const [glasses, setGlasses] = useState(()=>{
    try {
      const saved = JSON.parse(localStorage.getItem(SK));
      // Reset if saved date is not today
      if (saved?.date === new Date().toDateString()) return saved.count;
      return 0;
    } catch { return 0; }
  });

  useEffect(()=>{
    localStorage.setItem(SK, JSON.stringify({ count: glasses, date: new Date().toDateString() }));
  },[glasses]);

  const pct      = Math.round((glasses/GOAL)*100);
  const msgs     = [
    "Start your day with a glass of water! 💧",
    "Great start! Keep going 🌊",
    "25% done — you're on track! 💪",
    "Halfway there, amazing! ⚡",
    "More than halfway — keep it up! 🌟",
    "Almost there, just a bit more! 🎯",
    "So close! One more glass! 🏆",
    "One last one! You've got this! 🔥",
    "Goal achieved! You're hydrated! 🎉",
  ];
  const msg = msgs[Math.min(glasses, msgs.length-1)];

  // Colors for each glass state
  const glassColors = [
    "#93c5fd","#60b4f8","#38a3f5","#0e8ff0",
    "#0077dd","#0062c2","#0050a8","#003f90",
  ];

  return (
    <div className="db-card">
      <div className="db-card-head">
        <div className="db-card-title">
          <span className="db-card-ico" style={{background:"rgba(147,197,253,0.12)",color:"#93c5fd"}}>{Ico.drop}</span>
          Water Tracker
        </div>
        <span style={{fontSize:"0.72rem",color:"rgba(237,236,234,0.3)"}}>Daily goal: {GOAL} glasses</span>
      </div>

      {/* Big number display */}
      <div className="wt-hero">
        <div className="wt-num-wrap">
          <span className="wt-num" style={{color: glasses>=GOAL?"#86efac":"#93c5fd"}}>{glasses}</span>
          <span className="wt-denom">/{GOAL}</span>
        </div>
        <div className="wt-ring-wrap">
          <svg width="72" height="72" style={{transform:"rotate(-90deg)"}}>
            <circle cx="36" cy="36" r="30" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="5"/>
            <circle cx="36" cy="36" r="30" fill="none"
              stroke={glasses>=GOAL?"#86efac":"#93c5fd"} strokeWidth="5"
              strokeDasharray={`${(pct/100)*2*Math.PI*30} ${2*Math.PI*30}`}
              strokeLinecap="round" style={{transition:"stroke-dasharray 0.6s ease"}}/>
          </svg>
          <div style={{position:"absolute",inset:0,display:"flex",alignItems:"center",justifyContent:"center",
            fontSize:"0.72rem",color:"rgba(237,236,234,0.45)"}}>
            {pct}%
          </div>
        </div>
      </div>

      {/* Glass grid — click each glass to toggle */}
      <div className="wt-grid">
        {Array.from({length:GOAL},(_,i)=>(
          <button key={i} className={`wt-glass${i<glasses?" filled":""}`}
            onClick={()=>setGlasses(g=> i<g ? i : i+1)}
            title={`Glass ${i+1}`}
            style={ i<glasses ? { background: glassColors[i], borderColor: glassColors[i]+"88" } : {} }>
            <svg width="18" height="22" viewBox="0 0 18 22" fill="none">
              {/* Glass shape */}
              <path d="M2 2h14l-2 16a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2L2 2z"
                fill={i<glasses?"rgba(255,255,255,0.25)":"rgba(255,255,255,0.04)"}
                stroke={i<glasses?"rgba(255,255,255,0.5)":"rgba(255,255,255,0.15)"}
                strokeWidth="1.2"/>
              {/* Water fill inside glass */}
              {i<glasses && (
                <path d="M4.2 11h9.6l-1.2 9a1 1 0 0 1-1 0.9H6.4a1 1 0 0 1-1-0.9L4.2 11z"
                  fill="rgba(255,255,255,0.3)"/>
              )}
            </svg>
          </button>
        ))}
      </div>

      {/* Message */}
      <div className="wt-msg" style={{color: glasses>=GOAL?"#86efac":"rgba(237,236,234,0.4)"}}>
        {msg}
      </div>

      {/* Controls */}
      <div className="wt-controls">
        <button className="wt-btn minus" onClick={()=>setGlasses(g=>Math.max(0,g-1))}
          disabled={glasses===0}>
          − Remove glass
        </button>
        <button className="wt-btn plus" onClick={()=>setGlasses(g=>Math.min(GOAL,g+1))}
          disabled={glasses===GOAL}
          style={{background: glasses>=GOAL?"rgba(134,239,172,0.15)":"rgba(147,197,253,0.15)",
                  color: glasses>=GOAL?"#86efac":"#93c5fd",
                  borderColor: glasses>=GOAL?"rgba(134,239,172,0.3)":"rgba(147,197,253,0.3)"}}>
          + Add glass
        </button>
      </div>
    </div>
  );
}

// ── TASK ROW with edit ──
function TaskRow({ id, text, priority, done, onToggle, onDelete, onEdit }) {
  const [editing,  setEditing]  = useState(false);
  const [editText, setEditText] = useState(text);
  const colors = { high:"#f87171", mid:"#fbbf24", low:"#a8c5b5" };

  function saveEdit() {
    if (editText.trim()) onEdit(editText.trim());
    setEditing(false);
  }

  return (
    <div className={`db-task-row${done?" done":""}`}>
      <div className="db-task-check" onClick={onToggle}
        style={{borderColor:done?colors[priority]:undefined,background:done?colors[priority]:undefined}}>
        {done && <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="#0c0c0e" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>}
      </div>
      {editing ? (
        <input className="db-habit-edit-input" value={editText}
          onChange={e=>setEditText(e.target.value)}
          onKeyDown={e=>{ if(e.key==="Enter") saveEdit(); if(e.key==="Escape") setEditing(false); }}
          onBlur={saveEdit} autoFocus style={{flex:1}}/>
      ) : (
        <span className="db-task-text" onClick={onToggle}>{text}</span>
      )}
      <span className="db-task-pill" style={{color:colors[priority],borderColor:colors[priority]+"44",background:colors[priority]+"12"}}>{priority}</span>
      <div className="db-habit-actions">
        <button className="db-icon-btn" onClick={()=>{setEditing(true);setEditText(text);}} title="Edit">{Ico.edit}</button>
        <button className="db-icon-btn danger" onClick={onDelete} title="Delete">{Ico.trash}</button>
      </div>
    </div>
  );
}

// ── MOOD DATA ──
const MOODS = [
  { emoji:"😔", label:"Sad",     color:"#93c5fd", msg:"It's okay to have tough days. You've got this 💙" },
  { emoji:"😐", label:"Meh",     color:"#c9b99a", msg:"Neutral days are still days forward 🌿" },
  { emoji:"🙂", label:"Good",    color:"#86efac", msg:"Good vibes! Keep that energy going 🌱" },
  { emoji:"😊", label:"Happy",   color:"#fcd34d", msg:"You're glowing today! Make it count ✨" },
  { emoji:"🤩", label:"Amazing", color:"#f9a8d4", msg:"UNSTOPPABLE! This is your day 🚀" },
];

// ── POMODORO TIMER ──
function FocusTimer() {
  const MODES = [
    { label:"Focus",       mins:25, color:"#93c5fd" },
    { label:"Short break", mins:5,  color:"#86efac" },
    { label:"Long break",  mins:15, color:"#c9b99a" },
  ];
  const [modeIdx,  setModeIdx]  = useState(0);
  const [seconds,  setSeconds]  = useState(MODES[0].mins*60);
  const [running,  setRunning]  = useState(false);
  const [sessions, setSessions] = useState(0);
  const ref = useRef(null);
  const mode=MODES[modeIdx], total=mode.mins*60, pct=((total-seconds)/total)*100;
  const mm=String(Math.floor(seconds/60)).padStart(2,"0"), ss=String(seconds%60).padStart(2,"0");
  useEffect(()=>{
    if(running){ ref.current=setInterval(()=>{ setSeconds(s=>{ if(s<=1){ clearInterval(ref.current); setRunning(false); if(modeIdx===0) setSessions(n=>n+1); return 0; } return s-1; }); },1000); } else clearInterval(ref.current);
    return()=>clearInterval(ref.current);
  },[running]);
  const r=54,circ=2*Math.PI*r,dash=(pct/100)*circ;
  return (
    <div className="db-card">
      <div className="db-card-head">
        <div className="db-card-title"><span className="db-card-ico" style={{background:"rgba(147,197,253,0.12)",color:"#93c5fd"}}>{Ico.clock}</span>Focus Timer</div>
        <span className="db-timer-sessions">🍅 {sessions} sessions</span>
      </div>
      <div className="db-timer-tabs">
        {MODES.map((m,i)=>(
          <button key={m.label} className={`db-timer-tab${modeIdx===i?" active":""}`}
            style={modeIdx===i?{color:m.color,borderColor:m.color+"44",background:m.color+"12"}:{}}
            onClick={()=>{clearInterval(ref.current);setRunning(false);setModeIdx(i);setSeconds(MODES[i].mins*60);}}>{m.label}</button>
        ))}
      </div>
      <div className="db-timer-ring-wrap">
        <svg width="128" height="128" style={{transform:"rotate(-90deg)"}}>
          <circle cx="64" cy="64" r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="6"/>
          <circle cx="64" cy="64" r={r} fill="none" stroke={mode.color} strokeWidth="6"
            strokeDasharray={`${dash} ${circ}`} strokeLinecap="round" style={{transition:"stroke-dasharray 0.5s ease"}}/>
        </svg>
        <div className="db-timer-display">
          <span className="db-timer-time" style={{color:mode.color}}>{mm}:{ss}</span>
          <span className="db-timer-mode">{mode.label}</span>
        </div>
      </div>
      <div className="db-timer-controls">
        <button className="db-timer-btn-sm" onClick={()=>{clearInterval(ref.current);setRunning(false);setSeconds(mode.mins*60);}}>{Ico.reset}</button>
        <button className="db-timer-btn-main" style={{background:mode.color}} onClick={()=>setRunning(r=>!r)}>
          {running?Ico.pause:Ico.play}{running?"Pause":"Start"}
        </button>
      </div>
    </div>
  );
}

// ── JOURNAL ──
function JournalCard() {
  const SK="ro_journal";
  const PROMPTS=["What are you grateful for today?","What made you smile today?","What's one thing you want to improve?","What did you learn today?","What are you proud of this week?"];
  const [promptIdx,setPromptIdx]=useState(0);
  const [text,setText]=useState("");
  const [saved,setSaved]=useState(false);
  const [entries,setEntries]=useState(()=>{ try{return JSON.parse(localStorage.getItem(SK))||[];}catch{return[];} });
  useEffect(()=>{ localStorage.setItem(SK,JSON.stringify(entries)); },[entries]);
  function save(){
    if(!text.trim()) return;
    setEntries(e=>[{id:Date.now(),text:text.trim(),prompt:PROMPTS[promptIdx],date:new Date().toLocaleDateString("en-US",{month:"short",day:"numeric"}),time:new Date().toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"})},...e]);
    setText(""); setSaved(true); setTimeout(()=>setSaved(false),2000);
  }
  return (
    <div className="db-card">
      <div className="db-card-head">
        <div className="db-card-title"><span className="db-card-ico" style={{background:"rgba(168,197,181,0.12)",color:"#a8c5b5"}}>{Ico.pen}</span>Daily Journal</div>
        <button className="db-add-btn" onClick={()=>setPromptIdx(i=>(i+1)%PROMPTS.length)}>New prompt ↻</button>
      </div>
      <div className="db-journal-prompt"><span className="db-journal-prompt-ico">✦</span>{PROMPTS[promptIdx]}</div>
      <textarea className="db-journal-textarea" rows={3} placeholder="Write your thoughts here..." value={text} onChange={e=>setText(e.target.value)}/>
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginTop:10}}>
        <span style={{fontSize:"0.7rem",color:"rgba(237,236,234,0.25)"}}>{text.length} chars</span>
        <button className="db-journal-save" onClick={save} style={{background:saved?"#86efac":"#a8c5b5",color:"#0c0c0e"}}>{saved?"✓ Saved!":"Save entry"}</button>
      </div>
      {entries.length>0 && (
        <div className="db-journal-entries">
          <div style={{fontSize:"0.65rem",color:"rgba(237,236,234,0.25)",letterSpacing:"0.1em",textTransform:"uppercase",marginBottom:6}}>{entries.length} saved {entries.length===1?"entry":"entries"}</div>
          {entries.map(en=>(
            <div key={en.id} className="db-journal-entry">
              <div style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between",gap:8}}>
                <div className="db-journal-entry-prompt">{en.prompt}</div>
                <button className="db-icon-btn danger" style={{flexShrink:0,marginTop:-2}} onClick={()=>setEntries(e=>e.filter(x=>x.id!==en.id))}>{Ico.trash}</button>
              </div>
              <div className="db-journal-entry-text">{en.text}</div>
              <div className="db-journal-entry-time">{en.date} · {en.time}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─────────────── MAIN ───────────────
const INIT_TASKS = [
  { id:1, text:"Review weekly goals",      priority:"high", done:false },
  { id:2, text:"Plan tomorrow's schedule", priority:"mid",  done:false },
  { id:3, text:"Reply to emails",          priority:"low",  done:true  },
  { id:4, text:"Finish project proposal",  priority:"high", done:false },
  { id:5, text:"Grocery shopping",         priority:"low",  done:true  },
];

export default function OverviewPage({ user }) {
  const [tasks,    setTasks]    = useState(INIT_TASKS);
  const [greeting, setGreeting] = useState(getGreeting());
  const [moodIdx,  setMoodIdx]  = useState(3);
  const [newTask,  setNewTask]  = useState("");
  const [newPri,   setNewPri]   = useState("mid");
  const [addOpen,  setAddOpen]  = useState(false);

  useEffect(()=>{ const t=setInterval(()=>setGreeting(getGreeting()),60000); return()=>clearInterval(t); },[]);

  const storedUser  = JSON.parse(localStorage.getItem("user")||"{}");
  const firstName   = (user?.name||storedUser?.name||"there").split(" ")[0];
  const taskDone    = tasks.filter(t=>t.done).length;
  const taskPct     = tasks.length ? Math.round((taskDone/tasks.length)*100) : 0;
  const mood        = MOODS[moodIdx];

  return (
    <div className="db-root">
      <style>{`
        .db-habit-actions { display:flex; gap:3px; opacity:0; transition:opacity 0.15s; margin-left:auto; }
        .db-habit-row:hover .db-habit-actions { opacity:1; }
        .db-icon-btn { background:none; border:none; cursor:pointer; color:rgba(237,236,234,0.3); padding:4px; line-height:0; border-radius:5px; transition:all 0.15s; }
        .db-icon-btn:hover { color:rgba(237,236,234,0.8); background:rgba(255,255,255,0.07); }
        .db-icon-btn.danger:hover { color:#f87171; background:rgba(248,113,113,0.1); }
        .db-habit-edit-input { flex:1; background:rgba(255,255,255,0.06); border:1px solid rgba(168,197,181,0.35); border-radius:6px; color:#edecea; font-size:0.82rem; padding:2px 8px; outline:none; font-family:'DM Sans',sans-serif; }

        /* TASK EDIT */
        .db-task-row .db-habit-actions { opacity:0; }
        .db-task-row:hover .db-habit-actions { opacity:1; }

        /* WATER TRACKER */
        .wt-hero { display:flex; align-items:center; justify-content:space-between; margin-bottom:16px; }
        .wt-num-wrap { display:flex; align-items:baseline; gap:4px; }
        .wt-num { font-family:'Playfair Display',serif; font-size:3.5rem; font-weight:400; line-height:1; transition:color 0.4s; }
        .wt-denom { font-size:1.1rem; color:rgba(237,236,234,0.3); }
        .wt-ring-wrap { position:relative; width:72px; height:72px; }
        .wt-grid { display:grid; grid-template-columns:repeat(4,1fr); gap:8px; margin-bottom:14px; }
        .wt-glass {
          aspect-ratio:0.8; border-radius:8px;
          background:rgba(255,255,255,0.04);
          border:1px solid rgba(255,255,255,0.08);
          display:flex; align-items:center; justify-content:center;
          cursor:pointer; transition:all 0.25s;
        }
        .wt-glass:hover { transform:translateY(-2px) scale(1.05); border-color:rgba(147,197,253,0.3); }
        .wt-glass.filled { transform:translateY(-1px); }
        .wt-glass:disabled { cursor:not-allowed; opacity:0.5; }
        .wt-msg { font-size:0.78rem; color:rgba(237,236,234,0.4); text-align:center; margin-bottom:14px; font-style:italic; transition:color 0.4s; min-height:20px; }
        .wt-controls { display:flex; gap:8px; }
        .wt-btn { flex:1; padding:9px; border-radius:9px; border:1px solid; cursor:pointer; font-family:'DM Sans',sans-serif; font-size:0.8rem; font-weight:500; transition:all 0.2s; }
        .wt-btn.minus { background:rgba(255,255,255,0.04); border-color:rgba(255,255,255,0.1); color:rgba(237,236,234,0.45); }
        .wt-btn.minus:hover:not(:disabled) { background:rgba(255,255,255,0.08); color:#edecea; }
        .wt-btn.plus { background:rgba(147,197,253,0.15); border-color:rgba(147,197,253,0.3); color:#93c5fd; }
        .wt-btn.plus:hover:not(:disabled) { background:rgba(147,197,253,0.25); }
        .wt-btn:disabled { opacity:0.4; cursor:not-allowed; }

        /* ADD TASK FORM */
        .db-add-form { margin-top:10px; padding:12px; background:rgba(255,255,255,0.03); border:1px solid rgba(255,255,255,0.08); border-radius:10px; animation:fadeSlide 0.2s ease; }
        @keyframes fadeSlide { from{opacity:0;transform:translateY(-6px)} to{opacity:1;transform:translateY(0)} }
        .db-add-input { width:100%; padding:8px 12px; border-radius:8px; background:rgba(255,255,255,0.05); border:1px solid rgba(255,255,255,0.1); color:#edecea; font-size:0.83rem; font-family:'DM Sans',sans-serif; outline:none; margin-bottom:8px; }
        .db-add-input:focus { border-color:rgba(201,185,154,0.4); }
        .db-add-input::placeholder { color:rgba(237,236,234,0.25); }
        .db-pri-row { display:flex; gap:6px; margin-bottom:10px; }
        .db-pri-btn { flex:1; padding:5px; border-radius:6px; border:1px solid; font-size:0.7rem; cursor:pointer; transition:all 0.15s; font-family:'DM Sans',sans-serif; font-weight:500; text-transform:uppercase; letter-spacing:0.05em; background:transparent; }
        .db-add-confirm { width:100%; padding:8px; border-radius:8px; background:#c9b99a; color:#0c0c0e; border:none; cursor:pointer; font-size:0.82rem; font-family:'DM Sans',sans-serif; font-weight:500; transition:all 0.2s; }
        .db-add-confirm:hover { background:#d4c4aa; }

        /* MOOD */
        .db-mood-msg { text-align:center; font-size:0.8rem; padding:10px 14px; border-radius:10px; margin-top:12px; border:1px solid; transition:all 0.4s ease; font-style:italic; line-height:1.6; }

        /* TIMER */
        .db-timer-tabs { display:flex; gap:6px; margin-bottom:18px; }
        .db-timer-tab { flex:1; padding:6px 0; border-radius:8px; border:1px solid rgba(255,255,255,0.08); background:transparent; color:rgba(237,236,234,0.4); font-size:0.72rem; cursor:pointer; font-family:'DM Sans',sans-serif; transition:all 0.2s; }
        .db-timer-tab.active { font-weight:500; }
        .db-timer-ring-wrap { position:relative; width:128px; height:128px; margin:0 auto 20px; }
        .db-timer-display { position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; justify-content:center; }
        .db-timer-time { font-family:'Playfair Display',serif; font-size:1.8rem; font-weight:400; line-height:1; }
        .db-timer-mode { font-size:0.65rem; color:rgba(237,236,234,0.35); letter-spacing:0.1em; text-transform:uppercase; margin-top:4px; }
        .db-timer-controls { display:flex; align-items:center; justify-content:center; gap:10px; }
        .db-timer-btn-sm { width:36px; height:36px; border-radius:10px; background:rgba(255,255,255,0.05); border:1px solid rgba(255,255,255,0.08); color:rgba(237,236,234,0.5); cursor:pointer; display:flex; align-items:center; justify-content:center; transition:all 0.2s; line-height:0; }
        .db-timer-btn-sm:hover { background:rgba(255,255,255,0.1); color:#edecea; }
        .db-timer-btn-main { padding:9px 28px; border-radius:10px; border:none; color:#0c0c0e; cursor:pointer; font-family:'DM Sans',sans-serif; font-size:0.88rem; font-weight:500; display:flex; align-items:center; gap:7px; transition:all 0.2s; }
        .db-timer-btn-main:hover { filter:brightness(1.1); transform:translateY(-1px); }
        .db-timer-sessions { font-size:0.72rem; color:rgba(237,236,234,0.35); }

        /* JOURNAL */
        .db-journal-prompt { display:flex; align-items:flex-start; gap:8px; font-size:0.83rem; color:rgba(237,236,234,0.6); font-style:italic; line-height:1.55; margin-bottom:12px; padding:10px 12px; background:rgba(168,197,181,0.06); border:1px solid rgba(168,197,181,0.12); border-radius:9px; }
        .db-journal-prompt-ico { color:#a8c5b5; flex-shrink:0; margin-top:1px; }
        .db-journal-textarea { width:100%; padding:10px 12px; border-radius:9px; background:rgba(255,255,255,0.04); border:1px solid rgba(255,255,255,0.08); color:#edecea; font-family:'DM Sans',sans-serif; font-size:0.83rem; resize:none; outline:none; transition:border-color 0.2s; line-height:1.6; }
        .db-journal-textarea:focus { border-color:rgba(168,197,181,0.35); }
        .db-journal-textarea::placeholder { color:rgba(237,236,234,0.2); }
        .db-journal-save { padding:7px 18px; border-radius:8px; border:none; font-family:'DM Sans',sans-serif; font-size:0.8rem; font-weight:500; cursor:pointer; transition:all 0.3s; }
        .db-journal-entries { margin-top:14px; display:flex; flex-direction:column; gap:8px; }
        .db-journal-entry { padding:10px 12px; border-radius:9px; background:rgba(255,255,255,0.02); border:1px solid rgba(255,255,255,0.06); }
        .db-journal-entry-prompt { font-size:0.67rem; color:#a8c5b5; margin-bottom:4px; letter-spacing:0.03em; }
        .db-journal-entry-text { font-size:0.8rem; color:rgba(237,236,234,0.55); line-height:1.5; }
        .db-journal-entry-time { font-size:0.65rem; color:rgba(237,236,234,0.22); margin-top:5px; }
      `}</style>

      {/* HEADER */}
      <div className="db-header">
        <div className="db-header-left">
          <div className="db-time-badge" style={{color:greeting.color,borderColor:greeting.color+"33",background:greeting.color+"10"}}>
            <span>{greeting.emoji}</span>
            <span style={{fontSize:"0.7rem",letterSpacing:"0.1em",textTransform:"uppercase"}}>{greeting.text}</span>
          </div>
          <div className="db-greeting">Hey, <em style={{color:greeting.color}}>{firstName}</em> </div>
          <div className="db-date">{getDate()}</div>
        </div>
        <div className="db-header-right">
          <div className="db-streak-chip">
            <span className="db-streak-ico">{Ico.flame}</span>
            <span className="db-streak-num">12</span>
            <span className="db-streak-lbl">day streak</span>
          </div>
        </div>
      </div>

      {/* STAT CARDS */}
      <div className="db-stats-row">
        <div className="db-stat-card">
          <div className="db-stat-top"><div className="db-stat-label"><span className="db-stat-ico" style={{color:"#a8c5b5"}}>{Ico.check}</span>Habits</div></div>
          <Ring pct={0} size={52} stroke={4} color="#a8c5b5"><span style={{fontSize:"0.6rem",color:"#a8c5b5"}}>Track ↓</span></Ring>
          <div className="db-stat-sub">See habits card</div>
        </div>
        <div className="db-stat-card">
          <div className="db-stat-top"><div className="db-stat-label"><span className="db-stat-ico" style={{color:"#c9b99a"}}>{Ico.target}</span>Tasks</div><span className="db-stat-pct">{taskPct}%</span></div>
          <Ring pct={taskPct} size={52} stroke={4} color="#c9b99a"><span style={{fontSize:"0.7rem",color:"#c9b99a",fontWeight:500}}>{taskDone}/{tasks.length}</span></Ring>
          <div className="db-stat-sub">{tasks.length-taskDone} remaining</div>
        </div>
        <div className="db-stat-card">
          <div className="db-stat-top"><div className="db-stat-label"><span className="db-stat-ico" style={{color:"#93c5fd"}}>{Ico.clock}</span>Focus</div></div>
          <Ring pct={0} size={52} stroke={4} color="#93c5fd"><span style={{fontSize:"0.6rem",color:"#93c5fd"}}>Timer ↓</span></Ring>
          <div className="db-stat-sub">Use timer below</div>
        </div>
        <div className="db-stat-card">
          <div className="db-stat-top"><div className="db-stat-label"><span className="db-stat-ico" style={{color:"#86efac"}}>{Ico.drop}</span>Water</div></div>
          <Ring pct={0} size={52} stroke={4} color="#86efac"><span style={{fontSize:"0.6rem",color:"#86efac"}}>Track ↓</span></Ring>
          <div className="db-stat-sub">See water card</div>
        </div>
      </div>

      {/* GRID */}
      <div className="db-grid">
        <div className="db-col-left">
          <HabitsCard />
          <WaterTracker />
          <JournalCard />
        </div>
        <div className="db-col-right">

          {/* TASKS */}
          <div className="db-card">
            <div className="db-card-head">
              <div className="db-card-title"><span className="db-card-ico" style={{background:"rgba(201,185,154,0.12)",color:"#c9b99a"}}>{Ico.target}</span>My Tasks</div>
              <button className="db-add-btn" onClick={()=>setAddOpen(o=>!o)}>{Ico.plus} Add task</button>
            </div>
            {addOpen && (
              <div className="db-add-form">
                <input className="db-add-input" placeholder="What needs to be done?"
                  value={newTask} onChange={e=>setNewTask(e.target.value)}
                  onKeyDown={e=>{ if(e.key==="Enter"&&newTask.trim()){ setTasks(t=>[...t,{id:Date.now(),text:newTask.trim(),priority:newPri,done:false}]); setNewTask(""); setAddOpen(false); } }} autoFocus/>
                <div className="db-pri-row">
                  {["high","mid","low"].map(p=>{ const c=p==="high"?"#f87171":p==="mid"?"#fbbf24":"#a8c5b5"; return(
                    <button key={p} className="db-pri-btn"
                      style={{color:c,borderColor:c+(newPri===p?"88":"22"),background:newPri===p?c+"18":"transparent"}}
                      onClick={()=>setNewPri(p)}>{p}</button>
                  );})}
                </div>
                <button className="db-add-confirm" onClick={()=>{ if(!newTask.trim()) return; setTasks(t=>[...t,{id:Date.now(),text:newTask.trim(),priority:newPri,done:false}]); setNewTask(""); setAddOpen(false); }}>Add task →</button>
              </div>
            )}
            <div className="db-task-list">
              {tasks.map(t=>(
                <TaskRow key={t.id} {...t}
                  onToggle={()=>setTasks(p=>p.map(x=>x.id===t.id?{...x,done:!x.done}:x))}
                  onDelete={()=>setTasks(p=>p.filter(x=>x.id!==t.id))}
                  onEdit={(newText)=>setTasks(p=>p.map(x=>x.id===t.id?{...x,text:newText}:x))}/>
              ))}
            </div>
          </div>

          {/* MOOD */}
          <div className="db-card">
            <div className="db-card-head">
              <div className="db-card-title"><span className="db-card-ico" style={{background:"rgba(147,197,253,0.12)",color:"#93c5fd"}}>{Ico.smile}</span>How are you feeling?</div>
            </div>
            <div className="db-mood-row">
              {MOODS.map((m,i)=>(
                <button key={i} className={`db-mood-btn${moodIdx===i?" selected":""}`}
                  style={moodIdx===i?{borderColor:m.color+"44",background:m.color+"15",transform:"translateY(-3px) scale(1.1)"}:{}}
                  onClick={()=>setMoodIdx(i)} title={m.label}>{m.emoji}</button>
              ))}
            </div>
            <div className="db-mood-msg" style={{color:mood.color,borderColor:mood.color+"33",background:mood.color+"08"}}>{mood.msg}</div>
          </div>

          <FocusTimer />
        </div>
      </div>
    </div>
  );
}