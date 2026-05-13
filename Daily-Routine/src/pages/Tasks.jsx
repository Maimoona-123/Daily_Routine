// src/pages/Tasks.jsx
import { useState, useEffect } from "react";
import { getTasks, createTask, toggleTask, updateTask, deleteTask } from "../api/tasks";

const PRIORITIES = ["high", "mid", "low"];
const CATEGORIES = ["General", "Work", "Personal", "Health", "Learning", "Home"];
const P_COLOR    = { high: "#f87171", mid: "#fbbf24", low: "#a8c5b5" };

// ── Icons ──
const Ico = {
  plus:  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>,
  trash: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/></svg>,
  edit:  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>,
  check: <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>,
  close: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>,
  flag:  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/></svg>,
  cal:   <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>,
  spin:  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>,
};

// ── Add Task Modal ──
function AddModal({ onSave, onClose }) {
  const [form, setForm] = useState({ text:"", priority:"mid", category:"General", dueDate:"" });
  const [loading, setLoading] = useState(false);
  const s = k => e => setForm(f => ({ ...f, [k]: e.target.value }));

  async function submit() {
    if (!form.text.trim()) return;
    setLoading(true);
    await onSave(form);
    setLoading(false);
  }

  return (
    <div className="tm-bg" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="tm-box">
        <div className="tm-head">
          <span className="tm-title">New Task</span>
          <button className="t-ib" onClick={onClose}>{Ico.close}</button>
        </div>

        <label className="t-label">What needs to be done?</label>
        <textarea className="tm-textarea" placeholder="Write your task here..."
          value={form.text} onChange={s("text")} autoFocus rows={3}/>

        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
          <div>
            <label className="t-label">Priority</label>
            <div className="tm-chips">
              {PRIORITIES.map(p => (
                <button key={p} className={`tm-chip${form.priority===p?" on":""}`}
                  style={form.priority===p ? { background:P_COLOR[p]+"20", borderColor:P_COLOR[p]+"66", color:P_COLOR[p] } : {}}
                  onClick={() => setForm(f=>({...f,priority:p}))}>{p}</button>
              ))}
            </div>
          </div>
          <div>
            <label className="t-label">Category</label>
            <select className="tm-select" value={form.category} onChange={s("category")}>
              {CATEGORIES.map(c=><option key={c}>{c}</option>)}
            </select>
          </div>
        </div>

        <label className="t-label">Due date (optional)</label>
        <input className="tm-inp" type="date" value={form.dueDate} onChange={s("dueDate")}/>

        <div className="tm-footer">
          <button className="tm-cancel" onClick={onClose}>Cancel</button>
          <button className="tm-save" disabled={loading || !form.text.trim()} onClick={submit}>
            {loading ? <span className="t-spin">{Ico.spin}</span> : null}
            {loading ? "Adding..." : "Add task →"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Edit Modal ──
function EditModal({ task, onSave, onClose }) {
  const [form, setForm] = useState({
    text:     task.text,
    priority: task.priority,
    category: task.category || "General",
    dueDate:  task.dueDate ? task.dueDate.slice(0,10) : "",
  });
  const [loading, setLoading] = useState(false);
  const s = k => e => setForm(f => ({ ...f, [k]: e.target.value }));

  async function submit() {
    if (!form.text.trim()) return;
    setLoading(true);
    await onSave(form);
    setLoading(false);
  }

  return (
    <div className="tm-bg" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="tm-box">
        <div className="tm-head">
          <span className="tm-title">Edit Task</span>
          <button className="t-ib" onClick={onClose}>{Ico.close}</button>
        </div>

        <label className="t-label">Task</label>
        <textarea className="tm-textarea" value={form.text} onChange={s("text")} autoFocus rows={3}/>

        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
          <div>
            <label className="t-label">Priority</label>
            <div className="tm-chips">
              {PRIORITIES.map(p => (
                <button key={p} className={`tm-chip${form.priority===p?" on":""}`}
                  style={form.priority===p ? { background:P_COLOR[p]+"20", borderColor:P_COLOR[p]+"66", color:P_COLOR[p] } : {}}
                  onClick={() => setForm(f=>({...f,priority:p}))}>{p}</button>
              ))}
            </div>
          </div>
          <div>
            <label className="t-label">Category</label>
            <select className="tm-select" value={form.category} onChange={s("category")}>
              {CATEGORIES.map(c=><option key={c}>{c}</option>)}
            </select>
          </div>
        </div>

        <label className="t-label">Due date</label>
        <input className="tm-inp" type="date" value={form.dueDate} onChange={s("dueDate")}/>

        <div className="tm-footer">
          <button className="tm-cancel" onClick={onClose}>Cancel</button>
          <button className="tm-save" disabled={loading} onClick={submit}>
            {loading ? <span className="t-spin">{Ico.spin}</span> : null}
            {loading ? "Saving..." : "Save changes →"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Single Task Row ──
function TaskItem({ task, onToggle, onEdit, onDelete }) {
  const [toggling, setToggling] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const c = P_COLOR[task.priority] || "#a8c5b5";

  const isOverdue = task.dueDate && !task.done &&
    new Date(task.dueDate) < new Date(new Date().toDateString());

  async function handleToggle() {
    setToggling(true);
    await onToggle(task._id);
    setToggling(false);
  }

  async function handleDelete() {
    setDeleting(true);
    await onDelete(task._id);
  }

  return (
    <div className={`ti${task.done?" done":""}${deleting?" deleting":""}`}
      style={task.done ? { borderColor: "rgba(255,255,255,.04)" } : { borderColor: "rgba(255,255,255,.07)" }}>

      {/* Priority bar */}
      <div className="ti-bar" style={{ background: task.done ? "rgba(255,255,255,.1)" : c }}/>

      {/* Check */}
      <button className={`ti-check${task.done?" done":""}`}
        style={task.done ? { background:c, borderColor:c } : { borderColor: c+"66" }}
        onClick={handleToggle} disabled={toggling}>
        {toggling
          ? <span className="t-spin" style={{width:10,height:10}}>{Ico.spin}</span>
          : task.done ? <span style={{color:"#0c0c0e",lineHeight:0}}>{Ico.check}</span> : null
        }
      </button>

      {/* Content */}
      <div className="ti-body">
        <div className={`ti-text${task.done?" done":""}`}>{task.text}</div>
        <div className="ti-meta">
          <span className="ti-badge" style={{ color:c, background:c+"12", borderColor:c+"33" }}>
            {Ico.flag} {task.priority}
          </span>
          {task.category && task.category !== "General" && (
            <span className="ti-badge" style={{ color:"rgba(237,236,234,.4)", background:"rgba(255,255,255,.04)", borderColor:"rgba(255,255,255,.08)" }}>
              {task.category}
            </span>
          )}
          {task.dueDate && (
            <span className="ti-badge" style={{
              color:  isOverdue ? "#f87171" : "rgba(237,236,234,.35)",
              background: isOverdue ? "rgba(248,113,113,.08)" : "rgba(255,255,255,.04)",
              borderColor: isOverdue ? "rgba(248,113,113,.25)" : "rgba(255,255,255,.08)",
            }}>
              {Ico.cal} {new Date(task.dueDate).toLocaleDateString("en-US",{month:"short",day:"numeric"})}
              {isOverdue && " · overdue"}
            </span>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="ti-acts">
        <button className="t-ib" onClick={() => onEdit(task)}>{Ico.edit}</button>
        <button className="t-ib danger" onClick={handleDelete} disabled={deleting}>{Ico.trash}</button>
      </div>
    </div>
  );
}

// ─────────────── MAIN PAGE ───────────────
export default function TasksPage() {
  const [tasks,      setTasks]      = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [error,      setError]      = useState("");
  const [showAdd,    setShowAdd]    = useState(false);
  const [editTask,   setEditTask]   = useState(null);
  const [filter,     setFilter]     = useState("all");    // all | active | done
  const [filterCat,  setFilterCat]  = useState("All");
  const [filterPri,  setFilterPri]  = useState("All");
  const [search,     setSearch]     = useState("");

  // Load tasks on mount
  useEffect(() => { loadTasks(); }, []);

  async function loadTasks() {
    setLoading(true); setError("");
    try {
      const data = await getTasks();
      setTasks(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleAdd(form) {
    try {
      const task = await createTask(form);
      setTasks(t => [task, ...t]);
      setShowAdd(false);
    } catch (err) { setError(err.message); }
  }

  async function handleToggle(id) {
    try {
      const updated = await toggleTask(id);
      setTasks(t => t.map(x => x._id === id ? updated : x));
    } catch (err) { setError(err.message); }
  }

  async function handleEdit(form) {
    try {
      const updated = await updateTask(editTask._id, form);
      setTasks(t => t.map(x => x._id === editTask._id ? updated : x));
      setEditTask(null);
    } catch (err) { setError(err.message); }
  }

  async function handleDelete(id) {
    try {
      await deleteTask(id);
      setTasks(t => t.filter(x => x._id !== id));
    } catch (err) { setError(err.message); }
  }

  // Stats
  const total  = tasks.length;
  const done   = tasks.filter(t => t.done).length;
  const active = total - done;
  const pct    = total ? Math.round((done / total) * 100) : 0;
  const overdue= tasks.filter(t => !t.done && t.dueDate && new Date(t.dueDate) < new Date()).length;

  // Filter + search
  const shown = tasks.filter(t => {
    if (filter === "active" && t.done)   return false;
    if (filter === "done"   && !t.done)  return false;
    if (filterCat !== "All" && t.category !== filterCat) return false;
    if (filterPri !== "All" && t.priority !== filterPri) return false;
    if (search && !t.text.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  // Group by priority for "all" view
  const highTasks = shown.filter(t => t.priority === "high" && !t.done);
  const midTasks  = shown.filter(t => t.priority === "mid"  && !t.done);
  const lowTasks  = shown.filter(t => t.priority === "low"  && !t.done);
  const doneTasks = shown.filter(t => t.done);

  const cats = ["All", ...new Set(tasks.map(t => t.category).filter(Boolean))];

  return (
    <div className="tp-root">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,500;1,400&family=DM+Sans:wght@300;400;500&display=swap');

        .tp-root{padding:36px 40px 80px;max-width:900px;font-family:'DM Sans',sans-serif;animation:tpIn .5s ease both}
        @keyframes tpIn{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:translateY(0)}}
        @keyframes spin{to{transform:rotate(360deg)}}
        .t-spin{display:inline-block;animation:spin .7s linear infinite;line-height:0}

        /* ── TOP ── */
        .tp-top{display:flex;align-items:flex-end;justify-content:space-between;margin-bottom:28px;flex-wrap:wrap;gap:14px}
        .tp-h1{font-family:'Playfair Display',serif;font-size:clamp(1.8rem,3.5vw,2.4rem);font-weight:400;color:#edecea;line-height:1.1}
        .tp-h1 em{font-style:italic;color:#c9b99a}
        .tp-sub{font-size:.8rem;color:rgba(237,236,234,.35);margin-top:4px}
        .tp-add-btn{display:flex;align-items:center;gap:8px;padding:11px 22px;border-radius:10px;background:#c9b99a;color:#0c0c0e;border:none;cursor:pointer;font-family:'DM Sans',sans-serif;font-size:.88rem;font-weight:500;transition:all .2s;white-space:nowrap}
        .tp-add-btn:hover{background:#d9c9aa;transform:translateY(-1px)}

        /* ── STATS ── */
        .tp-stats{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin-bottom:24px}
        .ts{background:#16161a;border:1px solid rgba(255,255,255,.07);border-radius:12px;padding:16px 18px}
        .ts-l{font-size:.65rem;letter-spacing:.1em;text-transform:uppercase;color:rgba(237,236,234,.28);margin-bottom:8px}
        .ts-v{font-family:'Playfair Display',serif;font-size:2rem;color:#edecea;line-height:1}
        .ts-s{font-size:.7rem;color:rgba(237,236,234,.28);margin-top:4px}
        .ts-bar{height:3px;background:rgba(255,255,255,.07);border-radius:2px;margin-top:10px;overflow:hidden}
        .ts-bar-f{height:100%;border-radius:2px;background:#c9b99a;transition:width .8s ease}

        /* ── SEARCH + FILTERS ── */
        .tp-search-row{display:flex;gap:10px;margin-bottom:14px;flex-wrap:wrap;align-items:center}
        .tp-search{flex:1;min-width:180px;padding:9px 14px;border-radius:9px;background:#16161a;border:1px solid rgba(255,255,255,.09);color:#edecea;font-family:'DM Sans',sans-serif;font-size:.85rem;outline:none;transition:border-color .2s}
        .tp-search:focus{border-color:rgba(201,185,154,.4)}
        .tp-search::placeholder{color:rgba(237,236,234,.2)}
        .tp-sel{padding:8px 12px;border-radius:8px;background:#16161a;border:1px solid rgba(255,255,255,.09);color:rgba(237,236,234,.55);font-family:'DM Sans',sans-serif;font-size:.78rem;outline:none;cursor:pointer}

        .tp-tabs{display:flex;gap:4px;margin-bottom:20px}
        .tp-tab{padding:7px 16px;border-radius:8px;border:1px solid rgba(255,255,255,.08);background:transparent;color:rgba(237,236,234,.38);font-size:.78rem;cursor:pointer;font-family:'DM Sans',sans-serif;transition:all .2s}
        .tp-tab.on{background:rgba(201,185,154,.12);border-color:rgba(201,185,154,.28);color:#c9b99a;font-weight:500}

        /* ── GROUP HEADER ── */
        .tp-grp-head{display:flex;align-items:center;gap:10px;margin-bottom:8px;margin-top:20px}
        .tp-grp-head:first-child{margin-top:0}
        .tp-grp-label{font-size:.68rem;letter-spacing:.12em;text-transform:uppercase;color:rgba(237,236,234,.3)}
        .tp-grp-line{flex:1;height:1px;background:rgba(255,255,255,.06)}
        .tp-grp-count{font-size:.65rem;color:rgba(237,236,234,.22);background:rgba(255,255,255,.05);padding:2px 8px;border-radius:10px}

        /* ── TASK ITEM ── */
        .ti{display:flex;align-items:center;gap:12px;padding:12px 14px;background:#16161a;border:1px solid;border-radius:11px;transition:all .25s;position:relative;overflow:hidden}
        .ti:hover{background:#1a1a1f}
        .ti.done{opacity:.55}
        .ti.deleting{opacity:.3;transform:scale(.97)}
        .ti-bar{position:absolute;left:0;top:0;bottom:0;width:3px;transition:background .3s}
        .ti-check{width:22px;height:22px;border-radius:6px;border:1.5px solid;background:transparent;flex-shrink:0;cursor:pointer;display:flex;align-items:center;justify-content:center;transition:all .2s;margin-left:6px}
        .ti-check:disabled{cursor:wait}
        .ti-body{flex:1;min-width:0}
        .ti-text{font-size:.88rem;color:#edecea;margin-bottom:5px;line-height:1.4}
        .ti-text.done{text-decoration:line-through;color:rgba(237,236,234,.3)}
        .ti-meta{display:flex;gap:6px;flex-wrap:wrap;align-items:center}
        .ti-badge{display:inline-flex;align-items:center;gap:4px;font-size:.65rem;padding:2px 8px;border-radius:20px;border:1px solid;letter-spacing:.03em}
        .ti-acts{display:flex;gap:3px;opacity:0;transition:opacity .15s;flex-shrink:0}
        .ti:hover .ti-acts{opacity:1}

        /* ── ICON BTN ── */
        .t-ib{background:none;border:none;cursor:pointer;color:rgba(237,236,234,.28);padding:5px;line-height:0;border-radius:6px;transition:all .15s}
        .t-ib:hover{color:rgba(237,236,234,.8);background:rgba(255,255,255,.07)}
        .t-ib.danger:hover{color:#f87171;background:rgba(248,113,113,.1)}
        .t-ib:disabled{cursor:wait;opacity:.5}

        /* ── EMPTY + ERROR ── */
        .tp-empty{text-align:center;padding:60px 20px;color:rgba(237,236,234,.25)}
        .tp-empty-ico{font-size:2.8rem;margin-bottom:12px;opacity:.3}
        .tp-empty-txt{font-size:.9rem}
        .tp-error{background:rgba(248,113,113,.08);border:1px solid rgba(248,113,113,.2);border-radius:10px;padding:12px 16px;font-size:.82rem;color:#fca5a5;margin-bottom:16px;display:flex;align-items:center;justify-content:space-between}

        /* ── LOADING ── */
        .tp-loading{display:flex;align-items:center;justify-content:center;padding:60px;color:rgba(237,236,234,.25);gap:10px;font-size:.85rem}

        /* ── MODAL ── */
        .tm-bg{position:fixed;inset:0;background:rgba(0,0,0,.75);backdrop-filter:blur(8px);z-index:500;display:flex;align-items:center;justify-content:center;padding:20px;animation:tpIn .2s ease}
        .tm-box{background:#16161a;border:1px solid rgba(255,255,255,.1);border-radius:16px;padding:26px;width:100%;max-width:440px}
        .tm-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:20px}
        .tm-title{font-family:'Playfair Display',serif;font-size:1.2rem;color:#edecea}
        .t-label{display:block;font-size:.68rem;letter-spacing:.1em;text-transform:uppercase;color:rgba(237,236,234,.35);margin-bottom:7px;margin-top:14px}
        .tm-textarea{width:100%;padding:10px 14px;border-radius:9px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.1);color:#edecea;font-family:'DM Sans',sans-serif;font-size:.9rem;outline:none;resize:none;transition:border-color .2s;line-height:1.6}
        .tm-textarea:focus{border-color:rgba(201,185,154,.4)}
        .tm-textarea::placeholder{color:rgba(237,236,234,.18)}
        .tm-chips{display:flex;gap:6px}
        .tm-chip{padding:5px 12px;border-radius:20px;border:1px solid rgba(255,255,255,.1);background:transparent;color:rgba(237,236,234,.4);font-size:.75rem;cursor:pointer;font-family:'DM Sans',sans-serif;transition:all .2s}
        .tm-chip.on{font-weight:500}
        .tm-select,.tm-inp{width:100%;padding:9px 12px;border-radius:8px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.1);color:#edecea;font-family:'DM Sans',sans-serif;font-size:.85rem;outline:none;transition:border-color .2s}
        .tm-select:focus,.tm-inp:focus{border-color:rgba(201,185,154,.4)}
        .tm-footer{display:flex;gap:10px;margin-top:22px}
        .tm-cancel{flex:1;padding:10px;border-radius:9px;border:1px solid rgba(255,255,255,.1);background:transparent;color:rgba(237,236,234,.45);font-family:'DM Sans',sans-serif;font-size:.85rem;cursor:pointer;transition:all .2s}
        .tm-cancel:hover{background:rgba(255,255,255,.05);color:#edecea}
        .tm-save{flex:2;padding:10px;border-radius:9px;border:none;background:#c9b99a;color:#0c0c0e;font-family:'DM Sans',sans-serif;font-size:.88rem;font-weight:500;cursor:pointer;transition:all .2s;display:flex;align-items:center;justify-content:center;gap:7px}
        .tm-save:hover:not(:disabled){background:#d9c9aa;transform:translateY(-1px)}
        .tm-save:disabled{opacity:.5;cursor:not-allowed}

        /* ── RESPONSIVE ── */
        @media(max-width:860px){
          .tp-root{padding:24px 20px 60px}
          .tp-stats{grid-template-columns:repeat(2,1fr)}
        }
      `}</style>

      {/* TOP */}
      <div className="tp-top">
        <div>
          <h1 className="tp-h1">My <em>Tasks</em></h1>
          <p className="tp-sub">{active} active · {done} done · {total} total</p>
        </div>
        <button className="tp-add-btn" onClick={() => setShowAdd(true)}>
          {Ico.plus} Add task
        </button>
      </div>

      {/* ERROR */}
      {error && (
        <div className="tp-error">
          <span>⚠ {error}</span>
          <button className="t-ib" onClick={() => setError("")}>{Ico.close}</button>
        </div>
      )}

      {/* STATS */}
      <div className="tp-stats">
        <div className="ts">
          <div className="ts-l">Completed</div>
          <div className="ts-v" style={{ color: pct===100?"#86efac":"#edecea" }}>
            {done}<span style={{fontSize:"1rem",color:"rgba(237,236,234,.3)"}}>/{total}</span>
          </div>
          <div className="ts-bar"><div className="ts-bar-f" style={{ width:`${pct}%` }}/></div>
        </div>
        <div className="ts">
          <div className="ts-l">High priority</div>
          <div className="ts-v" style={{ color:"#f87171" }}>
            {tasks.filter(t=>t.priority==="high"&&!t.done).length}
          </div>
          <div className="ts-s">pending</div>
        </div>
        <div className="ts">
          <div className="ts-l">Overdue</div>
          <div className="ts-v" style={{ color: overdue>0?"#f87171":"rgba(237,236,234,.3)" }}>
            {overdue}
          </div>
          <div className="ts-s">{overdue>0?"need attention":"all on time ✓"}</div>
        </div>
        <div className="ts">
          <div className="ts-l">Today added</div>
          <div className="ts-v">
            {tasks.filter(t => new Date(t.createdAt).toDateString() === new Date().toDateString()).length}
          </div>
          <div className="ts-s">new tasks</div>
        </div>
      </div>

      {/* SEARCH + FILTERS */}
      <div className="tp-search-row">
        <input className="tp-search" placeholder="Search tasks..."
          value={search} onChange={e=>setSearch(e.target.value)}/>
        <select className="tp-sel" value={filterCat} onChange={e=>setFilterCat(e.target.value)}>
          {cats.map(c=><option key={c}>{c}</option>)}
        </select>
        <select className="tp-sel" value={filterPri} onChange={e=>setFilterPri(e.target.value)}>
          <option>All</option>
          {PRIORITIES.map(p=><option key={p}>{p}</option>)}
        </select>
      </div>

      <div className="tp-tabs">
        {["all","active","done"].map(f=>(
          <button key={f} className={`tp-tab${filter===f?" on":""}`}
            onClick={()=>setFilter(f)}>
            {f==="all"?"All tasks":f==="active"?"Active":"Completed"}
            <span style={{marginLeft:5,fontSize:".7rem",opacity:.6}}>
              {f==="all"?total:f==="active"?active:done}
            </span>
          </button>
        ))}
      </div>

      {/* TASK LIST */}
      {loading ? (
        <div className="tp-loading">
          <span className="t-spin">{Ico.spin}</span>
          Loading tasks...
        </div>
      ) : shown.length === 0 ? (
        <div className="tp-empty">
          <div className="tp-empty-ico">◈</div>
          <div className="tp-empty-txt">
            {filter==="done" ? "No completed tasks yet" : "No tasks — add one!"}
          </div>
        </div>
      ) : (
        <div>
          {/* High priority group */}
          {filter!=="done" && highTasks.length>0 && (
            <>
              <div className="tp-grp-head">
                <span className="tp-grp-label" style={{color:"#f87171"}}>🔴 High</span>
                <div className="tp-grp-line"/>
                <span className="tp-grp-count">{highTasks.length}</span>
              </div>
              {highTasks.map(t=><TaskItem key={t._id} task={t} onToggle={handleToggle} onEdit={setEditTask} onDelete={handleDelete}/>)}
            </>
          )}

          {/* Mid priority group */}
          {filter!=="done" && midTasks.length>0 && (
            <>
              <div className="tp-grp-head">
                <span className="tp-grp-label" style={{color:"#fbbf24"}}>🟡 Medium</span>
                <div className="tp-grp-line"/>
                <span className="tp-grp-count">{midTasks.length}</span>
              </div>
              {midTasks.map(t=><TaskItem key={t._id} task={t} onToggle={handleToggle} onEdit={setEditTask} onDelete={handleDelete}/>)}
            </>
          )}

          {/* Low priority group */}
          {filter!=="done" && lowTasks.length>0 && (
            <>
              <div className="tp-grp-head">
                <span className="tp-grp-label" style={{color:"#a8c5b5"}}>🟢 Low</span>
                <div className="tp-grp-line"/>
                <span className="tp-grp-count">{lowTasks.length}</span>
              </div>
              {lowTasks.map(t=><TaskItem key={t._id} task={t} onToggle={handleToggle} onEdit={setEditTask} onDelete={handleDelete}/>)}
            </>
          )}

          {/* Completed */}
          {doneTasks.length>0 && (
            <>
              <div className="tp-grp-head">
                <span className="tp-grp-label">✓ Completed</span>
                <div className="tp-grp-line"/>
                <span className="tp-grp-count">{doneTasks.length}</span>
              </div>
              {doneTasks.map(t=><TaskItem key={t._id} task={t} onToggle={handleToggle} onEdit={setEditTask} onDelete={handleDelete}/>)}
            </>
          )}

          {/* "all" view mein sirf done tasks */}
          {filter==="done" && doneTasks.map(t=>(
            <TaskItem key={t._id} task={t} onToggle={handleToggle} onEdit={setEditTask} onDelete={handleDelete}/>
          ))}
        </div>
      )}

      {/* MODALS */}
      {showAdd  && <AddModal  onSave={handleAdd}  onClose={()=>setShowAdd(false)}/>}
      {editTask && <EditModal task={editTask} onSave={handleEdit} onClose={()=>setEditTask(null)}/>}
    </div>
  );
}