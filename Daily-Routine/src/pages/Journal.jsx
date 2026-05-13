// src/pages/Journal.jsx
import { useState, useEffect, useRef } from "react";
import { getEntries, createEntry, updateEntry, deleteEntry } from "../api/journal";

const MOODS = [
  { id:"amazing", emoji:"🌟", label:"Amazing", color:"#fcd34d" },
  { id:"good",    emoji:"😊", label:"Good",    color:"#86efac" },
  { id:"okay",    emoji:"😐", label:"Okay",    color:"#93c5fd" },
  { id:"low",     emoji:"😔", label:"Low",     color:"#c9b99a" },
  { id:"stormy",  emoji:"⛈️",  label:"Stormy",  color:"#f87171" },
];
const TAGS    = ["Gratitude","Reflection","Goals","Work","Health","Family","Travel","Ideas","Dreams","Growth","Vent","Win"];
const PROMPTS = [
  "What made today meaningful?",
  "What are you grateful for right now?",
  "What challenged you today — what did it teach you?",
  "What's one thing you want to remember about today?",
  "How did you take care of yourself today?",
  "What's on your mind that you haven't said out loud?",
  "What small win deserves celebrating?",
  "What would you do differently if you could replay today?",
  "Who made a positive impact on your life recently?",
  "What feeling has been following you today?",
  "Write about a moment of stillness you experienced.",
  "What does your ideal tomorrow look like?",
];

function wc(t){ return t.trim()?t.trim().split(/\s+/).length:0; }
function fmt(s,type="long"){
  const d=new Date(s);
  if(type==="long")  return d.toLocaleDateString("en-US",{weekday:"long",month:"long",day:"numeric",year:"numeric"});
  if(type==="short") return d.toLocaleDateString("en-US",{month:"short",day:"numeric"});
  if(type==="time")  return d.toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"});
  if(type==="month") return d.toLocaleDateString("en-US",{month:"long",year:"numeric"});
}
function calcStreak(entries){
  let s=0,d=new Date();
  while(true){ const ds=d.toDateString(); if(entries.some(e=>new Date(e.createdAt).toDateString()===ds)){s++;d.setDate(d.getDate()-1);}else break; }
  return s;
}

// ── Professional SVG Icons ──
const I={
  pen:    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"/></svg>,
  trash:  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>,
  search: <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>,
  close:  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>,
  spark:  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3 9.5 9.5 3 12l6.5 2.5L12 21l2.5-6.5L21 12l-6.5-2.5L12 3z"/></svg>,
  pin:    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M12 17v5"/><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V17h14v-1.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7h1a2 2 0 0 0 0-4H8a2 2 0 0 0 0 4h1v3.76z"/></svg>,
  tag:    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z"/><circle cx="7.5" cy="7.5" r="1.5" fill="currentColor" stroke="none"/></svg>,
  spin:   <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>,
  cal:    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/><path d="M8 14h.01"/><path d="M12 14h.01"/><path d="M16 14h.01"/><path d="M8 18h.01"/><path d="M12 18h.01"/><path d="M16 18h.01"/></svg>,
  grid:   <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/></svg>,
  list:   <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><line x1="8" x2="21" y1="6" y2="6"/><line x1="8" x2="21" y1="12" y2="12"/><line x1="8" x2="21" y1="18" y2="18"/><line x1="3" x2="3.01" y1="6" y2="6" strokeWidth="2.5"/><line x1="3" x2="3.01" y1="12" y2="12" strokeWidth="2.5"/><line x1="3" x2="3.01" y1="18" y2="18" strokeWidth="2.5"/></svg>,
  plus:   <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M12 5v14"/><path d="M5 12h14"/></svg>,
  book:   <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20"/></svg>,
  flame:  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 17c0 1.657-1.343 3-3 3s-3-1.343-3-3a6 6 0 0 1 3-5.196"/><path d="M15 5.2C13.5 6.5 12 8.5 12 11a4 4 0 0 0 4 4 4 4 0 0 0 4-4c0-3-1.5-5.5-5-6.8z"/></svg>,
  chart:  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-3 3"/></svg>,
};

function Spin(){ return <span style={{display:"inline-block",animation:"jSpin .7s linear infinite",lineHeight:0}}>{I.spin}</span>; }

// ── Calendar Modal ──
function CalModal({ entries, onClose, onWrite }){
  const [month,setMonth]=useState(new Date().getMonth());
  const [year,setYear]=useState(new Date().getFullYear());
  const dim=new Date(year,month+1,0).getDate();
  const first=new Date(year,month,1).getDay();
  const cells=[...Array(first).fill(null),...Array.from({length:dim},(_,i)=>i+1)];
  const today=new Date();
  const monthEntries=entries.filter(e=>new Date(e.createdAt).getMonth()===month&&new Date(e.createdAt).getFullYear()===year);

  return(
    <div className="jcal-bg" onClick={e=>e.target===e.currentTarget&&onClose()}>
      <div className="jcal-box">
        <div className="jcal-head">
          <div style={{fontFamily:"'Playfair Display',serif",fontSize:".75rem",color:"rgba(237,236,234,.3)",letterSpacing:".1em",textTransform:"uppercase"}}>Journal Calendar</div>
          <button className="j-ib" onClick={onClose} style={{marginLeft:"auto"}}>{I.close}</button>
        </div>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:18}}>
          <button className="jcal-nav" onClick={()=>{if(month===0){setMonth(11);setYear(y=>y-1);}else setMonth(m=>m-1);}}>‹</button>
          <span style={{fontFamily:"'Playfair Display',serif",fontSize:"1.15rem",color:"#edecea"}}>
            {new Date(year,month).toLocaleDateString("en-US",{month:"long",year:"numeric"})}
          </span>
          <button className="jcal-nav" onClick={()=>{if(month===11){setMonth(0);setYear(y=>y+1);}else setMonth(m=>m+1);}}>›</button>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(7,1fr)",gap:4,marginBottom:8}}>
          {["Su","Mo","Tu","We","Th","Fr","Sa"].map((d,i)=>(
            <div key={i} style={{textAlign:"center",fontSize:".6rem",color:"rgba(237,236,234,.28)",padding:"3px 0",fontWeight:500,letterSpacing:".04em"}}>{d}</div>
          ))}
        </div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(7,1fr)",gap:4,marginBottom:20}}>
          {cells.map((day,i)=>{
            if(!day) return <div key={i}/>;
            const d=new Date(year,month,day).toDateString();
            const entry=entries.find(e=>new Date(e.createdAt).toDateString()===d);
            const isToday=today.getFullYear()===year&&today.getMonth()===month&&today.getDate()===day;
            const mood=entry?MOODS.find(m=>m.id===entry.mood):null;
            return(
              <div key={i}
                title={entry?`${entry.title||"Entry written"} · ${wc(entry.body)} words`:"No entry"}
                style={{
                  aspectRatio:"1",borderRadius:8,display:"flex",flexDirection:"column",
                  alignItems:"center",justifyContent:"center",gap:1,
                  background:entry?(mood?.color||"#a8c5b5")+"20":"rgba(255,255,255,.03)",
                  border:isToday?`2px solid ${mood?.color||"#a8c5b5"}`:"1px solid rgba(255,255,255,.06)",
                  cursor:entry?"pointer":"default",transition:"all .2s",position:"relative",
                }}
                onMouseEnter={e=>{if(entry)e.currentTarget.style.transform="scale(1.08)";}}
                onMouseLeave={e=>{e.currentTarget.style.transform="scale(1)";}}>
                <span style={{fontSize:".72rem",color:entry?(mood?.color||"#a8c5b5"):isToday?"#a8c5b5":"rgba(237,236,234,.28)",fontWeight:isToday||entry?600:400}}>{day}</span>
                {entry&&<span style={{fontSize:".65rem",lineHeight:1}}>{mood?.emoji||"✍️"}</span>}
              </div>
            );
          })}
        </div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:8,padding:"14px 16px",background:"rgba(255,255,255,.03)",borderRadius:12,border:"1px solid rgba(255,255,255,.06)"}}>
          {[
            {l:"This month",v:monthEntries.length,c:"#a8c5b5"},
            {l:"Streak",v:calcStreak(entries),c:"#fcd34d"},
            {l:"Total",v:entries.length,c:"rgba(237,236,234,.6)"},
          ].map(s=>(
            <div key={s.l} style={{textAlign:"center"}}>
              <div style={{fontFamily:"'Playfair Display',serif",fontSize:"1.8rem",color:s.c,lineHeight:1}}>{s.v}</div>
              <div style={{fontSize:".6rem",color:"rgba(237,236,234,.3)",marginTop:4,textTransform:"uppercase",letterSpacing:".08em"}}>{s.l}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── Write Modal ──
function WriteModal({ entry, loading, onSave, onClose }){
  const isEdit=!!entry;
  const [title,setTitle]=useState(entry?.title||"");
  const [body,setBody]=useState(entry?.body||"");
  const [mood,setMood]=useState(entry?.mood||"");
  const [tags,setTags]=useState(entry?.tags||[]);
  const [prompt,setPrompt]=useState(entry?.prompt||"");
  const [pIdx,setPIdx]=useState(0);
  const ref=useRef(null);
  useEffect(()=>{setTimeout(()=>ref.current?.focus(),80);},[]);
  function nextP(){ const n=(pIdx+1)%PROMPTS.length; setPIdx(n); setPrompt(PROMPTS[n]); }
  function toggleTag(t){ setTags(p=>p.includes(t)?p.filter(x=>x!==t):[...p,t]); }
  const words=wc(body);
  const moodObj=MOODS.find(m=>m.id===mood);

  return(
    <div className="jw-bg" onClick={e=>e.target===e.currentTarget&&onClose()}>
      <div className="jw-box">
        {/* Header */}
        <div className="jw-head">
          <div>
            <input className="jw-title-inp" placeholder="Give this entry a title..." value={title} onChange={e=>setTitle(e.target.value)}/>
            <div style={{display:"flex",alignItems:"center",gap:8,marginTop:5}}>
              <span style={{fontSize:".72rem",color:"rgba(237,236,234,.3)"}}>
                {new Date().toLocaleDateString("en-US",{weekday:"long",month:"long",day:"numeric"})}
              </span>
              {words>0&&(
                <span style={{fontSize:".7rem",padding:"2px 8px",borderRadius:10,
                  background:words>=100?"rgba(134,239,172,.12)":words>=50?"rgba(168,197,181,.1)":"rgba(255,255,255,.05)",
                  color:words>=100?"#86efac":words>=50?"#a8c5b5":"rgba(237,236,234,.3)",
                  border:`1px solid ${words>=100?"rgba(134,239,172,.25)":words>=50?"rgba(168,197,181,.2)":"rgba(255,255,255,.08)"}`}}>
                  {words} words {words>=100?"✦":words>=50?"✓":""}
                </span>
              )}
            </div>
          </div>
          <button className="j-ib" onClick={onClose}>{I.close}</button>
        </div>

        {/* Mood */}
        <div style={{fontSize:".65rem",letterSpacing:".12em",textTransform:"uppercase",color:"rgba(237,236,234,.28)",marginBottom:8}}>How are you feeling?</div>
        <div className="jw-moods">
          {MOODS.map(m=>(
            <button key={m.id} className={`jw-mood${mood===m.id?" on":""}`}
              style={mood===m.id?{background:m.color+"18",borderColor:m.color+"66",transform:"translateY(-3px)",boxShadow:`0 6px 20px ${m.color}18`}:{}}
              onClick={()=>setMood(mood===m.id?"":m.id)}>
              <span style={{fontSize:"1.4rem"}}>{m.emoji}</span>
              <span style={{fontSize:".6rem",color:mood===m.id?m.color:"rgba(237,236,234,.28)",marginTop:3,fontWeight:mood===m.id?500:400}}>{m.label}</span>
            </button>
          ))}
        </div>

        {/* Prompt */}
        {prompt?(
          <div className="jw-prompt-bar">
            <span style={{color:"#a8c5b5",flexShrink:0,lineHeight:0}}>{I.spark}</span>
            <em style={{flex:1,fontSize:".83rem",color:"rgba(237,236,234,.55)",lineHeight:1.6}}>{prompt}</em>
            <button className="j-ib" onClick={()=>setPrompt("")}>{I.close}</button>
          </div>
        ):(
          <button className="jw-prompt-btn" onClick={nextP}>
            {I.spark} Get a writing prompt
            <span style={{fontSize:".65rem",opacity:.5,marginLeft:"auto"}}>click for inspiration</span>
          </button>
        )}

        {/* Body */}
        <textarea ref={ref} className="jw-body"
          placeholder="Write freely... your thoughts, feelings, reflections. No rules here."
          value={body} onChange={e=>setBody(e.target.value)} rows={11}/>

        {/* Tags */}
        <div style={{fontSize:".65rem",letterSpacing:".12em",textTransform:"uppercase",color:"rgba(237,236,234,.28)",marginBottom:8}}>Add tags</div>
        <div className="jw-tags">
          {TAGS.map(t=>(
            <button key={t} className={`jw-tag-btn${tags.includes(t)?" on":""}`} onClick={()=>toggleTag(t)}>
              {tags.includes(t)&&<span style={{lineHeight:0,marginRight:2}}>{I.tag}</span>} {t}
            </button>
          ))}
        </div>

        <div className="jw-footer">
          <button className="jw-cancel" onClick={onClose}>Discard</button>
          <button className="jw-save" disabled={!body.trim()||loading}
            onClick={()=>onSave({title,body,mood,tags,prompt})}
            style={{background:moodObj?moodObj.color:"#a8c5b5"}}>
            {loading&&<Spin/>}
            {loading?"Saving...":isEdit?"Save changes →":"Publish entry →"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Entry Card (List) ──
function EntryCard({ entry, onEdit, onDelete, onPin, deleting }){
  const [exp,setExp]=useState(false);
  const mood=MOODS.find(m=>m.id===entry.mood);
  const words=entry.wordCount||wc(entry.body);
  const isLong=entry.body.length>240;

  return(
    <article className={`je${deleting?" je-del":""}`}>
      <div className="je-bar" style={{background:mood?.color||"rgba(168,197,181,.4)"}}/>
      <div className="je-content">
        <div className="je-top">
          <div style={{display:"flex",alignItems:"center",gap:10,flex:1,minWidth:0}}>
            {mood&&<span style={{fontSize:"1.4rem",flexShrink:0}}>{mood.emoji}</span>}
            <div style={{minWidth:0}}>
              {entry.isPinned&&<div style={{fontSize:".6rem",color:"#fcd34d",marginBottom:3,display:"flex",alignItems:"center",gap:4}}>{I.pin} Pinned</div>}
              {entry.title
                ?<div className="je-title">{entry.title}</div>
                :<div className="je-date-main">{fmt(entry.createdAt,"long")}</div>
              }
              <div className="je-meta">
                {entry.title&&<span>{fmt(entry.createdAt,"long")} · </span>}
                {fmt(entry.createdAt,"time")} · {words} words
                {mood&&<span style={{color:mood.color,fontWeight:500}}> · {mood.label}</span>}
              </div>
            </div>
          </div>
          <div className="je-acts">
            <button className="j-ib" onClick={()=>onPin(entry._id,!entry.isPinned)} title={entry.isPinned?"Unpin":"Pin"}>{I.pin}</button>
            <button className="j-ib" onClick={()=>onEdit(entry)} title="Edit">{I.pen}</button>
            <button className="j-ib d" onClick={()=>onDelete(entry._id)} title="Delete">{I.trash}</button>
          </div>
        </div>
        {entry.prompt&&<div className="je-prompt">{I.spark} {entry.prompt}</div>}
        <div className="je-body" style={{WebkitLineClamp:exp?"unset":3}}>
          {exp?entry.body:entry.body.slice(0,280)+(isLong&&!exp?"…":"")}
        </div>
        {isLong&&<button className="je-more" onClick={()=>setExp(e=>!e)}>{exp?"Collapse ↑":"Continue reading ↓"}</button>}
        {entry.tags?.length>0&&(
          <div className="je-tags">
            {entry.tags.map(t=><span key={t} className="je-tag">{I.tag} {t}</span>)}
          </div>
        )}
      </div>
    </article>
  );
}

// ── Entry Card (Grid) ──
function EntryCardGrid({ entry, onEdit, onDelete, onPin, deleting }){
  const mood=MOODS.find(m=>m.id===entry.mood);
  const words=entry.wordCount||wc(entry.body);
  return(
    <article className={`jeg${deleting?" jeg-del":""}`}
      style={{borderColor:mood?(mood.color+"33"):"rgba(255,255,255,.08)"}}>
      <div style={{height:3,background:`linear-gradient(90deg,${mood?.color||"#a8c5b5"},${mood?.color||"#a8c5b5"}00)`}}/>
      <div className="jeg-inner">
        <div className="jeg-top">
          <span style={{fontSize:"1.6rem"}}>{mood?.emoji||"✍️"}</span>
          <div className="jeg-acts">
            <button className="j-ib" onClick={()=>onPin(entry._id,!entry.isPinned)}>{I.pin}</button>
            <button className="j-ib" onClick={()=>onEdit(entry)}>{I.pen}</button>
            <button className="j-ib d" onClick={()=>onDelete(entry._id)}>{I.trash}</button>
          </div>
        </div>
        {entry.isPinned&&<div style={{fontSize:".6rem",color:"#fcd34d",marginBottom:5,display:"flex",alignItems:"center",gap:4}}>{I.pin} Pinned</div>}
        {entry.title&&<div className="jeg-title">{entry.title}</div>}
        <div className="jeg-date">{fmt(entry.createdAt,"long")}</div>
        <div className="jeg-body">{entry.body.slice(0,130)}{entry.body.length>130?"…":""}</div>
        <div className="jeg-foot">
          <span style={{fontSize:".68rem",color:"rgba(237,236,234,.3)",display:"flex",alignItems:"center",gap:3}}>{I.book} {words} words</span>
          {entry.tags?.slice(0,2).map(t=><span key={t} className="je-tag" style={{fontSize:".58rem",padding:"1px 6px"}}>{t}</span>)}
        </div>
      </div>
    </article>
  );
}

// ─────────────── MAIN ───────────────
export default function JournalPage(){
  const [entries,  setEntries]  = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [saving,   setSaving]   = useState(false);
  const [error,    setError]    = useState("");
  const [modal,    setModal]    = useState(false);
  const [editE,    setEditE]    = useState(null);
  const [showCal,  setShowCal]  = useState(false);
  const [search,   setSearch]   = useState("");
  const [moodF,    setMoodF]    = useState("all");
  const [tagF,     setTagF]     = useState("all");
  const [viewMode, setViewMode] = useState("list");
  const [deleting, setDeleting] = useState(null);

  useEffect(()=>{ load(); },[]);

  async function load(){
    setLoading(true); setError("");
    try{ setEntries(await getEntries()); }
    catch(e){ setError(e.message); }
    finally{ setLoading(false); }
  }

  async function handleSave(form){
    setSaving(true);
    try{
      if(editE){ const u=await updateEntry(editE._id,form); setEntries(e=>e.map(x=>x._id===editE._id?u:x)); }
      else{ const c=await createEntry(form); setEntries(e=>[c,...e]); }
      setModal(false); setEditE(null);
    }catch(e){ setError(e.message); }
    finally{ setSaving(false); }
  }

  async function handleDelete(id){
    setDeleting(id);
    try{ await deleteEntry(id); setEntries(e=>e.filter(x=>x._id!==id)); }
    catch(e){ setError(e.message); }
    finally{ setDeleting(null); }
  }

  async function handlePin(id,val){
    try{ const u=await updateEntry(id,{isPinned:val}); setEntries(e=>e.map(x=>x._id===id?u:x)); }
    catch(e){ setError(e.message); }
  }

  const totalWords = entries.reduce((s,e)=>s+(e.wordCount||wc(e.body)),0);
  const streak     = calcStreak(entries);
  const thisMonth  = entries.filter(e=>new Date(e.createdAt).getMonth()===new Date().getMonth()).length;
  const allTags    = [...new Set(entries.flatMap(e=>e.tags||[]))];
  const todayEntry = entries.find(e=>new Date(e.createdAt).toDateString()===new Date().toDateString());

  const filtered = entries.filter(e=>{
    if(moodF!=="all"&&e.mood!==moodF) return false;
    if(tagF!=="all"&&!e.tags?.includes(tagF)) return false;
    if(search&&!e.body.toLowerCase().includes(search.toLowerCase())&&!e.title?.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  }).sort((a,b)=>{
    if(a.isPinned&&!b.isPinned) return -1;
    if(!a.isPinned&&b.isPinned) return 1;
    return new Date(b.createdAt)-new Date(a.createdAt);
  });

  const grouped=filtered.reduce((acc,e)=>{
    const k=fmt(e.createdAt,"month");
    if(!acc[k]) acc[k]=[];
    acc[k].push(e);
    return acc;
  },{});

  return(
    <div className="jp-wrap">
      <style>{`
        @keyframes jIn   { from{opacity:0;transform:translateY(14px)} to{opacity:1;transform:translateY(0)} }
        @keyframes jSpin { to{transform:rotate(360deg)} }
        @keyframes jUp   { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:translateY(0)} }

        /* ── ROOT — full height scrollable ── */
        .jp-wrap {
          height:100%;
          overflow-y:auto;
          overflow-x:hidden;
          scrollbar-width:thin;
          scrollbar-color:rgba(255,255,255,.08) transparent;
        }
        .jp-wrap::-webkit-scrollbar { width:4px; }
        .jp-wrap::-webkit-scrollbar-thumb { background:rgba(255,255,255,.08); border-radius:4px; }

        .jp-root { padding:32px 44px 80px; max-width:980px; font-family:'DM Sans',sans-serif; animation:jIn .5s ease both; }

        /* ── HERO ── */
        .jp-hero-top { display:flex; align-items:flex-start; justify-content:space-between; flex-wrap:wrap; gap:16px; margin-bottom:26px; }
        .jp-h1 { font-family:'Playfair Display',serif; font-size:clamp(2rem,4vw,2.8rem); font-weight:400; color:#edecea; line-height:1.05; }
        .jp-h1 em { font-style:italic; color:#a8c5b5; }
        .jp-h1-sub { font-size:.82rem; color:rgba(237,236,234,.32); margin-top:6px; display:flex; align-items:center; gap:8px; }
        .jp-hbtns { display:flex; gap:8px; align-items:center; flex-shrink:0; }
        .jp-write-btn { display:flex; align-items:center; gap:8px; padding:11px 22px; border-radius:10px; background:#a8c5b5; color:#0c0c0e; border:none; cursor:pointer; font-family:'DM Sans',sans-serif; font-size:.88rem; font-weight:500; transition:all .2s; white-space:nowrap; }
        .jp-write-btn:hover { background:#bdd4c7; transform:translateY(-1px); box-shadow:0 8px 24px rgba(168,197,181,.2); }
        .jp-cal-btn { display:flex; align-items:center; gap:7px; padding:10px 16px; border-radius:10px; border:1px solid rgba(255,255,255,.1); background:rgba(255,255,255,.04); color:rgba(237,236,234,.55); font-family:'DM Sans',sans-serif; font-size:.82rem; cursor:pointer; transition:all .2s; white-space:nowrap; }
        .jp-cal-btn:hover { background:rgba(255,255,255,.08); color:#edecea; border-color:rgba(255,255,255,.18); }

        /* ── STATS ── */
        .jp-stats { display:grid; grid-template-columns:repeat(5,1fr); gap:12px; margin-bottom:22px; }
        .jp-stat { background:#16161a; border:1px solid rgba(255,255,255,.07); border-radius:13px; padding:15px 17px; position:relative; overflow:hidden; transition:all .2s; }
        .jp-stat:hover { border-color:rgba(255,255,255,.13); transform:translateY(-1px); }
        .jp-stat-glow { position:absolute; top:-35px; right:-35px; width:80px; height:80px; border-radius:50%; pointer-events:none; }
        .jp-stat-lbl { font-size:.58rem; letter-spacing:.13em; text-transform:uppercase; color:rgba(237,236,234,.26); margin-bottom:7px; display:flex; align-items:center; gap:5px; }
        .jp-stat-val { font-family:'Playfair Display',serif; font-size:2rem; color:#edecea; line-height:1; }
        .jp-stat-sub { font-size:.63rem; color:rgba(237,236,234,.25); margin-top:4px; }

        /* ── TODAY BANNER ── */
        .jp-today { border-radius:14px; padding:16px 20px; margin-bottom:24px; display:flex; align-items:center; gap:16px; }
        .jp-today-ico { font-size:2.2rem; flex-shrink:0; }
        .jp-today-txt { flex:1; font-size:.85rem; color:rgba(237,236,234,.55); line-height:1.5; }
        .jp-today-txt strong { color:#edecea; display:block; margin-bottom:3px; font-size:.95rem; font-weight:500; }
        .jp-today-btn { padding:9px 20px; border-radius:9px; border:1px solid; background:transparent; font-family:'DM Sans',sans-serif; font-size:.8rem; cursor:pointer; transition:all .2s; white-space:nowrap; font-weight:500; }

        /* ── MOOD CHIPS ── */
        .jp-mood-chips { display:flex; gap:6px; flex-wrap:wrap; margin-bottom:16px; }
        .jp-chip { display:flex; align-items:center; gap:5px; padding:6px 14px; border-radius:20px; border:1px solid rgba(255,255,255,.09); background:transparent; color:rgba(237,236,234,.4); font-size:.75rem; cursor:pointer; font-family:'DM Sans',sans-serif; transition:all .2s; }
        .jp-chip:hover { border-color:rgba(255,255,255,.18); color:rgba(237,236,234,.7); }
        .jp-chip.on { font-weight:500; }

        /* ── TOOLBAR ── */
        .jp-toolbar { display:flex; align-items:center; gap:10px; flex-wrap:wrap; margin-bottom:22px; }
        .jp-sw { position:relative; flex:1; min-width:160px; }
        .jp-si { position:absolute; left:12px; top:50%; transform:translateY(-50%); color:rgba(237,236,234,.3); line-height:0; }
        .jp-search { width:100%; padding:9px 12px 9px 38px; border-radius:10px; background:rgba(255,255,255,.05); border:1px solid rgba(255,255,255,.09); color:#edecea; font-family:'DM Sans',sans-serif; font-size:.84rem; outline:none; transition:all .2s; }
        .jp-search:focus { border-color:rgba(168,197,181,.35); background:rgba(168,197,181,.04); }
        .jp-search::placeholder { color:rgba(237,236,234,.22); }
        .jp-sel { padding:9px 12px; border-radius:10px; background:rgba(255,255,255,.05); border:1px solid rgba(255,255,255,.09); color:rgba(237,236,234,.5); font-family:'DM Sans',sans-serif; font-size:.78rem; outline:none; cursor:pointer; transition:border-color .2s; }
        .jp-sel:focus { border-color:rgba(168,197,181,.3); }
        .jp-vb { width:36px; height:36px; border-radius:9px; border:1px solid rgba(255,255,255,.09); background:transparent; color:rgba(237,236,234,.35); cursor:pointer; display:flex; align-items:center; justify-content:center; transition:all .2s; }
        .jp-vb:hover { background:rgba(255,255,255,.07); color:rgba(237,236,234,.7); }
        .jp-vb.on { background:rgba(168,197,181,.1); border-color:rgba(168,197,181,.28); color:#a8c5b5; }

        /* ── MONTH GROUP ── */
        .jp-mgrp { margin-bottom:32px; }
        .jp-mhead { display:flex; align-items:center; gap:10px; margin-bottom:14px; }
        .jp-mlbl { font-size:.66rem; letter-spacing:.14em; text-transform:uppercase; color:rgba(237,236,234,.3); }
        .jp-mline { flex:1; height:1px; background:rgba(255,255,255,.05); }
        .jp-mcnt { font-size:.62rem; color:rgba(237,236,234,.2); background:rgba(255,255,255,.04); padding:2px 9px; border-radius:10px; border:1px solid rgba(255,255,255,.06); }

        /* ── ENTRY LIST ── */
        .je { display:flex; background:#16161a; border:1px solid rgba(255,255,255,.07); border-radius:14px; overflow:hidden; margin-bottom:8px; transition:all .2s; animation:jUp .3s ease both; }
        .je:hover { border-color:rgba(255,255,255,.13); box-shadow:0 4px 20px rgba(0,0,0,.25); }
        .je.je-del { opacity:.3; transform:scale(.99); }
        .je-bar { width:3px; flex-shrink:0; }
        .je-content { flex:1; padding:15px 20px; min-width:0; }
        .je-top { display:flex; align-items:flex-start; justify-content:space-between; margin-bottom:9px; gap:10px; }
        .je-title { font-family:'Playfair Display',serif; font-size:1.02rem; color:#edecea; margin-bottom:3px; }
        .je-date-main { font-size:.9rem; color:#edecea; }
        .je-meta { font-size:.7rem; color:rgba(237,236,234,.32); }
        .je-acts { display:flex; gap:3px; opacity:0; transition:opacity .15s; flex-shrink:0; }
        .je:hover .je-acts { opacity:1; }
        .je-prompt { font-size:.74rem; color:#a8c5b5; font-style:italic; margin-bottom:8px; opacity:.8; display:flex; align-items:flex-start; gap:6px; line-height:1.5; }
        .je-body { font-size:.86rem; color:rgba(237,236,234,.55); line-height:1.78; display:-webkit-box; -webkit-box-orient:vertical; overflow:hidden; }
        .je-more { background:none; border:none; cursor:pointer; color:rgba(168,197,181,.65); font-size:.74rem; font-family:'DM Sans',sans-serif; padding:5px 0; display:block; transition:color .2s; }
        .je-more:hover { color:#a8c5b5; }
        .je-tags { display:flex; gap:5px; flex-wrap:wrap; margin-top:11px; }
        .je-tag { display:flex; align-items:center; gap:4px; font-size:.63rem; color:rgba(237,236,234,.32); background:rgba(255,255,255,.04); border:1px solid rgba(255,255,255,.07); padding:3px 9px; border-radius:10px; }

        /* ── ENTRY GRID ── */
        .jp-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(270px,1fr)); gap:12px; }
        .jeg { background:#16161a; border:1px solid; border-radius:14px; overflow:hidden; transition:all .2s; animation:jUp .3s ease both; }
        .jeg:hover { transform:translateY(-3px); box-shadow:0 10px 32px rgba(0,0,0,.35); }
        .jeg.jeg-del { opacity:.3; }
        .jeg-inner { padding:17px 18px; }
        .jeg-top { display:flex; align-items:flex-start; justify-content:space-between; margin-bottom:10px; }
        .jeg-title { font-family:'Playfair Display',serif; font-size:.98rem; color:#edecea; margin-bottom:5px; }
        .jeg-date { font-size:.68rem; color:rgba(237,236,234,.3); margin-bottom:9px; }
        .jeg-body { font-size:.81rem; color:rgba(237,236,234,.5); line-height:1.65; margin-bottom:11px; }
        .jeg-foot { display:flex; align-items:center; gap:6px; flex-wrap:wrap; }
        .jeg-acts { display:flex; gap:2px; opacity:0; transition:opacity .15s; }
        .jeg:hover .jeg-acts { opacity:1; }

        /* ── ICON BTNS ── */
        .j-ib { background:none; border:none; cursor:pointer; color:rgba(237,236,234,.28); padding:6px; line-height:0; border-radius:7px; transition:all .15s; }
        .j-ib:hover { color:rgba(237,236,234,.85); background:rgba(255,255,255,.08); }
        .j-ib.d:hover { color:#f87171; background:rgba(248,113,113,.1); }

        /* ── LOADING / EMPTY / ERROR ── */
        .jp-center { display:flex; align-items:center; justify-content:center; gap:10px; padding:80px; color:rgba(237,236,234,.25); font-size:.85rem; }
        .jp-err { background:rgba(248,113,113,.08); border:1px solid rgba(248,113,113,.2); border-radius:11px; padding:11px 16px; font-size:.82rem; color:#fca5a5; margin-bottom:16px; display:flex; justify-content:space-between; align-items:center; }
        .jp-empty { text-align:center; padding:80px 20px; color:rgba(237,236,234,.22); }

        /* ── WRITE MODAL ── */
        .jw-bg { position:fixed; inset:0; background:rgba(0,0,0,.82); backdrop-filter:blur(14px); z-index:600; display:flex; align-items:center; justify-content:center; padding:24px; animation:jIn .2s ease; }
        .jw-box { background:#16161a; border:1px solid rgba(255,255,255,.1); border-radius:20px; padding:28px 32px; width:100%; max-width:660px; max-height:90vh; overflow-y:auto; scrollbar-width:thin; scrollbar-color:rgba(255,255,255,.08) transparent; }
        .jw-box::-webkit-scrollbar { width:3px; }
        .jw-box::-webkit-scrollbar-thumb { background:rgba(255,255,255,.08); border-radius:3px; }
        .jw-head { display:flex; align-items:flex-start; justify-content:space-between; gap:12px; margin-bottom:20px; padding-bottom:16px; border-bottom:1px solid rgba(255,255,255,.06); }
        .jw-title-inp { width:100%; background:transparent; border:none; color:#edecea; font-family:'Playfair Display',serif; font-size:1.35rem; outline:none; padding:0; }
        .jw-title-inp::placeholder { color:rgba(237,236,234,.2); }
        .jw-moods { display:flex; gap:7px; margin-bottom:16px; }
        .jw-mood { flex:1; padding:9px 4px; border-radius:11px; border:1px solid rgba(255,255,255,.08); background:transparent; cursor:pointer; display:flex; flex-direction:column; align-items:center; gap:4px; transition:all .2s; }
        .jw-mood:hover { background:rgba(255,255,255,.05); border-color:rgba(255,255,255,.14); }
        .jw-prompt-bar { display:flex; align-items:flex-start; gap:9px; padding:11px 14px; background:rgba(168,197,181,.06); border:1px solid rgba(168,197,181,.16); border-radius:10px; margin-bottom:14px; }
        .jw-prompt-btn { display:flex; align-items:center; gap:8px; width:100%; padding:9px 16px; border-radius:10px; border:1px dashed rgba(168,197,181,.22); background:transparent; color:rgba(168,197,181,.7); font-family:'DM Sans',sans-serif; font-size:.8rem; cursor:pointer; transition:all .2s; margin-bottom:14px; }
        .jw-prompt-btn:hover { background:rgba(168,197,181,.07); border-color:rgba(168,197,181,.4); color:#a8c5b5; }
        .jw-body { width:100%; padding:14px 16px; border-radius:12px; background:rgba(255,255,255,.04); border:1px solid rgba(255,255,255,.08); color:#edecea; font-family:'DM Sans',sans-serif; font-size:.92rem; outline:none; resize:none; line-height:1.85; margin-bottom:14px; transition:all .2s; }
        .jw-body:focus { border-color:rgba(168,197,181,.3); background:rgba(168,197,181,.03); }
        .jw-body::placeholder { color:rgba(237,236,234,.16); }
        .jw-tags { display:flex; flex-wrap:wrap; gap:6px; margin-bottom:20px; }
        .jw-tag-btn { padding:6px 12px; border-radius:20px; border:1px solid rgba(255,255,255,.1); background:transparent; color:rgba(237,236,234,.4); font-size:.75rem; cursor:pointer; font-family:'DM Sans',sans-serif; transition:all .2s; display:flex; align-items:center; gap:4px; }
        .jw-tag-btn:hover { border-color:rgba(255,255,255,.2); color:rgba(237,236,234,.7); }
        .jw-tag-btn.on { background:rgba(168,197,181,.15); border-color:rgba(168,197,181,.4); color:#a8c5b5; }
        .jw-footer { display:flex; gap:10px; padding-top:4px; }
        .jw-cancel { flex:1; padding:11px; border-radius:10px; border:1px solid rgba(255,255,255,.1); background:transparent; color:rgba(237,236,234,.42); font-family:'DM Sans',sans-serif; font-size:.86rem; cursor:pointer; transition:all .2s; }
        .jw-cancel:hover { background:rgba(255,255,255,.05); color:#edecea; }
        .jw-save { flex:2.5; padding:11px; border-radius:10px; border:none; color:#0c0c0e; font-family:'DM Sans',sans-serif; font-size:.9rem; font-weight:600; cursor:pointer; display:flex; align-items:center; justify-content:center; gap:8px; transition:all .2s; }
        .jw-save:hover:not(:disabled) { filter:brightness(1.08); transform:translateY(-1px); box-shadow:0 6px 20px rgba(0,0,0,.3); }
        .jw-save:disabled { opacity:.5; cursor:not-allowed; }

        /* ── CALENDAR MODAL ── */
        .jcal-bg { position:fixed; inset:0; background:rgba(0,0,0,.82); backdrop-filter:blur(14px); z-index:600; display:flex; align-items:center; justify-content:center; padding:24px; animation:jIn .2s ease; }
        .jcal-box { background:#16161a; border:1px solid rgba(255,255,255,.1); border-radius:18px; padding:26px 28px; width:100%; max-width:400px; }
        .jcal-head { display:flex; align-items:center; margin-bottom:8px; }
        .jcal-nav { background:rgba(255,255,255,.06); border:1px solid rgba(255,255,255,.1); color:rgba(237,236,234,.7); width:32px; height:32px; border-radius:8px; cursor:pointer; font-size:1.1rem; display:flex; align-items:center; justify-content:center; transition:all .2s; }
        .jcal-nav:hover { background:rgba(255,255,255,.1); color:#edecea; }

        @media(max-width:760px){
          .jp-root { padding:20px 18px 80px; }
          .jp-stats { grid-template-columns:repeat(3,1fr); }
          .jp-grid  { grid-template-columns:1fr; }
          .jw-box   { padding:22px 20px; }
        }
      `}</style>

      <div className="jp-root">
        {/* HERO */}
        <div className="jp-hero-top">
          <div>
            <h1 className="jp-h1">Thought <em>Pages</em></h1>
            <p className="jp-h1-sub">
              <span style={{display:"flex",alignItems:"center",gap:5,color:"#fcd34d"}}>{I.flame} {streak} day streak</span>
              <span style={{color:"rgba(237,236,234,.2)"}}>·</span>
              {entries.length} entries
              <span style={{color:"rgba(237,236,234,.2)"}}>·</span>
              {totalWords.toLocaleString()} words
            </p>
          </div>
          <div className="jp-hbtns">
            <button className="jp-cal-btn" onClick={()=>setShowCal(true)}>
              {I.cal} Calendar
            </button>
            <button className="jp-write-btn" onClick={()=>{setEditE(null);setModal(true);}}>
              {I.plus} Write now
            </button>
          </div>
        </div>

        {/* STATS */}
        <div className="jp-stats">
          {[
            {lbl:"Streak",        val:streak,                                                      sub:"🔥 days in a row",  glow:"rgba(252,211,77,.12)",  color:"#fcd34d"},
            {lbl:"Total entries", val:entries.length,                                               sub:"all time",          glow:"rgba(168,197,181,.1)",  color:"#edecea"},
            {lbl:"Words written", val:totalWords>999?(totalWords/1000).toFixed(1)+"k":totalWords,  sub:"total",             glow:"rgba(147,197,253,.1)",  color:"#edecea"},
            {lbl:"This month",    val:thisMonth,                                                    sub:"entries",           glow:"rgba(134,239,172,.08)", color:"#edecea"},
            {lbl:"Avg length",    val:entries.length?Math.round(totalWords/entries.length):0,       sub:"words/entry",       glow:"rgba(249,168,212,.08)", color:"#edecea"},
          ].map(s=>(
            <div key={s.lbl} className="jp-stat">
              <div className="jp-stat-glow" style={{background:`radial-gradient(circle,${s.glow},transparent)`}}/>
              <div className="jp-stat-lbl">{s.lbl}</div>
              <div className="jp-stat-val" style={{color:s.color}}>{s.val}</div>
              <div className="jp-stat-sub">{s.sub}</div>
            </div>
          ))}
        </div>

        {/* TODAY BANNER */}
        {!todayEntry?(
          <div className="jp-today" style={{background:"rgba(168,197,181,.06)",border:"1px solid rgba(168,197,181,.15)"}}>
            <span className="jp-today-ico">✍️</span>
            <div className="jp-today-txt">
              <strong>You haven't written today yet</strong>
              Take 5 minutes to reflect. Your future self will thank you.
            </div>
            <button className="jp-today-btn"
              style={{borderColor:"rgba(168,197,181,.3)",color:"#a8c5b5"}}
              onClick={()=>{setEditE(null);setModal(true);}}>
              Write now →
            </button>
          </div>
        ):(
          <div className="jp-today" style={{background:"rgba(134,239,172,.04)",border:"1px solid rgba(134,239,172,.18)"}}>
            <span className="jp-today-ico">✅</span>
            <div className="jp-today-txt">
              <strong style={{color:"#86efac"}}>Today's entry written!</strong>
              {todayEntry.title||todayEntry.body.slice(0,70)}...
            </div>
            <button className="jp-today-btn"
              style={{borderColor:"rgba(134,239,172,.3)",color:"#86efac"}}
              onClick={()=>{setEditE(todayEntry);setModal(true);}}>
              Edit →
            </button>
          </div>
        )}

        {/* MOOD CHIPS */}
        <div className="jp-mood-chips">
          <button className={`jp-chip${moodF==="all"?" on":""}`}
            style={moodF==="all"?{background:"rgba(168,197,181,.12)",borderColor:"rgba(168,197,181,.3)",color:"#a8c5b5"}:{}}
            onClick={()=>setMoodF("all")}>All moods</button>
          {MOODS.map(m=>(
            <button key={m.id} className={`jp-chip${moodF===m.id?" on":""}`}
              style={moodF===m.id?{background:m.color+"18",borderColor:m.color+"44",color:m.color}:{}}
              onClick={()=>setMoodF(moodF===m.id?"all":m.id)}>
              {m.emoji} {m.label}
            </button>
          ))}
        </div>

        {/* TOOLBAR */}
        <div className="jp-toolbar">
          <div className="jp-sw">
            <span className="jp-si">{I.search}</span>
            <input className="jp-search" placeholder="Search entries..." value={search} onChange={e=>setSearch(e.target.value)}/>
          </div>
          <select className="jp-sel" value={tagF} onChange={e=>setTagF(e.target.value)}>
            <option value="all">All tags</option>
            {allTags.map(t=><option key={t} value={t}>{t}</option>)}
          </select>
          <div style={{display:"flex",gap:4}}>
            <button className={`jp-vb${viewMode==="list"?" on":""}`} onClick={()=>setViewMode("list")} title="List view">{I.list}</button>
            <button className={`jp-vb${viewMode==="grid"?" on":""}`} onClick={()=>setViewMode("grid")} title="Grid view">{I.grid}</button>
          </div>
        </div>

        {/* ERROR */}
        {error&&(
          <div className="jp-err">
            <span>⚠ {error}</span>
            <button className="j-ib" onClick={()=>setError("")}>{I.close}</button>
          </div>
        )}

        {/* ENTRIES */}
        {loading?(
          <div className="jp-center"><Spin/> Loading your entries...</div>
        ):filtered.length===0?(
          <div className="jp-empty">
            <div style={{fontSize:"3rem",opacity:.15,marginBottom:14}}>✍️</div>
            <div style={{fontFamily:"'Playfair Display',serif",fontSize:"1.1rem",marginBottom:6}}>
              {entries.length===0?"Your journal is empty":"No entries match"}
            </div>
            <div style={{fontSize:".82rem"}}>
              {entries.length===0?"Write your first entry to get started.":"Try adjusting your filters."}
            </div>
          </div>
        ):(
          Object.entries(grouped).map(([month,items])=>(
            <div key={month} className="jp-mgrp">
              <div className="jp-mhead">
                <span className="jp-mlbl">{month}</span>
                <div className="jp-mline"/>
                <span className="jp-mcnt">{items.length}</span>
              </div>
              {viewMode==="grid"?(
                <div className="jp-grid">
                  {items.map(e=>(
                    <EntryCardGrid key={e._id} entry={e} deleting={deleting===e._id}
                      onEdit={e=>{setEditE(e);setModal(true);}} onDelete={handleDelete} onPin={handlePin}/>
                  ))}
                </div>
              ):(
                items.map(e=>(
                  <EntryCard key={e._id} entry={e} deleting={deleting===e._id}
                    onEdit={e=>{setEditE(e);setModal(true);}} onDelete={handleDelete} onPin={handlePin}/>
                ))
              )}
            </div>
          ))
        )}
      </div>

      {modal&&<WriteModal entry={editE} loading={saving} onSave={handleSave} onClose={()=>{setModal(false);setEditE(null);}}/>}
      {showCal&&<CalModal entries={entries} onClose={()=>setShowCal(false)}/>}
    </div>
  );
}