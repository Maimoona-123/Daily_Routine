// src/pages/WaterIntake.jsx
import { useState, useEffect } from "react";

const SK = "ro_water_v2";
const TODAY = new Date().toDateString();

function getStore(){
  try{ return JSON.parse(localStorage.getItem(SK))||{}; }catch{ return {}; }
}
function todayData(){
  const store=getStore();
  if(store.date!==TODAY) return { date:TODAY, glasses:0, log:[], goal:8 };
  return store;
}

const GLASS_SIZES = [
  { id:"small",  ml:150, label:"Small",  emoji:"🥛" },
  { id:"medium", ml:250, label:"Medium", emoji:"🥤" },
  { id:"large",  ml:350, label:"Large",  emoji:"🫙" },
  { id:"bottle", ml:500, label:"Bottle", emoji:"🍶" },
];

function last7(){
  return Array.from({length:7},(_,i)=>{ const d=new Date(); d.setDate(d.getDate()-(6-i)); return d.toDateString(); });
}

export default function WaterIntake(){
  const [data,    setData]    = useState(todayData);
  const [goal,    setGoal]    = useState(()=>todayData().goal||8);
  const [history, setHistory] = useState(()=>{ try{return JSON.parse(localStorage.getItem("ro_water_hist"))||[];}catch{return[];} });
  const [size,    setSize]    = useState("medium");
  const [editing, setEditing] = useState(false);
  const [goalInp, setGoalInp] = useState(goal);

  const glasses = data.glasses||0;
  const pct     = Math.min(Math.round((glasses/goal)*100),100);
  const ml      = (data.log||[]).reduce((s,l)=>s+(GLASS_SIZES.find(g=>g.id===l.size)?.ml||250),0);

  useEffect(()=>{
    const updated = {...data, goal};
    localStorage.setItem(SK, JSON.stringify(updated));
  },[data,goal]);

  useEffect(()=>{
    localStorage.setItem("ro_water_hist", JSON.stringify(history));
  },[history]);

  function addGlass(){
    const now = new Date().toISOString();
    const newLog = [...(data.log||[]),{size,time:now}];
    const newGlasses = glasses+1;
    const updated = {...data, glasses:newGlasses, log:newLog, goal, date:TODAY};
    setData(updated);
    // Save to history
    const today = TODAY;
    setHistory(h=>{
      const existing = h.find(x=>x.date===today);
      if(existing) return h.map(x=>x.date===today?{...x,glasses:newGlasses,ml:ml+(GLASS_SIZES.find(g=>g.id===size)?.ml||250)}:x);
      return [...h,{date:today,glasses:newGlasses,ml:ml+(GLASS_SIZES.find(g=>g.id===size)?.ml||250),goal}];
    });
  }

  function removeGlass(){
    if(glasses<=0) return;
    const newLog = [...(data.log||[])].slice(0,-1);
    const newGlasses = glasses-1;
    const updated = {...data, glasses:newGlasses, log:newLog};
    setData(updated);
  }

  function setGlassCount(n){
    const updated = {...data, glasses:n};
    setData(updated);
  }

  const week7 = last7().map(d=>{
    const h=history.find(x=>x.date===d);
    return { date:d, glasses:h?.glasses||0, goal:h?.goal||goal, lbl:["S","M","T","W","T","F","S"][new Date(d).getDay()], isToday:d===TODAY };
  });

  const avgGlasses = history.length ? Math.round(history.reduce((s,h)=>s+h.glasses,0)/history.length*10)/10 : 0;
  const streak = (()=>{
    let s=0,d=new Date();
    while(true){
      const ds=d.toDateString();
      const h=ds===TODAY?data:history.find(x=>x.date===ds);
      if(h&&h.glasses>=(h.goal||goal)){s++;d.setDate(d.getDate()-1);}else break;
    }
    return s;
  })();

  const statusColor = pct>=100?"#86efac":pct>=60?"#93c5fd":pct>=30?"#fcd34d":"#f87171";
  const statusMsg   = pct>=100?"Daily goal reached! 🎉":pct>=60?"Good progress!":pct>=30?"Keep going!":"Drink more water!";

  return(
    <div className="wt-wrap">
      <style>{`
        @keyframes wtIn  { from{opacity:0;transform:translateY(14px)} to{opacity:1;transform:translateY(0)} }
        @keyframes wave  { 0%{transform:translateX(0)} 100%{transform:translateX(-50%)} }
        @keyframes drop  { 0%{opacity:0;transform:translateY(-10px) scale(.8)} 80%{transform:translateY(2px)} 100%{opacity:1;transform:translateY(0) scale(1)} }

        .wt-wrap { height:100%; overflow-y:auto; overflow-x:hidden; scrollbar-width:thin; scrollbar-color:rgba(255,255,255,.07) transparent; }
        .wt-wrap::-webkit-scrollbar { width:3px; }
        .wt-wrap::-webkit-scrollbar-thumb { background:rgba(255,255,255,.08); border-radius:3px; }
        .wt-root { padding:32px 44px 80px; max-width:900px; font-family:'DM Sans',sans-serif; animation:wtIn .5s ease both; }

        .wt-hdr { display:flex; align-items:flex-end; justify-content:space-between; margin-bottom:28px; flex-wrap:wrap; gap:14px; }
        .wt-h1  { font-family:'Playfair Display',serif; font-size:clamp(1.8rem,3.5vw,2.4rem); font-weight:400; color:#edecea; }
        .wt-h1 em { font-style:italic; color:#93c5fd; }
        .wt-sub { font-size:.8rem; color:rgba(237,236,234,.32); margin-top:4px; }

        /* Main layout */
        .wt-layout { display:grid; grid-template-columns:300px 1fr; gap:24px; align-items:start; }

        /* Water bottle visual */
        .wt-bottle-card { background:#16161a; border:1px solid rgba(255,255,255,.07); border-radius:16px; padding:24px; display:flex; flex-direction:column; align-items:center; gap:16px; }
        .wt-bottle { position:relative; width:120px; height:200px; }
        .wt-bottle-outer { position:absolute; inset:0; border:2px solid rgba(147,197,253,.3); border-radius:16px; overflow:hidden; }
        .wt-bottle-fill  { position:absolute; bottom:0; left:0; right:0; background:linear-gradient(to top,rgba(147,197,253,.5),rgba(147,197,253,.2)); transition:height .8s cubic-bezier(.4,0,.2,1); }
        .wt-bottle-wave  { position:absolute; top:0; left:0; width:200%; height:20px; animation:wave 2s linear infinite; }
        .wt-bottle-pct   { position:absolute; inset:0; display:flex; align-items:center; justify-content:center; }

        /* Glasses grid */
        .wt-glasses { display:grid; grid-template-columns:repeat(4,1fr); gap:8px; }
        .wt-glass-cell { aspect-ratio:1; border-radius:12px; border:1px solid; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:4px; cursor:pointer; transition:all .2s; font-size:1.4rem; }
        .wt-glass-cell.filled { background:rgba(147,197,253,.15); border-color:rgba(147,197,253,.4); animation:drop .3s ease; }
        .wt-glass-cell.empty  { background:rgba(255,255,255,.03); border-color:rgba(255,255,255,.08); }
        .wt-glass-cell:hover  { transform:scale(1.05); }
        .wt-glass-lbl { font-size:.55rem; color:rgba(237,236,234,.4); font-family:'DM Sans',sans-serif; }

        /* Size selector */
        .wt-sizes { display:flex; gap:6px; width:100%; }
        .wt-size  { flex:1; padding:7px 4px; border-radius:9px; border:1px solid rgba(255,255,255,.1); background:transparent; cursor:pointer; font-size:.7rem; color:rgba(237,236,234,.4); font-family:'DM Sans',sans-serif; transition:all .2s; text-align:center; }
        .wt-size.on { background:rgba(147,197,253,.15); border-color:rgba(147,197,253,.4); color:#93c5fd; font-weight:500; }

        /* Add/remove buttons */
        .wt-actions { display:flex; gap:8px; width:100%; }
        .wt-add { flex:2; padding:11px; border-radius:10px; border:none; background:#93c5fd; color:#0c0c0e; font-family:'DM Sans',sans-serif; font-size:.88rem; font-weight:500; cursor:pointer; transition:all .2s; }
        .wt-add:hover { filter:brightness(1.08); transform:translateY(-1px); }
        .wt-rem { flex:1; padding:11px; border-radius:10px; border:1px solid rgba(255,255,255,.1); background:transparent; color:rgba(237,236,234,.5); font-family:'DM Sans',sans-serif; font-size:.82rem; cursor:pointer; transition:all .2s; }
        .wt-rem:hover { background:rgba(255,255,255,.07); color:#edecea; }

        /* Right side */
        .wt-side { display:flex; flex-direction:column; gap:16px; }
        .wt-card { background:#16161a; border:1px solid rgba(255,255,255,.07); border-radius:14px; padding:18px 20px; }
        .wt-card-title { font-size:.65rem; letter-spacing:.14em; text-transform:uppercase; color:rgba(237,236,234,.28); margin-bottom:14px; }

        /* Stats */
        .wt-stats { display:grid; grid-template-columns:1fr 1fr; gap:10px; margin-bottom:16px; }
        .wt-stat  { background:rgba(255,255,255,.03); border:1px solid rgba(255,255,255,.06); border-radius:10px; padding:12px; }
        .wt-stat-val { font-family:'Playfair Display',serif; font-size:1.6rem; color:#edecea; line-height:1; }
        .wt-stat-lbl { font-size:.6rem; color:rgba(237,236,234,.28); margin-top:3px; text-transform:uppercase; letter-spacing:.05em; }

        /* Week chart */
        .wt-week { display:flex; gap:6px; align-items:flex-end; height:70px; }
        .wt-wday { flex:1; display:flex; flex-direction:column; align-items:center; gap:4px; }
        .wt-wbar { width:100%; border-radius:3px 3px 0 0; transition:height .6s ease; position:relative; }
        .wt-wlbl { font-size:.6rem; color:rgba(237,236,234,.3); }

        /* Log timeline */
        .wt-timeline { display:flex; flex-direction:column; gap:6px; }
        .wt-log-item { display:flex; align-items:center; gap:10px; padding:8px 12px; background:rgba(255,255,255,.03); border-radius:9px; border:1px solid rgba(255,255,255,.06); }
        .wt-log-emo  { font-size:1.2rem; flex-shrink:0; }
        .wt-log-info { flex:1; }
        .wt-log-size { font-size:.8rem; color:#edecea; }
        .wt-log-time { font-size:.67rem; color:rgba(237,236,234,.3); }
        .wt-log-ml   { font-size:.72rem; color:#93c5fd; font-weight:500; }

        @media(max-width:820px){ .wt-layout{grid-template-columns:1fr;} .wt-root{padding:20px 18px 80px;} }
      `}</style>

      <div className="wt-root">
        <div className="wt-hdr">
          <div>
            <h1 className="wt-h1">Hydration <em>Log</em></h1>
            <p className="wt-sub">{glasses}/{goal} glasses · {ml}ml · {statusMsg}</p>
          </div>
          {/* Goal edit */}
          <div style={{display:"flex",alignItems:"center",gap:10}}>
            {editing?(
              <>
                <span style={{fontSize:".78rem",color:"rgba(237,236,234,.4)"}}>Daily goal:</span>
                <input type="number" min={1} max={20} value={goalInp} onChange={e=>setGoalInp(Number(e.target.value))}
                  style={{width:60,padding:"6px 8px",borderRadius:8,border:"1px solid rgba(255,255,255,.15)",background:"rgba(255,255,255,.05)",color:"#edecea",fontFamily:"'DM Sans',sans-serif",fontSize:".88rem",outline:"none",textAlign:"center"}}/>
                <button onClick={()=>{setGoal(goalInp);setEditing(false);}}
                  style={{padding:"7px 14px",borderRadius:8,border:"none",background:"#93c5fd",color:"#0c0c0e",fontFamily:"'DM Sans',sans-serif",fontSize:".78rem",fontWeight:500,cursor:"pointer"}}>Save</button>
              </>
            ):(
              <button onClick={()=>{setGoalInp(goal);setEditing(true);}}
                style={{padding:"8px 16px",borderRadius:9,border:"1px solid rgba(255,255,255,.1)",background:"rgba(255,255,255,.05)",color:"rgba(237,236,234,.5)",fontFamily:"'DM Sans',sans-serif",fontSize:".78rem",cursor:"pointer",transition:"all .2s"}}>
                Goal: {goal} glasses
              </button>
            )}
          </div>
        </div>

        <div className="wt-layout">
          {/* Bottle visual */}
          <div className="wt-bottle-card">
            <div style={{fontSize:".65rem",letterSpacing:".14em",textTransform:"uppercase",color:"rgba(237,236,234,.28)",marginBottom:4}}>Today's intake</div>

            {/* Animated bottle */}
            <div className="wt-bottle">
              <div className="wt-bottle-outer">
                <div className="wt-bottle-fill" style={{height:`${pct}%`}}>
                  {pct>5&&(
                    <svg className="wt-bottle-wave" viewBox="0 0 200 20" xmlns="http://www.w3.org/2000/svg">
                      <path d="M0 10 Q25 0 50 10 Q75 20 100 10 Q125 0 150 10 Q175 20 200 10 L200 20 L0 20Z" fill="rgba(147,197,253,.4)"/>
                    </svg>
                  )}
                </div>
              </div>
              <div className="wt-bottle-pct">
                <div style={{textAlign:"center"}}>
                  <div style={{fontFamily:"'Playfair Display',serif",fontSize:"1.8rem",color:pct>40?"#0c0c0e":"#edecea",lineHeight:1}}>{pct}%</div>
                  <div style={{fontSize:".6rem",color:pct>40?"rgba(12,12,14,.6)":"rgba(237,236,234,.4)",marginTop:2}}>{ml}ml</div>
                </div>
              </div>
            </div>

            {/* Status */}
            <div style={{padding:"8px 16px",borderRadius:20,background:statusColor+"18",border:`1px solid ${statusColor}33`,color:statusColor,fontSize:".78rem",fontWeight:500}}>
              {statusMsg}
            </div>

            {/* Glasses grid — 8 max */}
            <div className="wt-glasses">
              {Array.from({length:Math.max(goal,8)},(_,i)=>(
                <div key={i} className={`wt-glass-cell ${i<glasses?"filled":"empty"}`}
                  onClick={()=>i<glasses?setGlassCount(i):setGlassCount(i+1)}>
                  <span>{i<glasses?"💧":"○"}</span>
                  <span className="wt-glass-lbl">{i+1}</span>
                </div>
              ))}
            </div>

            {/* Size selector */}
            <div className="wt-sizes">
              {GLASS_SIZES.map(s=>(
                <button key={s.id} className={`wt-size${size===s.id?" on":""}`} onClick={()=>setSize(s.id)}>
                  {s.emoji}<br/>{s.ml}ml
                </button>
              ))}
            </div>

            {/* Actions */}
            <div className="wt-actions">
              <button className="wt-add" onClick={addGlass}>+ Add glass</button>
              <button className="wt-rem" onClick={removeGlass}>− Remove</button>
            </div>
          </div>

          {/* Right side */}
          <div className="wt-side">
            {/* Stats */}
            <div className="wt-card">
              <div className="wt-card-title">Stats</div>
              <div className="wt-stats">
                {[
                  {lbl:"Today",     val:`${glasses}/${goal}`, sub:"glasses"},
                  {lbl:"Streak",    val:streak,               sub:"days goal met"},
                  {lbl:"Daily avg", val:avgGlasses,           sub:"glasses"},
                  {lbl:"Today ml",  val:`${ml}`,              sub:"milliliters"},
                ].map(s=>(
                  <div key={s.lbl} className="wt-stat">
                    <div className="wt-stat-val">{s.val}</div>
                    <div className="wt-stat-lbl">{s.lbl}</div>
                  </div>
                ))}
              </div>

              {/* Week chart */}
              <div style={{fontSize:".65rem",letterSpacing:".1em",textTransform:"uppercase",color:"rgba(237,236,234,.25)",marginBottom:10}}>This week</div>
              <div className="wt-week">
                {week7.map((d,i)=>(
                  <div key={i} className="wt-wday">
                    <div className="wt-wbar" style={{
                      height:`${d.glasses>0?(d.glasses/Math.max(d.goal,1))*60:4}px`,
                      background:d.glasses>=d.goal?"rgba(134,239,172,.5)":d.glasses>0?"rgba(147,197,253,.4)":"rgba(255,255,255,.07)",
                    }} title={`${d.glasses} glasses`}/>
                    <span className="wt-wlbl" style={{color:d.isToday?"#93c5fd":undefined}}>{d.lbl}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Today's log */}
            {(data.log||[]).length>0&&(
              <div className="wt-card">
                <div className="wt-card-title">Today's log</div>
                <div className="wt-timeline">
                  {[...(data.log||[])].reverse().map((l,i)=>{
                    const gs=GLASS_SIZES.find(g=>g.id===l.size)||GLASS_SIZES[1];
                    return(
                      <div key={i} className="wt-log-item">
                        <span className="wt-log-emo">{gs.emoji}</span>
                        <div className="wt-log-info">
                          <div className="wt-log-size">{gs.label} glass</div>
                          <div className="wt-log-time">{new Date(l.time).toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"})}</div>
                        </div>
                        <span className="wt-log-ml">+{gs.ml}ml</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Tips */}
            <div className="wt-card" style={{background:"rgba(147,197,253,.05)",borderColor:"rgba(147,197,253,.15)"}}>
              <div className="wt-card-title" style={{color:"#93c5fd"}}>💡 Hydration tip</div>
              <div style={{fontSize:".82rem",color:"rgba(237,236,234,.5)",lineHeight:1.6}}>
                {pct<30?"Start your day with 2 glasses of water right after waking up.":
                 pct<60?"Drink a glass of water before each meal to stay on track.":
                 pct<100?"You're almost there! One more glass to hit your daily goal.":
                 "Goal reached! Staying hydrated improves focus, energy, and skin health. 🌟"}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}