// src/pages/Goals.jsx
import { useState, useEffect } from "react";
import { getGoals, createGoal, updateGoal, toggleMilestoneAPI, deleteGoal } from "../api/goal";

// ── Color palette ──
const COLORS = [
  { name:"sage",   hex:"#a8c5b5" },
  { name:"gold",   hex:"#c9b99a" },
  { name:"sky",    hex:"#93c5fd" },
  { name:"rose",   hex:"#f9a8d4" },
  { name:"mint",   hex:"#86efac" },
  { name:"amber",  hex:"#fcd34d" },
  { name:"coral",  hex:"#f87171" },
  { name:"violet", hex:"#d8b4fe" },
];

const CATEGORIES = ["Career","Health","Finance","Learning","Relationships","Personal","Creative","Travel"];

const CAT_ICONS = {
  Career:        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/><line x1="12" y1="12" x2="12" y2="12" strokeWidth="3"/><path d="M2 12h20"/></svg>,
  Health:        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>,
  Finance:       <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>,
  Learning:      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>,
  Relationships: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>,
  Personal:      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>,
  Creative:      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/></svg>,
  Travel:        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.99 12a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3.9 1.19h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 8.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>,
};

// ── SVG Icon set ──
const Ico = {
  plus:    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>,
  edit:    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>,
  trash:   <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/></svg>,
  close:   <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>,
  check:   <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#0c0c0e" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>,
  chevron: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9"/></svg>,
  spin:    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>,
  quote:   <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" stroke="none"><path d="M3 21c3 0 7-1 7-8V5c0-1.25-.756-2.017-2-2H4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2 1 0 1 0 1 1v1c0 1-1 2-2 2s-1 .008-1 1.031V20c0 1 0 1 1 1zm12 0c3 0 7-1 7-8V5c0-1.25-.757-2.017-2-2h-4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2h.75c0 2.25.25 4-2.75 4v3c0 1 0 1 1 1z"/></svg>,
  flag:    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/></svg>,
  cal:     <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>,
  target:  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2" fill="currentColor" stroke="none"/></svg>,
  trophy:  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><polyline points="8 21 12 17 16 21"/><path d="M17 5H7a2 2 0 0 0-2 2v4a6 6 0 0 0 12 0V7a2 2 0 0 0-2-2z"/><path d="M5 9H2"/><path d="M22 9h-3"/></svg>,
};

// ── Circular progress ──
function Ring({ pct, size=80, stroke=5, color="#a8c5b5", children }) {
  const r=( size-stroke)/2, circ=2*Math.PI*r, dash=(Math.min(pct,100)/100)*circ;
  return (
    <div style={{ position:"relative", width:size, height:size, flexShrink:0 }}>
      <svg width={size} height={size} style={{ transform:"rotate(-90deg)" }}>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={stroke}/>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth={stroke}
          strokeDasharray={`${dash} ${circ}`} strokeLinecap="round"
          style={{ transition:"stroke-dasharray 1s cubic-bezier(.4,0,.2,1)" }}/>
      </svg>
      <div style={{ position:"absolute",inset:0,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center" }}>
        {children}
      </div>
    </div>
  );
}

// ── Days left badge ──
function DaysLeft({ deadline }) {
  if (!deadline) return null;
  const days = Math.ceil((new Date(deadline) - new Date()) / 86400000);
  if (days < 0)   return <span style={{fontSize:".7rem",color:"#f87171"}}>Overdue</span>;
  if (days === 0) return <span style={{fontSize:".7rem",color:"#fcd34d"}}>Due today!</span>;
  if (days <= 7)  return <span style={{fontSize:".7rem",color:"#f87171"}}>{days}d left</span>;
  if (days <= 30) return <span style={{fontSize:".7rem",color:"#fcd34d"}}>{days}d left</span>;
  return <span style={{fontSize:".7rem",color:"rgba(237,236,234,0.28)"}}>{days}d left</span>;
}

// ── Spinner ──
function Spin() {
  return <span style={{display:"inline-block",animation:"spin .7s linear infinite",lineHeight:0}}>{Ico.spin}</span>;
}

// ── Modal ──
function GoalModal({ goal, onSave, onClose, loading }) {
  const initColor = goal ? COLORS.find(c=>c.hex===goal.colorHex)||COLORS[0] : COLORS[0];
  const [form, setForm] = useState({
    title:      goal?.title      || "",
    category:   goal?.category   || "Career",
    colorHex:   initColor.hex,
    deadline:   goal?.deadline   ? goal.deadline.slice(0,10) : "",
    priority:   goal?.priority   || "mid",
    why:        goal?.why        || "",
    milestones: goal?.milestones?.map(m=>({...m})) || [],
  });
  const [newMS, setNewMS] = useState("");
  const [selColor, setSelColor] = useState(initColor);
  const s = k => e => setForm(f=>({...f,[k]:e.target.value}));

  function addMS() {
    if (!newMS.trim()) return;
    setForm(f=>({...f,milestones:[...f.milestones,{text:newMS.trim(),done:false}]}));
    setNewMS("");
  }

  return (
    <div className="gm-bg" onClick={e=>e.target===e.currentTarget&&onClose()}>
      <div className="gm-box">
        <div className="gm-head">
          <span className="gm-title">{goal?"Edit goal":"New goal"}</span>
          <button className="g-ib" onClick={onClose}>{Ico.close}</button>
        </div>

        <label className="g-lbl">Goal title *</label>
        <input className="g-inp" placeholder="What do you want to achieve?" value={form.title} onChange={s("title")} autoFocus/>

        <label className="g-lbl">Why does this matter to you?</label>
        <textarea className="g-ta" placeholder="Your deeper motivation..." value={form.why} onChange={s("why")} rows={2}/>

        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
          <div>
            <label className="g-lbl">Category</label>
            <select className="g-inp" value={form.category} onChange={s("category")}>
              {CATEGORIES.map(c=><option key={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="g-lbl">Target date</label>
            <input className="g-inp" type="date" value={form.deadline} onChange={s("deadline")}/>
          </div>
        </div>

        <label className="g-lbl">Priority</label>
        <div style={{display:"flex",gap:6}}>
          {["high","mid","low"].map(p=>{
            const c=p==="high"?"#f87171":p==="mid"?"#fbbf24":"#a8c5b5";
            return (
              <button key={p} className="g-pri"
                style={form.priority===p?{background:c+"20",borderColor:c+"66",color:c}:{}}
                onClick={()=>setForm(f=>({...f,priority:p}))}>{p}</button>
            );
          })}
        </div>

        <label className="g-lbl">Color</label>
        <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
          {COLORS.map(c=>(
            <button key={c.name} onClick={()=>{setSelColor(c);setForm(f=>({...f,colorHex:c.hex}));}}
              style={{width:26,height:26,borderRadius:"50%",border:"none",background:c.hex,cursor:"pointer",
                outline:selColor.name===c.name?"3px solid #fff":"3px solid transparent",outlineOffset:2,transition:"outline .15s"}}/>
          ))}
        </div>

        <label className="g-lbl">Milestones</label>
        <div style={{display:"flex",gap:6,marginBottom:8}}>
          <input className="g-inp" placeholder="Add milestone..." value={newMS}
            onChange={e=>setNewMS(e.target.value)}
            onKeyDown={e=>e.key==="Enter"&&addMS()} style={{flex:1}}/>
          <button className="g-ms-add" onClick={addMS}>{Ico.plus}</button>
        </div>
        {form.milestones.length>0 && (
          <div className="gm-ms-list">
            {form.milestones.map((m,i)=>(
              <div key={i} className="gm-ms-row">
                <span className="gm-ms-dot" style={{background:selColor.hex}}/>
                <span style={{flex:1,fontSize:".82rem",color:"rgba(237,236,234,.6)"}}>{m.text}</span>
                <button className="g-ib sm" onClick={()=>setForm(f=>({...f,milestones:f.milestones.filter((_,j)=>j!==i)}))}>
                  {Ico.close}
                </button>
              </div>
            ))}
          </div>
        )}

        <div className="gm-footer">
          <button className="gm-cancel" onClick={onClose}>Cancel</button>
          <button className="gm-save" disabled={loading||!form.title.trim()}
            style={{background:selColor.hex,color:"#0c0c0e"}}
            onClick={()=>onSave(form)}>
            {loading ? <Spin/> : null}
            {loading ? "Saving..." : goal ? "Save changes →" : "Create goal →"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Goal Card ──
function GoalCard({ goal, onEdit, onDelete, onMilestoneToggle, onProgressUpdate }) {
  const [open, setOpen]       = useState(false);
  const [msLoading, setMsLoad]= useState(null);
  const [deleting, setDel]    = useState(false);

  const color   = goal.colorHex || "#a8c5b5";
  const msTotal = goal.milestones?.length || 0;
  const msDone  = goal.milestones?.filter(m=>m.done).length || 0;
  const pct     = goal.progress || 0;
  const days    = goal.deadline
    ? Math.ceil((new Date(goal.deadline) - new Date()) / 86400000)
    : null;

  async function handleMSToggle(msId) {
    setMsLoad(msId);
    await onMilestoneToggle(goal._id, msId);
    setMsLoad(null);
  }

  async function handleDelete() {
    setDel(true);
    await onDelete(goal._id);
  }

  return (
    <div className={`gc${open?" open":""}${deleting?" gc-del":""}`}
      style={{ borderColor: open ? color+"44" : "rgba(255,255,255,.07)" }}>

      {/* Accent strip */}
      <div className="gc-strip" style={{ background:`linear-gradient(90deg,${color},${color}00)` }}/>

      {/* Main row — click to expand */}
      <div className="gc-row" onClick={()=>setOpen(o=>!o)}>
        {/* Category icon */}
        <div className="gc-ico" style={{ background:color+"15", border:`1px solid ${color}22`, color }}>
          {CAT_ICONS[goal.category] || Ico.target}
        </div>

        {/* Info */}
        <div className="gc-info">
          <div className="gc-name">{goal.title}</div>
          <div className="gc-meta">
            <span style={{fontSize:".7rem",color,fontWeight:500}}>{goal.category}</span>
            <span className="gc-sep"/>
            {goal.deadline && <DaysLeft deadline={goal.deadline}/>}
            <span className="gc-sep"/>
            <span style={{
              fontSize:".65rem", letterSpacing:".08em", textTransform:"uppercase",
              color: goal.priority==="high"?"#f87171":goal.priority==="mid"?"#fbbf24":"#a8c5b5"
            }}>{Ico.flag} {goal.priority}</span>
          </div>
          {/* Progress bar */}
          <div className="gc-bar-row">
            <div className="gc-bar"><div className="gc-bar-f" style={{width:`${pct}%`,background:color}}/></div>
            <span style={{fontSize:".7rem",color,fontWeight:500,minWidth:30}}>{pct}%</span>
          </div>
        </div>

        {/* Ring + chevron */}
        <div className="gc-right">
          <Ring pct={pct} size={56} stroke={4} color={color}>
            <span style={{fontSize:".72rem",fontWeight:500,color}}>{pct}%</span>
          </Ring>
          <span style={{fontSize:".6rem",color:"rgba(237,236,234,.2)",transition:"transform .2s",
            transform:open?"rotate(180deg)":"rotate(0deg)",display:"inline-block",lineHeight:0}}>
            {Ico.chevron}
          </span>
        </div>
      </div>

      {/* Expanded body */}
      {open && (
        <div className="gc-body">
          <div className="gc-divider"/>

          {/* Why */}
          {goal.why && (
            <div className="gc-why" style={{borderLeftColor:color+"44"}}>
              <span style={{color,flexShrink:0,lineHeight:0}}>{Ico.quote}</span>
              <em style={{color:"rgba(237,236,234,.5)",fontSize:".83rem",lineHeight:1.6}}>{goal.why}</em>
            </div>
          )}

          {/* Progress slider */}
          <div style={{marginBottom:18}}>
            <div className="g-lbl" style={{marginTop:0}}>Adjust progress</div>
            <div style={{display:"flex",alignItems:"center",gap:12}}>
              <input type="range" className="gc-slider" min="0" max="100"
                value={pct}
                style={{"--c":color}}
                onChange={e=>onProgressUpdate(goal._id, Number(e.target.value))}/>
              <span style={{fontSize:".85rem",color,fontWeight:500,minWidth:36}}>{pct}%</span>
            </div>
          </div>

          {/* Milestones */}
          {msTotal>0 && (
            <div style={{marginBottom:16}}>
              <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:8}}>
                <span className="g-lbl" style={{margin:0}}>Milestones</span>
                <span style={{fontSize:".72rem",color,fontWeight:500}}>{msDone}/{msTotal}</span>
              </div>
              {/* Milestone bar */}
              <div style={{height:3,background:"rgba(255,255,255,.07)",borderRadius:2,marginBottom:10,overflow:"hidden"}}>
                <div style={{height:"100%",borderRadius:2,background:color,width:`${msTotal?Math.round(msDone/msTotal*100):0}%`,transition:"width .5s ease"}}/>
              </div>
              <div style={{display:"flex",flexDirection:"column",gap:5}}>
                {goal.milestones.map(m=>(
                  <div key={m._id} className={`gc-ms${m.done?" done":""}`}
                    onClick={()=>handleMSToggle(m._id)}
                    style={{opacity:msLoading===m._id ? 0.6 : 1}}>
                    <div className="gc-ms-chk"
                      style={m.done?{background:color,borderColor:color}:{borderColor:color+"55"}}>
                      {msLoading===m._id ? <Spin/> : m.done ? Ico.check : null}
                    </div>
                    <span style={{flex:1,fontSize:".83rem",color:m.done?"rgba(237,236,234,.3)":"rgba(237,236,234,.75)",
                      textDecoration:m.done?"line-through":"none",transition:"all .2s"}}>{m.text}</span>
                    {m.done && <span style={{fontSize:".6rem",color:"rgba(134,239,172,.6)",
                      background:"rgba(134,239,172,.08)",border:"1px solid rgba(134,239,172,.15)",
                      padding:"1px 7px",borderRadius:10}}>done</span>}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Actions */}
          <div style={{display:"flex",gap:8}}>
            <button className="gc-edit" onClick={e=>{e.stopPropagation();onEdit(goal);}}>
              {Ico.edit} Edit
            </button>
            <button className="gc-del" onClick={e=>{e.stopPropagation();handleDelete();}}>
              {deleting?<Spin/>:Ico.trash} {deleting?"Deleting...":"Delete"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ─────────────── MAIN PAGE ───────────────
export default function GoalsPage() {
  const [goals,    setGoals]   = useState([]);
  const [loading,  setLoading] = useState(true);
  const [saving,   setSaving]  = useState(false);
  const [error,    setError]   = useState("");
  const [modal,    setModal]   = useState(false);
  const [editG,    setEditG]   = useState(null);
  const [filter,   setFilter]  = useState("all");
  const [sortBy,   setSortBy]  = useState("priority");
  const [catF,     setCatF]    = useState("All");

  useEffect(()=>{ load(); },[]);

  async function load() {
    setLoading(true); setError("");
    try { setGoals(await getGoals()); }
    catch(e){ setError(e.message); }
    finally{ setLoading(false); }
  }

  async function handleSave(form) {
    setSaving(true);
    try {
      if (editG) {
        const updated = await updateGoal(editG._id, form);
        setGoals(g=>g.map(x=>x._id===editG._id?updated:x));
      } else {
        const created = await createGoal(form);
        setGoals(g=>[created,...g]);
      }
      setModal(false); setEditG(null);
    } catch(e){ setError(e.message); }
    finally{ setSaving(false); }
  }

  async function handleMilestoneToggle(goalId, msId) {
    try {
      const updated = await toggleMilestoneAPI(goalId, msId);
      setGoals(g=>g.map(x=>x._id===goalId?updated:x));
    } catch(e){ setError(e.message); }
  }

  async function handleProgressUpdate(goalId, val) {
    // Optimistic update
    setGoals(g=>g.map(x=>x._id===goalId?{...x,progress:val}:x));
    try { await updateGoal(goalId,{progress:val}); }
    catch(e){ setError(e.message); load(); }
  }

  async function handleDelete(goalId) {
    try {
      await deleteGoal(goalId);
      setGoals(g=>g.filter(x=>x._id!==goalId));
    } catch(e){ setError(e.message); }
  }

  // Stats
  const total     = goals.length;
  const completed = goals.filter(g=>g.progress>=100).length;
  const inProg    = goals.filter(g=>g.progress>0&&g.progress<100).length;
  const avgPct    = total ? Math.round(goals.reduce((s,g)=>s+g.progress,0)/total) : 0;
  const overdue   = goals.filter(g=>g.deadline&&new Date(g.deadline)<new Date()&&g.progress<100).length;

  // Filter + sort
  const cats = ["All",...new Set(goals.map(g=>g.category))];
  let shown = goals.filter(g=>{
    if(filter==="done"   && g.progress<100)  return false;
    if(filter==="active" && g.progress>=100) return false;
    if(catF!=="All"      && g.category!==catF) return false;
    return true;
  }).sort((a,b)=>{
    if(sortBy==="priority"){ const p={high:0,mid:1,low:2}; return p[a.priority]-p[b.priority]; }
    if(sortBy==="deadline"){ return new Date(a.deadline||"9999")-new Date(b.deadline||"9999"); }
    if(sortBy==="progress"){ return b.progress-a.progress; }
    return 0;
  });

  return (
    <div className="gp-root">

      {/* TOP */}
      <div className="gp-top">
        <div>
          <h1 className="gp-h1">My <em>Goals</em></h1>
          <p className="gp-sub">{inProg} in progress · {completed} completed · {avgPct}% average</p>
        </div>
        <button className="gp-btn" onClick={()=>{setEditG(null);setModal(true);}}>
          {Ico.plus} New goal
        </button>
      </div>

      {/* ERROR */}
      {error && (
        <div className="gp-err">
          <span>⚠ {error}</span>
          <button className="g-ib" onClick={()=>setError("")}>{Ico.close}</button>
        </div>
      )}

      {/* STATS */}
      <div className="gp-stats">
        <div className="gs">
          <div className="gs-glow" style={{background:"radial-gradient(circle,rgba(201,185,154,.1),transparent)"}}/>
          <div className="gs-lbl">Total goals</div>
          <div className="gs-val">{total}</div>
          <div className="gs-sub">{new Set(goals.map(g=>g.category)).size} categories</div>
        </div>
        <div className="gs">
          <div className="gs-glow" style={{background:"radial-gradient(circle,rgba(134,239,172,.08),transparent)"}}/>
          <div className="gs-lbl">Completed</div>
          <div className="gs-val" style={{color:"#86efac"}}>{completed}</div>
          <div className="gs-sub">100% progress</div>
        </div>
        <div className="gs">
          <div className="gs-glow" style={{background:"radial-gradient(circle,rgba(147,197,253,.08),transparent)"}}/>
          <div className="gs-lbl">In progress</div>
          <div className="gs-val" style={{color:"#93c5fd"}}>{inProg}</div>
          <div className="gs-bar"><div className="gs-bar-f" style={{width:`${total?Math.round(inProg/total*100):0}%`,background:"#93c5fd"}}/></div>
        </div>
        <div className="gs">
          <div className="gs-glow" style={{background:`radial-gradient(circle,${overdue>0?"rgba(248,113,113,.08)":"rgba(168,197,181,.06)"},transparent)`}}/>
          <div className="gs-lbl">Overdue</div>
          <div className="gs-val" style={{color:overdue>0?"#f87171":"rgba(237,236,234,.25)"}}>{overdue}</div>
          <div className="gs-sub">{overdue>0?"need attention":"all on track ✓"}</div>
        </div>
      </div>

      {/* OVERALL RING */}
      {total>0 && (
        <div className="gp-ring-card">
          <Ring pct={avgPct} size={86} stroke={5.5} color="#c9b99a">
            <span style={{fontFamily:"'Playfair Display',serif",fontSize:"1.3rem",color:"#c9b99a",lineHeight:1}}>{avgPct}</span>
            <span style={{fontSize:".6rem",color:"rgba(237,236,234,.3)",marginTop:2}}>avg%</span>
          </Ring>
          <div className="gp-ring-info">
            <div className="gp-ring-title">Overall progress</div>
            <div className="gp-ring-sub">Keep pushing — every milestone brings you closer to your vision.</div>
            <div className="gp-ring-cats">
              {[...new Set(goals.map(g=>g.category))].slice(0,4).map(c=>{
                const gs  = goals.filter(g=>g.category===c);
                const avg = Math.round(gs.reduce((s,g)=>s+g.progress,0)/gs.length);
                return (
                  <div key={c} className="gp-ring-cat">
                    <div className="gp-ring-cat-v">{avg}<span style={{fontSize:".8rem",color:"rgba(237,236,234,.28)"}}>%</span></div>
                    <div className="gp-ring-cat-l">{c}</div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* FILTERS */}
      <div className="gp-bar">
        <div className="gp-tabs">
          {["all","active","done"].map(f=>(
            <button key={f} className={`gp-tab${filter===f?" on":""}`} onClick={()=>setFilter(f)}>
              {f==="all"?"All":f==="active"?"In progress":"Completed"}
              <span style={{marginLeft:5,opacity:.5,fontSize:".7rem"}}>
                {f==="all"?total:f==="active"?inProg:completed}
              </span>
            </button>
          ))}
        </div>
        <div style={{display:"flex",gap:6}}>
          <select className="gp-sel" value={catF} onChange={e=>setCatF(e.target.value)}>
            {cats.map(c=><option key={c}>{c}</option>)}
          </select>
          <select className="gp-sel" value={sortBy} onChange={e=>setSortBy(e.target.value)}>
            <option value="priority">Priority</option>
            <option value="deadline">Deadline</option>
            <option value="progress">Progress</option>
          </select>
        </div>
      </div>

      {/* GOALS */}
      {loading ? (
        <div className="gp-loading"><Spin/> Loading goals...</div>
      ) : shown.length===0 ? (
        <div className="gp-empty">
          <div className="gp-empty-ico">{Ico.trophy}</div>
          <div className="gp-empty-txt">{filter==="done"?"No completed goals yet":"Set your first goal — the journey starts here"}</div>
        </div>
      ) : (
        shown.map(g=>(
          <GoalCard key={g._id} goal={g}
            onEdit={g=>{setEditG(g);setModal(true);}}
            onDelete={handleDelete}
            onMilestoneToggle={handleMilestoneToggle}
            onProgressUpdate={handleProgressUpdate}/>
        ))
      )}

      {modal && (
        <GoalModal goal={editG} loading={saving} onSave={handleSave}
          onClose={()=>{setModal(false);setEditG(null);}}/>
      )}
    </div>
  );
}