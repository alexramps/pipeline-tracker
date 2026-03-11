import { useState, useEffect, useRef } from "react";

const STAGES = ["New Lead","Contacted","Meeting Scheduled","Proposal Sent","Negotiating","Closed Won","Closed Lost"];
const STAGE_COLORS = {"New Lead":"#2563eb","Contacted":"#7c3aed","Meeting Scheduled":"#059669","Proposal Sent":"#d97706","Negotiating":"#ea580c","Closed Won":"#16a34a","Closed Lost":"#dc2626"};
const STAGE_BG = {"New Lead":"#dbeafe","Contacted":"#ede9fe","Meeting Scheduled":"#d1fae5","Proposal Sent":"#fef3c7","Negotiating":"#ffedd5","Closed Won":"#dcfce7","Closed Lost":"#fee2e2"};

const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2);
const todayStr = () => new Date().toISOString().slice(0,10);
const fmtDate = d => new Date(d+"T00:00:00").toLocaleDateString("en-US",{weekday:"long",month:"long",day:"numeric",year:"numeric"});
const dateClass = d => { if(!d) return {}; const diff=(new Date(d)-new Date())/864e5; if(diff<0) return {color:"#dc2626",fontWeight:600}; if(diff<=3) return {color:"#d97706"}; return {}; };

const css = {
  bg:"#f0f4f8",
  surface:"#ffffff",
  surface2:"#e8f0f7",
  surface3:"#f7f0f0",
  border:"#c9d8e8",
  borderRed:"#f5c6c6",
  text:"#1a2332",
  muted:"#6b82a0",
  accent:"#2563eb",      // primary blue
  accentLight:"#dbeafe",
  red:"#dc2626",
  redLight:"#fee2e2",
  redMid:"#f87171",
  green:"#16a34a",
  yellow:"#d97706",
  orange:"#ea580c",
  purple:"#7c3aed",
};

const s = {
  page: { background:css.bg, color:css.text, minHeight:"100vh", fontFamily:"'Segoe UI',sans-serif" },
  header: { display:"flex", alignItems:"center", gap:"1.5rem", padding:"1rem 1.5rem", borderBottom:`2px solid ${css.borderRed}`, background:css.surface, flexWrap:"wrap", boxShadow:"0 2px 8px rgba(220,38,38,.07)" },
  nav: { display:"flex", gap:".3rem", marginLeft:"auto", flexWrap:"wrap" },
  navBtn: (active) => ({
    background: active ? css.accentLight : "none",
    border: active ? `1px solid ${css.accent}` : "1px solid transparent",
    color: active ? css.accent : css.muted,
    padding:".45rem .9rem", borderRadius:"6px", cursor:"pointer", fontSize:".85rem", fontWeight: active ? 600 : 400
  }),
  main: { padding:"1.5rem" },
  btn: (variant="primary") => ({
    padding:".5rem 1rem", borderRadius:"7px", cursor:"pointer", fontSize:".85rem", fontWeight:600,
    border: variant==="ghost" ? `1px solid ${css.border}` : "none",
    background: variant==="primary" ? css.accent : variant==="success" ? "#16a34a" : variant==="danger" ? css.red : variant==="red" ? css.redLight : "#f0f4f8",
    color: variant==="ghost" ? css.muted : variant==="red" ? css.red : "#fff",
  }),
  btnSm: { padding:".3rem .7rem", fontSize:".78rem" },
  input: { width:"100%", background:"#fff", border:`1px solid ${css.border}`, borderRadius:"6px", color:css.text, padding:".5rem .7rem", fontSize:".85rem", outline:"none" },
  label: { display:"block", fontSize:".78rem", color:css.muted, marginBottom:".35rem", fontWeight:500 },
  formGroup: { marginBottom:".9rem" },
  formRow: { display:"grid", gridTemplateColumns:"1fr 1fr", gap:".7rem" },
  overlay: { position:"fixed", inset:0, background:"rgba(30,50,80,.35)", zIndex:100, display:"flex", alignItems:"center", justifyContent:"center" },
  modal: { background:css.surface, border:`1px solid ${css.border}`, borderRadius:"14px", padding:"1.5rem", width:"440px", maxWidth:"95vw", boxShadow:"0 8px 32px rgba(37,99,235,.10)" },
  badge: (stage) => ({ display:"inline-block", padding:".2rem .65rem", borderRadius:"20px", fontSize:".72rem", fontWeight:700, background:STAGE_BG[stage]||css.surface2, color:STAGE_COLORS[stage]||css.text }),
  table: { width:"100%", borderCollapse:"collapse", fontSize:".85rem" },
  th: { background:css.surface2, padding:".65rem .9rem", textAlign:"left", color:css.muted, fontWeight:700, fontSize:".75rem", textTransform:"uppercase", letterSpacing:".5px", borderBottom:`2px solid ${css.border}`, cursor:"pointer" },
  td: { padding:".65rem .9rem", verticalAlign:"middle", borderBottom:`1px solid ${css.border}` },
  toolbar: { display:"flex", gap:".7rem", alignItems:"center", marginBottom:"1rem", flexWrap:"wrap" },
  search: { background:"#fff", border:`1px solid ${css.border}`, borderRadius:"7px", color:css.text, padding:".45rem .8rem", fontSize:".85rem", width:"220px" },
  select: { background:"#fff", border:`1px solid ${css.border}`, borderRadius:"7px", color:css.text, padding:".45rem .7rem", fontSize:".85rem" },
  subNav: { display:"flex", gap:".3rem", marginBottom:"1.4rem", borderBottom:`1px solid ${css.border}`, paddingBottom:".7rem" },
  subBtn: (active) => ({ background: active ? css.accentLight:"none", border: active?`1px solid ${css.accent}`:"1px solid transparent", color: active?css.accent:css.muted, padding:".4rem .85rem", borderRadius:"6px", cursor:"pointer", fontSize:".83rem", fontWeight: active?600:400 }),
  kol: { background:css.surface, border:`1px solid ${css.border}`, borderRadius:"10px", minWidth:"210px", width:"210px", flexShrink:0, boxShadow:"0 1px 4px rgba(37,99,235,.06)" },
  kolHeader: { padding:".7rem .9rem", fontSize:".78rem", fontWeight:700, borderBottom:`1px solid ${css.border}`, display:"flex", justifyContent:"space-between", alignItems:"center", background:css.surface2 },
  kolCount: { background:"#fff", color:css.muted, borderRadius:"20px", padding:".1rem .5rem", fontSize:".72rem", border:`1px solid ${css.border}` },
  kcard: { background:"#fff", border:`1px solid ${css.border}`, borderRadius:"8px", padding:".65rem .8rem", cursor:"pointer", marginBottom:".5rem", boxShadow:"0 1px 3px rgba(37,99,235,.05)" },
  oppLink: { fontSize:".75rem", color:css.accent, textDecoration:"none", padding:".15rem .45rem", border:`1px solid ${css.border}`, borderRadius:"4px", background:css.accentLight, fontWeight:600 },
  card: { background:css.surface, border:`1px solid ${css.border}`, borderRadius:"10px", padding:"1.2rem", boxShadow:"0 1px 4px rgba(37,99,235,.06)" },
};

function Modal({ open, onClose, children, width=440 }) {
  if(!open) return null;
  return <div style={s.overlay} onClick={e=>e.target===e.currentTarget&&onClose()}>
    <div style={{...s.modal,width}}>{children}</div>
  </div>;
}

function Field({ label, children }) {
  return <div style={s.formGroup}><label style={s.label}>{label}</label>{children}</div>;
}

function ProspectForm({ initial, onSave, onClose }) {
  const blank = { name:"", company:"", email:"", phone:"", stage:"New Lead", method:"Email", last:"", next:"", note:"" };
  const [f, setF] = useState(initial || blank);
  const set = k => e => setF(p=>({...p,[k]:e.target.value}));
  const submit = () => { if(!f.name.trim()||!f.company.trim()){alert("Name and Company required");return} onSave(f); };
  return <>
    <h2 style={{fontSize:"1rem",marginBottom:"1rem",color:css.text,fontWeight:700}}>{initial?"Edit Prospect":"Add Prospect"}</h2>
    <div style={s.formRow}>
      <Field label="Name *"><input style={s.input} value={f.name} onChange={set("name")} placeholder="Jane Smith"/></Field>
      <Field label="Company *"><input style={s.input} value={f.company} onChange={set("company")} placeholder="Acme Corp"/></Field>
    </div>
    <div style={s.formRow}>
      <Field label="Email"><input style={s.input} type="email" value={f.email} onChange={set("email")}/></Field>
      <Field label="Phone"><input style={s.input} value={f.phone} onChange={set("phone")}/></Field>
    </div>
    <div style={s.formRow}>
      <Field label="Stage"><select style={s.input} value={f.stage} onChange={set("stage")}>{STAGES.map(x=><option key={x}>{x}</option>)}</select></Field>
      <Field label="Contact Method"><select style={s.input} value={f.method} onChange={set("method")}><option>Email</option><option>Phone</option></select></Field>
    </div>
    <div style={s.formRow}>
      <Field label="Last Contact"><input style={s.input} type="date" value={f.last} onChange={set("last")}/></Field>
      <Field label="Next Follow-up"><input style={s.input} type="date" value={f.next} onChange={set("next")}/></Field>
    </div>
    <Field label="Notes"><textarea style={{...s.input,height:"70px",resize:"vertical"}} value={f.note} onChange={set("note")}/></Field>
    <div style={{display:"flex",justifyContent:"flex-end",gap:".6rem",marginTop:"1rem"}}>
      <button style={s.btn("ghost")} onClick={onClose}>Cancel</button>
      <button style={s.btn("primary")} onClick={submit}>Save</button>
    </div>
  </>;
}

function NotesModal({ pro, onClose, onAdd }) {
  const [txt, setTxt] = useState("");
  if(!pro) return null;
  return <Modal open onClose={onClose}>
    <h2 style={{fontSize:"1rem",marginBottom:"1rem",fontWeight:700}}>{pro.name} — Notes</h2>
    <div style={{maxHeight:"150px",overflowY:"auto",display:"flex",flexDirection:"column",gap:".4rem",marginBottom:".7rem"}}>
      {pro.notes.length ? pro.notes.map((n,i)=><div key={i} style={{background:css.surface2,borderRadius:"6px",padding:".5rem .7rem",fontSize:".8rem"}}>
        <div style={{fontSize:".7rem",color:css.muted,marginBottom:".2rem"}}>{n.date}</div>{n.text}
      </div>) : <div style={{color:css.muted,fontSize:".8rem"}}>No notes yet.</div>}
    </div>
    <Field label="Add Note"><textarea style={{...s.input,height:"70px",resize:"vertical"}} value={txt} onChange={e=>setTxt(e.target.value)}/></Field>
    <div style={{display:"flex",justifyContent:"flex-end",gap:".6rem",marginTop:"1rem"}}>
      <button style={s.btn("ghost")} onClick={onClose}>Close</button>
      <button style={s.btn("primary")} onClick={()=>{if(txt.trim()){onAdd(txt);setTxt("")}}}>Add Note</button>
    </div>
  </Modal>;
}

function AdvanceModal({ pro, onClose, onConfirm }) {
  const curIdx = STAGES.indexOf(pro?.stage);
  const [sel, setSel] = useState(STAGES[curIdx+1]||null);
  useEffect(()=>setSel(STAGES[STAGES.indexOf(pro?.stage)+1]||null),[pro]);
  if(!pro) return null;
  const avail = STAGES.filter((_,i)=>i!==curIdx);
  return <Modal open onClose={onClose} width={460}>
    <h2 style={{fontSize:"1rem",marginBottom:".3rem",fontWeight:700}}>Nice work! Advance {pro.name}?</h2>
    <p style={{fontSize:".82rem",color:css.muted,marginBottom:".8rem"}}>Current stage: <strong>{pro.stage}</strong>. Choose the next stage.</p>
    <div style={{display:"flex",flexDirection:"column",gap:".5rem",margin:".8rem 0"}}>
      {avail.map(st=>{
        const isNext=STAGES.indexOf(st)===curIdx+1, active=sel===st;
        return <div key={st} onClick={()=>setSel(st)} style={{display:"flex",alignItems:"center",gap:".8rem",padding:".65rem .9rem",borderRadius:"8px",border:`2px solid ${active?css.accent:css.border}`,background:active?css.accentLight:"#fff",cursor:"pointer",fontSize:".85rem"}}>
          <div style={{width:10,height:10,borderRadius:"50%",background:STAGE_COLORS[st],flexShrink:0}}/>
          <span style={{fontWeight:active?600:400}}>{st}</span>
          {isNext&&<span style={{fontSize:".7rem",color:css.accent,marginLeft:"auto",fontWeight:600}}>← Suggested</span>}
        </div>;
      })}
    </div>
    <div style={{display:"flex",justifyContent:"flex-end",gap:".6rem",marginTop:"1rem"}}>
      <button style={s.btn("ghost")} onClick={onClose}>Cancel</button>
      <button style={s.btn("success")} onClick={()=>sel&&onConfirm(sel)}>Confirm & Advance</button>
    </div>
  </Modal>;
}

// ── LIST TAB ──
function ListTab({ pros, onEdit, onDelete, onNotes }) {
  const [q, setQ] = useState(""), [sf, setSf] = useState(""), [mf, setMf] = useState("");
  const data = pros.filter(p=>(!sf||p.stage===sf)&&(!mf||p.method===mf)&&(!q||(p.name+p.company).toLowerCase().includes(q.toLowerCase())));
  return <>
    <div style={s.toolbar}>
      <button style={s.btn()} onClick={()=>onEdit(null)}>+ Add Prospect</button>
      <input style={s.search} placeholder="Search…" value={q} onChange={e=>setQ(e.target.value)}/>
      <select style={s.select} value={sf} onChange={e=>setSf(e.target.value)}>
        <option value="">All Stages</option>{STAGES.map(x=><option key={x}>{x}</option>)}
      </select>
      <select style={s.select} value={mf} onChange={e=>setMf(e.target.value)}>
        <option value="">All Methods</option><option>Email</option><option>Phone</option>
      </select>
    </div>
    {data.length===0
      ? <div style={{textAlign:"center",color:css.muted,padding:"3rem",fontSize:".9rem"}}>No prospects yet — add your first one!</div>
      : <div style={{background:css.surface,borderRadius:"10px",border:`1px solid ${css.border}`,overflow:"hidden",boxShadow:"0 1px 4px rgba(37,99,235,.06)"}}>
        <table style={s.table}>
          <thead><tr>{["Name","Company","Stage","Method","Last Contact","Next Follow-up","Actions"].map(h=><th key={h} style={s.th}>{h}</th>)}</tr></thead>
          <tbody>{data.map((p,i)=><tr key={p.id} style={{background:i%2===0?"#fff":css.bg}}>
            <td style={s.td}><strong>{p.name}</strong></td>
            <td style={s.td}>{p.company}</td>
            <td style={s.td}><span style={s.badge(p.stage)}>{p.stage}</span></td>
            <td style={s.td}>{p.method}</td>
            <td style={s.td}>{p.last||"—"}</td>
            <td style={{...s.td,...dateClass(p.next)}}>{p.next||"—"}</td>
            <td style={s.td}><div style={{display:"flex",gap:".4rem"}}>
              <button style={{...s.btn("ghost"),...s.btnSm}} onClick={()=>onEdit(p)}>✏️</button>
              <button style={{...s.btn("ghost"),...s.btnSm}} onClick={()=>onNotes(p)}>📝 {p.notes.length}</button>
              <button style={{...s.btn("ghost"),...s.btnSm}} onClick={()=>onDelete(p.id)}>🗑</button>
            </div></td>
          </tr>)}</tbody>
        </table>
      </div>}
  </>;
}

// ── KANBAN TAB ──
function KanbanTab({ pros, onEdit }) {
  return <div style={{display:"flex",gap:"1rem",overflowX:"auto",paddingBottom:"1rem",alignItems:"flex-start"}}>
    {STAGES.map(st=>{
      const cards=pros.filter(p=>p.stage===st);
      return <div key={st} style={s.kol}>
        <div style={{...s.kolHeader,color:STAGE_COLORS[st]}}>{st}<span style={s.kolCount}>{cards.length}</span></div>
        <div style={{padding:".6rem",minHeight:"80px"}}>
          {cards.length ? cards.map(p=><div key={p.id} style={s.kcard} onClick={()=>onEdit(p)}>
            <div style={{fontSize:".82rem",fontWeight:600,color:css.text}}>{p.name}</div>
            <div style={{fontSize:".75rem",color:css.muted}}>{p.company}</div>
            {p.next&&<div style={{fontSize:".72rem",marginTop:".4rem",...dateClass(p.next)}}>📅 {p.next}</div>}
          </div>) : <div style={{color:css.muted,fontSize:".75rem",padding:".3rem"}}>Empty</div>}
        </div>
      </div>;
    })}
  </div>;
}

// ── CALENDAR TAB ──
function CalendarTab({ pros, onEdit }) {
  const now = new Date();
  const [yr, setYr] = useState(now.getFullYear()), [mo, setMo] = useState(now.getMonth());
  const months=["January","February","March","April","May","June","July","August","September","October","November","December"];
  const days=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
  const cm = d => { let nm=mo+d,ny=yr; if(nm>11){nm=0;ny++}if(nm<0){nm=11;ny--} setMo(nm);setYr(ny); };
  const first=new Date(yr,mo,1).getDay(), total=new Date(yr,mo+1,0).getDate(), prevTotal=new Date(yr,mo,0).getDate();
  const ts=todayStr(); let cells=[];
  for(let i=first-1;i>=0;i--)cells.push({day:prevTotal-i,cur:false});
  for(let i=1;i<=total;i++)cells.push({day:i,cur:true});
  while(cells.length%7!==0)cells.push({day:cells.length-total-first+1,cur:false});
  return <>
    <div style={{display:"flex",alignItems:"center",gap:"1rem",marginBottom:"1rem"}}>
      <button style={{background:"#fff",border:`1px solid ${css.border}`,color:css.text,borderRadius:"6px",padding:".3rem .7rem",cursor:"pointer",fontSize:"1rem"}} onClick={()=>cm(-1)}>‹</button>
      <div style={{fontSize:"1rem",fontWeight:700,minWidth:140,textAlign:"center",color:css.text}}>{months[mo]} {yr}</div>
      <button style={{background:"#fff",border:`1px solid ${css.border}`,color:css.text,borderRadius:"6px",padding:".3rem .7rem",cursor:"pointer",fontSize:"1rem"}} onClick={()=>cm(1)}>›</button>
    </div>
    <div style={{display:"grid",gridTemplateColumns:"repeat(7,1fr)",gap:"4px"}}>
      {days.map(d=><div key={d} style={{textAlign:"center",fontSize:".72rem",color:css.muted,fontWeight:700,padding:".3rem 0"}}>{d}</div>)}
      {cells.map((c,i)=>{
        const dStr=c.cur?`${yr}-${String(mo+1).padStart(2,"0")}-${String(c.day).padStart(2,"0")}`:"";
        const evts=c.cur?pros.filter(p=>p.next===dStr):[];
        const isToday=dStr===ts;
        return <div key={i} style={{background:isToday?css.accentLight:"#fff",border:`1px solid ${isToday?css.accent:css.border}`,borderRadius:"7px",minHeight:"80px",padding:".4rem",opacity:c.cur?1:.4}}>
          <div style={{fontWeight:700,marginBottom:".3rem",fontSize:".8rem",color:isToday?css.accent:css.text}}>{c.day}</div>
          {evts.map(p=><div key={p.id} onClick={()=>onEdit(p)} style={{background:css.accent,color:"#fff",borderRadius:"4px",padding:".15rem .4rem",marginBottom:".2rem",fontSize:".7rem",whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis",cursor:"pointer"}}>{p.name}</div>)}
        </div>;
      })}
    </div>
  </>;
}

// ── TO DO TAB ──
function TodoTab({ pros, onToggle, onEdit }) {
  const [picked, setPicked] = useState("");
  const date=picked||todayStr(), isToday=date===todayStr();
  const items=pros.filter(p=>p.next===date&&p.stage!=="Closed Won"&&p.stage!=="Closed Lost");
  const done=items.filter(p=>(p.doneOnDates||[]).includes(date));
  const pending=items.filter(p=>!(p.doneOnDates||[]).includes(date));
  return <>
    <div style={{display:"flex",alignItems:"center",gap:"1rem",marginBottom:"1.2rem",flexWrap:"wrap"}}>
      <div>
        <span style={{fontSize:"1rem",fontWeight:700,color:css.text}}>{isToday?"Today's Follow-ups":fmtDate(date)}</span>
        {isToday&&<span style={{fontSize:".8rem",color:css.muted,marginLeft:".3rem"}}>— {fmtDate(todayStr())}</span>}
      </div>
      <div style={{display:"flex",alignItems:"center",gap:".5rem",marginLeft:"auto"}}>
        <label style={{fontSize:".78rem",color:css.muted}}>View a different date:</label>
        <input type="date" style={{...s.input,width:"auto"}} value={picked} onChange={e=>setPicked(e.target.value)}/>
        <button style={{...s.btn("ghost"),fontSize:".78rem",padding:".38rem .75rem"}} onClick={()=>setPicked("")}>Back to Today</button>
      </div>
    </div>
    {items.length>0&&<div style={{background:css.accentLight,border:`1px solid ${css.border}`,borderRadius:"8px",padding:".6rem 1rem",marginBottom:"1rem",fontSize:".82rem",color:css.muted,display:"flex",gap:"1.5rem"}}>
      <span>Total: <strong style={{color:css.text}}>{items.length}</strong></span>
      <span>✅ Done: <strong style={{color:css.green}}>{done.length}</strong></span>
      <span>⏳ Pending: <strong style={{color:css.yellow}}>{pending.length}</strong></span>
    </div>}
    {items.length===0
      ? <div style={{textAlign:"center",color:css.muted,padding:"3rem",fontSize:".9rem"}}>🎉 Nothing due on this date!</div>
      : [...pending,...done].map(p=>{
        const isDone=(p.doneOnDates||[]).includes(date);
        return <div key={p.id} style={{background:isDone?css.surface2:"#fff",border:`1px solid ${isDone?css.border:css.border}`,borderRadius:"10px",padding:"1rem 1.2rem",display:"flex",alignItems:"center",gap:"1rem",marginBottom:".6rem",opacity:isDone?.6:1,boxShadow:"0 1px 3px rgba(37,99,235,.06)"}}>
          <div onClick={()=>onToggle(p.id,date)} style={{width:22,height:22,borderRadius:"6px",border:`2px solid ${isDone?"#16a34a":css.border}`,background:isDone?"#16a34a":"#fff",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,fontSize:"1rem",color:"#fff"}}>{isDone?"✓":""}</div>
          <div style={{flex:1}}>
            <div style={{fontSize:".92rem",fontWeight:600,color:css.text}}>{p.name}</div>
            <div style={{fontSize:".78rem",color:css.muted}}>{p.company}</div>
            <div style={{display:"flex",gap:".7rem",marginTop:".3rem",flexWrap:"wrap"}}>
              <span style={{fontSize:".75rem",color:css.muted}}>📞 {p.method}</span>
              {p.email&&<span style={{fontSize:".75rem",color:css.muted}}>✉️ {p.email}</span>}
              {p.phone&&<span style={{fontSize:".75rem",color:css.muted}}>📱 {p.phone}</span>}
            </div>
          </div>
          <span style={s.badge(p.stage)}>{p.stage}</span>
        </div>;
      })}
  </>;
}

// ── OPPS TAB ──
function OppsTab({ opps, oppOptions, onSaveOpp, onDeleteOpp, onEditOpp, onAddOption }) {
  const [sub, setSub] = useState("enter");
  const [form, setForm] = useState({ option:oppOptions[0]||"", sf:"", retool:"" });
  const [newOpt, setNewOpt] = useState(""), [saved, setSaved] = useState(false);
  const [q, setQ] = useState(""), [of, setOf] = useState(""), [sortCol, setSortCol] = useState("date"), [sortDir, setSortDir] = useState("desc");
  const [editOpp, setEditOpp] = useState(null);

  useEffect(()=>{ if(!form.option&&oppOptions.length) setForm(f=>({...f,option:oppOptions[0]})); },[oppOptions]);

  const submitOpp = () => {
    if(!form.option) return;
    onSaveOpp({id:uid(),option:form.option,sf:form.sf,retool:form.retool,date:todayStr()});
    setForm(f=>({...f,sf:"",retool:""}));
    setSaved(true); setTimeout(()=>setSaved(false),2000);
  };
  const addOpt = () => { const v=newOpt.trim(); if(!v||oppOptions.includes(v)) return; onAddOption(v); setNewOpt(""); setForm(f=>({...f,option:v})); };
  const toggle = col => { if(sortCol===col) setSortDir(d=>d==="asc"?"desc":"asc"); else{setSortCol(col);setSortDir("asc")} };
  const arrow = col => sortCol===col?(sortDir==="asc"?"▲":"▼"):"";

  let listData=[...opps.filter(o=>(!of||o.option===of)&&(!q||(o.option+o.sf+o.retool).toLowerCase().includes(q.toLowerCase())))];
  listData.sort((a,b)=>{ const va=sortCol==="date"?a.date:a.option,vb=sortCol==="date"?b.date:b.option; return sortDir==="asc"?va.localeCompare(vb):vb.localeCompare(va); });

  return <>
    <div style={s.subNav}>
      {[["enter","➕ Enter New Opp"],["list","📋 Opps by List / Date"],["bucket","🗂 Opps by Bucket"]].map(([id,label])=>
        <button key={id} style={s.subBtn(sub===id)} onClick={()=>setSub(id)}>{label}</button>)}
    </div>

    {sub==="enter"&&<div style={{...s.card,maxWidth:"520px"}}>
      <h3 style={{fontSize:".95rem",fontWeight:700,marginBottom:"1.1rem",color:css.text}}>Enter New Opp</h3>
      <Field label="Option">
        <select style={s.input} value={form.option} onChange={e=>setForm(f=>({...f,option:e.target.value}))}>
          {oppOptions.map(o=><option key={o}>{o}</option>)}
        </select>
        <div style={{display:"flex",gap:".5rem",marginTop:".5rem"}}>
          <input style={{...s.input,width:"auto",flex:1}} placeholder="Add a new option…" value={newOpt} onChange={e=>setNewOpt(e.target.value)} onKeyDown={e=>e.key==="Enter"&&addOpt()}/>
          <button style={{...s.btn("ghost"),...s.btnSm}} onClick={addOpt}>+ Add</button>
        </div>
      </Field>
      <Field label="SF Link"><input style={s.input} type="url" placeholder="Paste Salesforce URL…" value={form.sf} onChange={e=>setForm(f=>({...f,sf:e.target.value}))}/></Field>
      <Field label="Retool Link"><input style={s.input} type="url" placeholder="Paste Retool URL…" value={form.retool} onChange={e=>setForm(f=>({...f,retool:e.target.value}))}/></Field>
      <div style={{display:"flex",gap:".7rem",marginTop:".3rem",alignItems:"center"}}>
        <button style={s.btn("primary")} onClick={submitOpp}>Save Opp</button>
        <button style={s.btn("ghost")} onClick={()=>setForm(f=>({...f,sf:"",retool:""}))}>Clear</button>
        {saved&&<span style={{fontSize:".8rem",color:css.green,fontWeight:600}}>✅ Opp saved!</span>}
      </div>
    </div>}

    {sub==="list"&&<>
      <div style={s.toolbar}>
        <input style={s.search} placeholder="Search opps…" value={q} onChange={e=>setQ(e.target.value)}/>
        <select style={s.select} value={of} onChange={e=>setOf(e.target.value)}>
          <option value="">All Options</option>{oppOptions.map(o=><option key={o}>{o}</option>)}
        </select>
      </div>
      {listData.length===0
        ? <div style={{textAlign:"center",color:css.muted,padding:"3rem",fontSize:".9rem"}}>No opps yet!</div>
        : <div style={{background:"#fff",borderRadius:"10px",border:`1px solid ${css.border}`,overflow:"hidden",boxShadow:"0 1px 4px rgba(37,99,235,.06)"}}>
          <table style={s.table}>
            <thead><tr>
              {[["option","Option"],["date","Date Added"]].map(([col,label])=><th key={col} style={s.th} onClick={()=>toggle(col)}>{label} <span style={{fontSize:".7rem"}}>{arrow(col)}</span></th>)}
              <th style={s.th}>SF Link</th><th style={s.th}>Retool Link</th><th style={s.th}>Actions</th>
            </tr></thead>
            <tbody>{listData.map((o,i)=><tr key={o.id} style={{background:i%2===0?"#fff":css.bg}}>
              <td style={s.td}><strong>{o.option}</strong></td>
              <td style={s.td}>{o.date}</td>
              <td style={s.td}>{o.sf?<a href={o.sf} target="_blank" rel="noreferrer" style={s.oppLink}>Open SF ↗</a>:"—"}</td>
              <td style={s.td}>{o.retool?<a href={o.retool} target="_blank" rel="noreferrer" style={s.oppLink}>Open Retool ↗</a>:"—"}</td>
              <td style={s.td}><div style={{display:"flex",gap:".4rem"}}>
                <button style={{...s.btn("ghost"),...s.btnSm}} onClick={()=>setEditOpp(o)}>✏️</button>
                <button style={{...s.btn("ghost"),...s.btnSm}} onClick={()=>onDeleteOpp(o.id)}>🗑</button>
              </div></td>
            </tr>)}</tbody>
          </table>
        </div>}
    </>}

    {sub==="bucket"&&<div style={{display:"flex",gap:"1rem",overflowX:"auto",paddingBottom:"1rem",alignItems:"flex-start"}}>
      {oppOptions.map(opt=>{
        const items=opps.filter(o=>o.option===opt);
        return <div key={opt} style={s.kol}>
          <div style={{...s.kolHeader,color:css.accent}}>{opt}<span style={s.kolCount}>{items.length}</span></div>
          <div style={{padding:".6rem",minHeight:"80px",display:"flex",flexDirection:"column",gap:".5rem"}}>
            {items.length ? items.map(o=><div key={o.id} style={s.kcard}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
                <span style={{fontSize:".82rem",fontWeight:600,color:css.text}}>{o.option}</span>
                <div style={{display:"flex",gap:".3rem"}}>
                  <button style={{...s.btn("ghost"),...s.btnSm}} onClick={()=>setEditOpp(o)}>✏️</button>
                  <button style={{...s.btn("ghost"),...s.btnSm}} onClick={()=>onDeleteOpp(o.id)}>🗑</button>
                </div>
              </div>
              <div style={{display:"flex",gap:".5rem",marginTop:".4rem",flexWrap:"wrap"}}>
                {o.sf&&<a href={o.sf} target="_blank" rel="noreferrer" style={s.oppLink}>SF ↗</a>}
                {o.retool&&<a href={o.retool} target="_blank" rel="noreferrer" style={s.oppLink}>Retool ↗</a>}
              </div>
              <div style={{fontSize:".72rem",color:css.muted,marginTop:".3rem"}}>Added {o.date}</div>
            </div>) : <div style={{color:css.muted,fontSize:".75rem",padding:".3rem"}}>No opps yet</div>}
          </div>
        </div>;
      })}
    </div>}

    <Modal open={!!editOpp} onClose={()=>setEditOpp(null)}>
      {editOpp&&<>
        <h2 style={{fontSize:"1rem",marginBottom:"1rem",fontWeight:700}}>Edit Opp</h2>
        <Field label="Option"><select style={s.input} value={editOpp.option} onChange={e=>setEditOpp(x=>({...x,option:e.target.value}))}>{oppOptions.map(o=><option key={o}>{o}</option>)}</select></Field>
        <Field label="SF Link"><input style={s.input} type="url" value={editOpp.sf||""} onChange={e=>setEditOpp(x=>({...x,sf:e.target.value}))}/></Field>
        <Field label="Retool Link"><input style={s.input} type="url" value={editOpp.retool||""} onChange={e=>setEditOpp(x=>({...x,retool:e.target.value}))}/></Field>
        <div style={{display:"flex",justifyContent:"flex-end",gap:".6rem",marginTop:"1rem"}}>
          <button style={s.btn("ghost")} onClick={()=>setEditOpp(null)}>Cancel</button>
          <button style={s.btn("primary")} onClick={()=>{onEditOpp(editOpp);setEditOpp(null)}}>Save</button>
        </div>
      </>}
    </Modal>
  </>;
}

// ── ANALYTICS TAB ──
function AnalyticsTab({ pros }) {
  const canvasRef = useRef(null);
  const ts=todayStr(), total=pros.length, won=pros.filter(p=>p.stage==="Closed Won").length, lost=pros.filter(p=>p.stage==="Closed Lost").length;
  const overdue=pros.filter(p=>p.next&&p.next<ts&&p.stage!=="Closed Won"&&p.stage!=="Closed Lost").length;
  const maxS=Math.max(...STAGES.map(st=>pros.filter(p=>p.stage===st).length),1);
  const em=pros.filter(p=>p.method==="Email").length, ph=pros.filter(p=>p.method==="Phone").length;
  const now2=new Date(); const week=[]; for(let i=0;i<7;i++){const d=new Date(now2);d.setDate(now2.getDate()+i);week.push(d.toISOString().slice(0,10))}
  const wPros=pros.filter(p=>p.next&&week.includes(p.next));

  useEffect(()=>{
    const canvas=canvasRef.current; if(!canvas) return;
    const ctx=canvas.getContext("2d"); ctx.clearRect(0,0,200,200);
    if(total>0){
      let start=0;
      [{val:em,col:css.accent},{val:ph,col:css.red}].forEach(sl=>{
        const ang=(sl.val/total)*2*Math.PI;
        ctx.beginPath();ctx.moveTo(100,100);ctx.arc(100,100,80,start,start+ang);ctx.closePath();
        ctx.fillStyle=sl.col;ctx.fill();start+=ang;
      });
      ctx.beginPath();ctx.arc(100,100,40,0,2*Math.PI);ctx.fillStyle="#fff";ctx.fill();
    }
  },[pros]);

  const statCards=[{label:"Total Prospects",val:total,col:css.accent},{label:"Closed Won",val:won,col:css.green},{label:"Closed Lost",val:lost,col:css.red},{label:"Overdue Follow-ups",val:overdue,col:css.yellow}];
  return <>
    <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(200px,1fr))",gap:"1rem",marginBottom:"1.5rem"}}>
      {statCards.map(c=><div key={c.label} style={{background:"#fff",border:`1px solid ${css.border}`,borderRadius:"10px",padding:"1.1rem 1.3rem",boxShadow:"0 1px 4px rgba(37,99,235,.06)"}}>
        <div style={{fontSize:".75rem",color:css.muted,marginBottom:".3rem",fontWeight:600}}>{c.label}</div>
        <div style={{fontSize:"1.8rem",fontWeight:700,color:c.col}}>{c.val}</div>
      </div>)}
    </div>
    <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"1rem"}}>
      <div style={{...s.card}}>
        <div style={{fontSize:".85rem",fontWeight:700,marginBottom:"1rem",color:css.muted}}>Prospects by Stage</div>
        {STAGES.map(st=>{const cnt=pros.filter(p=>p.stage===st).length; return <div key={st} style={{display:"flex",alignItems:"center",gap:".7rem",fontSize:".78rem",marginBottom:".6rem"}}>
          <div style={{width:110,textAlign:"right",color:css.muted,flexShrink:0,fontSize:".74rem"}}>{st}</div>
          <div style={{flex:1,background:css.surface2,borderRadius:"20px",height:"14px",overflow:"hidden"}}>
            <div style={{height:"100%",borderRadius:"20px",width:`${cnt/maxS*100}%`,background:STAGE_COLORS[st],transition:"width .5s"}}/>
          </div>
          <div style={{width:24,color:css.muted,fontSize:".75rem"}}>{cnt}</div>
        </div>;})}
      </div>
      <div style={{...s.card}}>
        <div style={{fontSize:".85rem",fontWeight:700,marginBottom:"1rem",color:css.muted}}>Contact Method Split</div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:".6rem",marginBottom:"1rem"}}>
          <div style={{display:"flex",alignItems:"center",gap:".5rem",fontSize:".8rem"}}><div style={{width:12,height:12,borderRadius:"50%",background:css.accent}}/> Email: {em}</div>
          <div style={{display:"flex",alignItems:"center",gap:".5rem",fontSize:".8rem"}}><div style={{width:12,height:12,borderRadius:"50%",background:css.red}}/> Phone: {ph}</div>
        </div>
        <canvas ref={canvasRef} width={200} height={200} style={{display:"block",margin:"0 auto"}}/>
      </div>
    </div>
    <div style={{...s.card,marginTop:"1rem"}}>
      <div style={{fontSize:".85rem",fontWeight:700,marginBottom:"1rem",color:css.muted}}>Follow-ups Due This Week</div>
      {wPros.length
        ? <table style={s.table}><tbody>{wPros.map(p=><tr key={p.id} style={{borderBottom:`1px solid ${css.border}`}}>
            <td style={s.td}>{p.name}</td><td style={s.td}>{p.company}</td>
            <td style={s.td}><span style={s.badge(p.stage)}>{p.stage}</span></td>
            <td style={s.td}>{p.next}</td><td style={s.td}>{p.method}</td>
          </tr>)}</tbody></table>
        : <div style={{color:css.muted,fontSize:".85rem"}}>No follow-ups due this week 🎉</div>}
    </div>
  </>;
}

// ── APP ROOT ──
export default function App() {
  const [tab, setTab] = useState("list");
  const [pros, setPros] = useState(()=>JSON.parse(localStorage.getItem("pros")||"[]"));
  const [opps, setOpps] = useState(()=>JSON.parse(localStorage.getItem("opps")||"[]"));
  const [oppOptions, setOppOptions] = useState(()=>JSON.parse(localStorage.getItem("oppOptions")||'["Option A","Option B"]'));
  const [editPro, setEditPro] = useState(null);
  const [notesPro, setNotesPro] = useState(null);
  const [advancePro, setAdvancePro] = useState(null);
  const [showProModal, setShowProModal] = useState(false);

  useEffect(()=>localStorage.setItem("pros",JSON.stringify(pros)),[pros]);
  useEffect(()=>localStorage.setItem("opps",JSON.stringify(opps)),[opps]);
  useEffect(()=>localStorage.setItem("oppOptions",JSON.stringify(oppOptions)),[oppOptions]);

  const openEdit = p => { setEditPro(p||false); setShowProModal(true); };
  const closePro = () => { setShowProModal(false); setEditPro(null); };
  const savePro = f => {
    if(editPro) setPros(prev=>prev.map(p=>p.id===editPro.id?{...p,...f,notes:f.note?.trim()?[...p.notes,{text:f.note,date:new Date().toLocaleDateString()}]:p.notes}:p));
    else setPros(prev=>[...prev,{id:uid(),...f,notes:f.note?.trim()?[{text:f.note,date:new Date().toLocaleDateString()}]:[],doneOnDates:[]}]);
    closePro();
  };
  const deletePro = id => { if(confirm("Delete this prospect?")) setPros(prev=>prev.filter(p=>p.id!==id)); };
  const addNote = txt => { setPros(prev=>prev.map(p=>p.id===notesPro.id?{...p,notes:[...p.notes,{text:txt,date:new Date().toLocaleDateString()}]}:p)); setNotesPro(prev=>({...prev,notes:[...prev.notes,{text:txt,date:new Date().toLocaleDateString()}]})); };
  const toggleDone = (id,date) => {
    const p=pros.find(x=>x.id===id), done=(p.doneOnDates||[]).includes(date);
    setPros(prev=>prev.map(x=>x.id===id?{...x,doneOnDates:done?x.doneOnDates.filter(d=>d!==date):[...(x.doneOnDates||[]),date]}:x));
    if(!done) setAdvancePro(pros.find(x=>x.id===id));
  };
  const confirmAdvance = stage => {
    setPros(prev=>prev.map(p=>p.id===advancePro.id?{...p,stage,last:todayStr(),notes:[...p.notes,{text:`Stage advanced from "${p.stage}" to "${stage}".`,date:new Date().toLocaleDateString()}]}:p));
    setAdvancePro(null);
  };

  const tabs=[["list","📋 List"],["kanban","🗂 Kanban"],["calendar","📅 Calendar"],["todo","✅ To Do Today"],["opps","🚨 Opps Needing Attention"],["analytics","📊 Analytics"]];

  return <div style={s.page}>
    <header style={s.header}>
      <span style={{color:css.red,fontSize:"1.5rem",fontWeight:900}}>◈</span>
      <h1 style={{fontSize:"1.2rem",fontWeight:800,color:css.text,letterSpacing:".3px"}}>Pipeline Tracker</h1>
      <nav style={s.nav}>
        {tabs.map(([id,label])=><button key={id} style={s.navBtn(tab===id)} onClick={()=>setTab(id)}>{label}</button>)}
      </nav>
    </header>
    <main style={s.main}>
      {tab==="list"&&<ListTab pros={pros} onEdit={openEdit} onDelete={deletePro} onNotes={p=>setNotesPro(p)}/>}
      {tab==="kanban"&&<KanbanTab pros={pros} onEdit={openEdit}/>}
      {tab==="calendar"&&<CalendarTab pros={pros} onEdit={openEdit}/>}
      {tab==="todo"&&<TodoTab pros={pros} onToggle={toggleDone} onEdit={openEdit}/>}
      {tab==="opps"&&<OppsTab opps={opps} oppOptions={oppOptions} onSaveOpp={o=>setOpps(prev=>[...prev,o])} onDeleteOpp={id=>{if(confirm("Delete?"))setOpps(prev=>prev.filter(o=>o.id!==id))}} onEditOpp={o=>setOpps(prev=>prev.map(x=>x.id===o.id?o:x))} onAddOption={v=>setOppOptions(prev=>[...prev,v])}/>}
      {tab==="analytics"&&<AnalyticsTab pros={pros}/>}
    </main>
    <Modal open={showProModal} onClose={closePro}><ProspectForm initial={editPro||null} onSave={savePro} onClose={closePro}/></Modal>
    <NotesModal pro={notesPro} onClose={()=>setNotesPro(null)} onAdd={addNote}/>
    <AdvanceModal pro={advancePro} onClose={()=>setAdvancePro(null)} onConfirm={confirmAdvance}/>
  </div>;
}
