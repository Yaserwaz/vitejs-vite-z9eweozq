import { useState, useEffect, useRef } from "react";

// ─── Design Tokens ────────────────────────────────────────────────────────────
const C = {
  bg:"#0B0E17", surface:"#121929", surfaceHigh:"#1A2235",
  border:"#2A3150", accent:"#4F8EF7", accentSoft:"rgba(79,142,247,0.12)",
  text:"#E8EBF4", textMuted:"#8892A8", textDim:"#3D4A62",
  green:"#26C281", yellow:"#F7B731", red:"#F76B8A", purple:"#A78BFA", teal:"#4ECDC4",
};

const PHASE_CFG = {
  submitted:    { label:"Submitted",    color:"#6C63FF", bg:"rgba(108,99,255,0.15)",  icon:"📋" },
  production:   { label:"Production",   color:"#F7B731", bg:"rgba(247,183,49,0.15)",  icon:"🏭" },
  shipping:     { label:"Shipping",     color:"#4ECDC4", bg:"rgba(78,205,196,0.15)",  icon:"🚢" },
  delivered:    { label:"Delivered",    color:"#45B7D1", bg:"rgba(69,183,209,0.15)",  icon:"📦" },
  installation: { label:"Installation", color:"#F76B8A", bg:"rgba(247,107,138,0.15)", icon:"🔧" },
  documents:    { label:"Documents",    color:"#A78BFA", bg:"rgba(167,139,250,0.15)", icon:"📄" },
  completed:    { label:"Completed",    color:"#26C281", bg:"rgba(38,194,129,0.15)",  icon:"✅" },
};
const PHASES = Object.keys(PHASE_CFG);

const REGIONS = [
  { id:"central",  label:"Central Region",  color:"#4F8EF7" },
  { id:"western",  label:"Western Region",  color:"#A78BFA" },
  { id:"eastern",  label:"Eastern Region",  color:"#F7B731" },
  { id:"southern", label:"Southern Region", color:"#26C281" },
];
const REGION_MAP = Object.fromEntries(REGIONS.map(r=>[r.id,r]));

const AM_COLORS = ["#4F8EF7","#F76B8A","#26C281","#F7B731","#A78BFA","#4ECDC4","#F7936B","#B8F76B"];

// ─── Seed Data ────────────────────────────────────────────────────────────────
const SEED_PRODUCTS = [
  { id:"PRD-001", name:"HVAC Chiller Unit",       category:"Mechanical",        defaultLeadDays:90,  image:"" },
  { id:"PRD-002", name:"Air Handling Unit (AHU)",  category:"Mechanical",        defaultLeadDays:75,  image:"" },
  { id:"PRD-003", name:"LV Switchgear Panel",      category:"Electrical",        defaultLeadDays:60,  image:"" },
  { id:"PRD-004", name:"MV Transformer",           category:"Electrical",        defaultLeadDays:110, image:"" },
  { id:"PRD-005", name:"Structural Steel Section", category:"Civil",             defaultLeadDays:45,  image:"" },
  { id:"PRD-006", name:"Fire Suppression System",  category:"Fire & Safety",     defaultLeadDays:55,  image:"" },
  { id:"PRD-007", name:"Diesel Generator Set",     category:"Mechanical",        defaultLeadDays:80,  image:"" },
  { id:"PRD-008", name:"Elevator & Escalator",     category:"Vertical Transport",defaultLeadDays:120, image:"" },
];

const SEED_AMS = [
  { id:"AM-001", name:"Sarah Al-Rashid", email:"sarah@co.com", region:"central",  color:AM_COLORS[0], avatar:"SA", password:"1234" },
  { id:"AM-002", name:"James Thornton",  email:"james@co.com", region:"western",  color:AM_COLORS[1], avatar:"JT", password:"5678" },
  { id:"AM-003", name:"Layla Hassan",    email:"layla@co.com", region:"eastern",  color:AM_COLORS[2], avatar:"LH", password:"9012" },
];

const DEFAULT_TERMS = () => ([
  { id:"t1", label:"Down Payment",     phase:"submitted",    pct:30 },
  { id:"t2", label:"On Delivery",      phase:"delivered",    pct:30 },
  { id:"t3", label:"Post Installation",phase:"installation", pct:40 },
]);

const SEED_POS = [
  {
    id:"PO-001", supplier:"Al-Faris Industries", project:"Tower Block A",
    products:[{productId:"PRD-001",qty:2,leadDays:90},{productId:"PRD-002",qty:4,leadDays:75}],
    submissionDate:"2026-03-01", shippingMethod:"sea", seaDays:22, airDays:4,
    deliveryDate:"2026-07-01", installationDate:"2026-07-20", documentsDate:"2026-08-10",
    contractValue:480000, currency:"USD", incoterm:"CIF", phase:"production",
    paymentTerms:DEFAULT_TERMS(), paymentsPaid:{t1:true},
    priority:"high", notes:"Factory inspection required before shipment.",
    inspector:"TÜV Middle East", warranty:"24 months", accountManagerId:"AM-001",
  },
  {
    id:"PO-002", supplier:"SteelTech Europe", project:"Tower Block B",
    products:[{productId:"PRD-005",qty:50,leadDays:45}],
    submissionDate:"2026-04-10", shippingMethod:"sea", seaDays:28, airDays:5,
    deliveryDate:"2026-07-15", installationDate:"2026-08-01", documentsDate:"2026-09-01",
    contractValue:290000, currency:"EUR", incoterm:"FOB", phase:"shipping",
    paymentTerms:DEFAULT_TERMS(), paymentsPaid:{t1:true},
    priority:"normal", notes:"", inspector:"", warranty:"12 months", accountManagerId:"AM-002",
  },
  {
    id:"PO-003", supplier:"Voltas Electrical", project:"Tower Block A",
    products:[{productId:"PRD-003",qty:3,leadDays:60},{productId:"PRD-004",qty:1,leadDays:110}],
    submissionDate:"2026-01-15", shippingMethod:"air", seaDays:30, airDays:3,
    deliveryDate:"2026-04-30", installationDate:"2026-05-20", documentsDate:"2026-06-01",
    contractValue:145000, currency:"USD", incoterm:"DAP", phase:"completed",
    paymentTerms:DEFAULT_TERMS(), paymentsPaid:{t1:true,t2:true,t3:true},
    priority:"normal", notes:"As-built drawings submitted.", inspector:"SGS", warranty:"18 months", accountManagerId:"AM-001",
  },
  {
    id:"PO-004", supplier:"Carrier Gulf", project:"Marina Residences",
    products:[{productId:"PRD-007",qty:2,leadDays:80}],
    submissionDate:"2026-05-01", shippingMethod:"sea", seaDays:18, airDays:3,
    deliveryDate:"2026-09-01", installationDate:"2026-09-20", documentsDate:"2026-10-15",
    contractValue:320000, currency:"USD", incoterm:"CIF", phase:"submitted",
    paymentTerms:DEFAULT_TERMS(), paymentsPaid:{},
    priority:"normal", notes:"", inspector:"", warranty:"24 months", accountManagerId:"AM-003",
  },
  {
    id:"PO-005", supplier:"Otis Elevators", project:"Marina Residences",
    products:[{productId:"PRD-008",qty:4,leadDays:120}],
    submissionDate:"2026-02-20", shippingMethod:"sea", seaDays:25, airDays:6,
    deliveryDate:"2026-08-10", installationDate:"2026-09-05", documentsDate:"2026-10-01",
    contractValue:760000, currency:"USD", incoterm:"DAP", phase:"production",
    paymentTerms:[
      {id:"t1",label:"Down Payment",    phase:"submitted",   pct:20},
      {id:"t2",label:"Mid-Production",  phase:"production",  pct:20},
      {id:"t3",label:"On Delivery",     phase:"delivered",   pct:30},
      {id:"t4",label:"Post Install",    phase:"installation",pct:30},
    ],
    paymentsPaid:{t1:true,t2:true},
    priority:"critical", notes:"Custom cab design – shop drawings approved.",
    inspector:"Bureau Veritas", warranty:"36 months", accountManagerId:"AM-003",
  },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────
function genId(p){ return `${p}-${Date.now().toString(36).toUpperCase()}`; }
function daysFromNow(d){ if(!d)return null; return Math.ceil((new Date(d)-new Date())/86400000); }
function addDays(ds,n){ if(!ds||n==null)return ""; const d=new Date(ds); d.setDate(d.getDate()+(parseInt(n)||0)); return d.toISOString().split("T")[0]; }
function fmt(d){ if(!d)return "—"; return new Date(d).toLocaleDateString("en-GB",{day:"2-digit",month:"short",year:"numeric"}); }
function fmtCur(v,cur="USD"){ try{return new Intl.NumberFormat("en-US",{style:"currency",currency:cur,maximumFractionDigits:0}).format(v||0);}catch{return `$${(v||0).toLocaleString()}`;} }
function maxLead(po){ if(!po.products?.length)return 0; return Math.max(...po.products.map(p=>parseInt(p.leadDays)||0)); }
function estShipDate(po){ return po.submissionDate&&maxLead(po)?addDays(po.submissionDate,maxLead(po)):""; }
function estDelivDate(po){ const s=estShipDate(po); if(!s)return ""; const t=po.shippingMethod==="air"?parseInt(po.airDays)||7:parseInt(po.seaDays)||30; return addDays(s,t); }
function calcPaid(po){
  const terms=po.paymentTerms||DEFAULT_TERMS();
  const tv=parseFloat(po.contractValue)||0;
  return terms.filter(t=>po.paymentsPaid?.[t.id]).reduce((s,t)=>s+tv*(parseFloat(t.pct)||0)/100,0);
}
function toBase64(file){ return new Promise(res=>{ const r=new FileReader(); r.onload=e=>res(e.target.result); r.readAsDataURL(file); }); }
// Net Sales = sum of contract values for POs that have reached "delivered" or beyond
const DELIVERED_AND_BEYOND = ["delivered","installation","documents","completed"];
function calcNetSales(poList){ return poList.filter(p=>DELIVERED_AND_BEYOND.includes(p.phase)).reduce((s,p)=>s+(parseFloat(p.contractValue)||0),0); }

// ─── Base UI ──────────────────────────────────────────────────────────────────
const IS={ width:"100%", background:C.surfaceHigh, border:`1px solid ${C.border}`, color:C.text, borderRadius:8, padding:"8px 12px", fontSize:13, outline:"none", boxSizing:"border-box" };
const LS={ fontSize:11, color:C.textMuted, marginBottom:4, display:"block", fontWeight:700, letterSpacing:.5 };
function F({label,children}){ return <div style={{marginBottom:14}}>{label&&<label style={LS}>{label.toUpperCase()}</label>}{children}</div>; }

function PhaseBadge({phase}){
  const cfg=PHASE_CFG[phase]||PHASE_CFG.submitted;
  return <span style={{display:"inline-flex",alignItems:"center",gap:5,background:cfg.bg,color:cfg.color,border:`1px solid ${cfg.color}44`,borderRadius:20,padding:"3px 10px",fontSize:11,fontWeight:700}}>{cfg.icon} {cfg.label}</span>;
}

function Avatar({am,size=28}){
  if(!am)return null;
  return <span title={am.name} style={{width:size,height:size,borderRadius:"50%",background:am.color,display:"inline-flex",alignItems:"center",justifyContent:"center",fontSize:size*0.36,fontWeight:800,color:"#fff",flexShrink:0}}>{am.avatar}</span>;
}

function Modal({title,onClose,wide,children}){
  return (
    <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,.82)",zIndex:1000,display:"flex",alignItems:"center",justifyContent:"center",padding:16}} onClick={e=>e.target===e.currentTarget&&onClose()}>
      <div style={{background:C.surface,border:`1px solid ${C.border}`,borderRadius:16,width:"100%",maxWidth:wide?860:680,maxHeight:"92vh",overflowY:"auto",boxShadow:"0 32px 80px rgba(0,0,0,.7)"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"18px 22px 14px",borderBottom:`1px solid ${C.border}`,position:"sticky",top:0,background:C.surface,zIndex:1}}>
          <h2 style={{margin:0,fontSize:16,color:C.text}}>{title}</h2>
          <button onClick={onClose} style={{background:"none",border:"none",color:C.textMuted,fontSize:20,cursor:"pointer"}}>✕</button>
        </div>
        <div style={{padding:"18px 22px 26px"}}>{children}</div>
      </div>
    </div>
  );
}

function NavItem({label,active,color,onClick}){
  return <div onClick={onClick} style={{padding:"8px 10px",borderRadius:8,cursor:"pointer",background:active?(color?color+"22":C.accentSoft):"transparent",color:active?(color||C.accent):C.textMuted,fontWeight:active?700:500,fontSize:13,marginBottom:2,transition:"all .15s",display:"flex",alignItems:"center",gap:8}}>{label}</div>;
}

// ─── Password Gate ────────────────────────────────────────────────────────────
function PasswordGate({am,onUnlock,onCancel}){
  const [pw,setPw]=useState("");
  const [err,setErr]=useState(false);
  const check=()=>{ if(pw===am.password){setErr(false);onUnlock();} else{setErr(true);setPw("");} };
  const reg=REGION_MAP[am.region];
  return (
    <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,.88)",zIndex:2000,display:"flex",alignItems:"center",justifyContent:"center"}}>
      <div style={{background:C.surface,border:`1px solid ${am.color}44`,borderRadius:16,padding:32,width:340,boxShadow:"0 24px 60px rgba(0,0,0,.7)"}}>
        <div style={{textAlign:"center",marginBottom:24}}>
          <Avatar am={am} size={52}/>
          <div style={{fontSize:18,fontWeight:800,color:C.text,marginTop:10}}>{am.name}</div>
          <div style={{fontSize:12,color:reg?.color||C.textMuted,marginTop:2}}>{reg?.label}</div>
        </div>
        <label style={LS}>ACCESS PASSWORD</label>
        <input type="password" value={pw} onChange={e=>{setPw(e.target.value);setErr(false);}}
          onKeyDown={e=>e.key==="Enter"&&check()}
          placeholder="Enter password…"
          style={{...IS,marginBottom:8,border:`1px solid ${err?C.red:C.border}`}}/>
        {err&&<div style={{fontSize:11,color:C.red,marginBottom:10}}>⚠ Incorrect password</div>}
        <div style={{display:"flex",gap:8,marginTop:4}}>
          <button onClick={onCancel} style={{flex:1,background:"none",border:`1px solid ${C.border}`,color:C.textMuted,padding:"9px",borderRadius:8,cursor:"pointer",fontSize:13}}>Cancel</button>
          <button onClick={check} style={{flex:1,background:am.color,border:"none",color:"#fff",padding:"9px",borderRadius:8,cursor:"pointer",fontSize:13,fontWeight:700}}>Unlock</button>
        </div>
      </div>
    </div>
  );
}

// ─── Product Catalogue Modal (with image upload) ──────────────────────────────
function ProductLibraryModal({products,onSave,onClose}){
  const [list,setList]=useState(products.map(p=>({...p})));
  const [nw,setNw]=useState({name:"",category:"",defaultLeadDays:"",image:""});
  const [importing,setImporting]=useState(false);
  const fileRef=useRef();
  const cats=[...new Set(list.map(p=>p.category).filter(Boolean))];

  const upd=(id,k,v)=>setList(l=>l.map(p=>p.id===id?{...p,[k]:v}:p));

  const handleImg=async(id,file)=>{
    if(!file)return;
    const b64=await toBase64(file);
    if(id==="new") setNw(n=>({...n,image:b64}));
    else upd(id,"image",b64);
  };

  // Bulk import via CSV/image zip — we'll handle CSV text import
  const handleImportCSV=async(file)=>{
    setImporting(true);
    const text=await file.text();
    const lines=text.trim().split("\n").slice(1); // skip header
    const imported=lines.map(line=>{
      const [name,category,defaultLeadDays=""]=line.split(",").map(s=>s.trim().replace(/^"|"$/g,""));
      return {id:genId("PRD"),name,category,defaultLeadDays:parseInt(defaultLeadDays)||30,image:""};
    }).filter(p=>p.name);
    setList(l=>[...l,...imported]);
    setImporting(false);
  };

  const add=()=>{
    if(!nw.name.trim())return;
    setList(l=>[...l,{id:genId("PRD"),...nw,defaultLeadDays:parseInt(nw.defaultLeadDays)||30}]);
    setNw({name:"",category:"",defaultLeadDays:"",image:""});
  };

  return (
    <div>
      <p style={{fontSize:12,color:C.textMuted,marginTop:0,marginBottom:12}}>
        Manage your product catalogue. Upload a product image or import multiple products at once via CSV (columns: Name, Category, LeadDays).
      </p>

      {/* Import strip */}
      <div style={{display:"flex",gap:8,marginBottom:16,alignItems:"center",background:C.surfaceHigh,border:`1px solid ${C.border}`,borderRadius:8,padding:"8px 12px"}}>
        <span style={{fontSize:11,color:C.textMuted,flex:1}}>📥 Bulk import via CSV (Name, Category, LeadDays)</span>
        <button onClick={()=>fileRef.current.click()} style={{background:C.accentSoft,border:`1px solid ${C.accent}44`,color:C.accent,borderRadius:6,padding:"5px 14px",cursor:"pointer",fontSize:11,fontWeight:700}}>
          {importing?"Importing…":"Upload CSV"}
        </button>
        <input ref={fileRef} type="file" accept=".csv,text/csv" style={{display:"none"}} onChange={e=>e.target.files[0]&&handleImportCSV(e.target.files[0])}/>
      </div>

      {/* Product grid */}
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(220px,1fr))",gap:10,marginBottom:16,maxHeight:380,overflowY:"auto"}}>
        {list.map(p=>(
          <div key={p.id} style={{background:C.surfaceHigh,border:`1px solid ${C.border}`,borderRadius:10,overflow:"hidden"}}>
            {/* Image area */}
            <div style={{height:100,background:C.bg,display:"flex",alignItems:"center",justifyContent:"center",position:"relative",cursor:"pointer"}}
              onClick={()=>{ const i=document.createElement("input"); i.type="file"; i.accept="image/*"; i.onchange=e=>handleImg(p.id,e.target.files[0]); i.click(); }}>
              {p.image
                ? <img src={p.image} style={{width:"100%",height:"100%",objectFit:"cover"}} alt={p.name}/>
                : <div style={{textAlign:"center",color:C.textDim}}>
                    <div style={{fontSize:24,marginBottom:4}}>🖼</div>
                    <div style={{fontSize:10}}>Click to upload</div>
                  </div>
              }
              <div style={{position:"absolute",bottom:4,right:4,background:"rgba(0,0,0,.6)",borderRadius:4,padding:"2px 6px",fontSize:9,color:"#fff"}}>
                {p.image?"Change":"Upload"}
              </div>
            </div>
            {/* Fields */}
            <div style={{padding:"8px 10px"}}>
              <input value={p.name} onChange={e=>upd(p.id,"name",e.target.value)}
                placeholder="Product name" style={{...IS,padding:"4px 8px",fontSize:12,marginBottom:5}}/>
              <input value={p.category} list="cats-dl" onChange={e=>upd(p.id,"category",e.target.value)}
                placeholder="Category" style={{...IS,padding:"4px 8px",fontSize:12,marginBottom:5}}/>
              <div style={{display:"flex",alignItems:"center",gap:6}}>
                <input type="number" value={p.defaultLeadDays} onChange={e=>upd(p.id,"defaultLeadDays",e.target.value)}
                  style={{...IS,padding:"4px 8px",fontSize:12}} placeholder="Lead days"/>
                <span style={{fontSize:10,color:C.textMuted,flexShrink:0}}>days</span>
                <button onClick={()=>setList(l=>l.filter(x=>x.id!==p.id))}
                  style={{background:"none",border:`1px solid ${C.border}`,color:C.red,borderRadius:5,cursor:"pointer",fontSize:12,padding:"2px 6px",flexShrink:0}}>×</button>
              </div>
            </div>
          </div>
        ))}

        {/* Add new card */}
        <div style={{background:C.surfaceHigh,border:`1px dashed ${C.border}`,borderRadius:10,overflow:"hidden"}}>
          <div style={{height:100,background:C.bg,display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer"}}
            onClick={()=>{ const i=document.createElement("input"); i.type="file"; i.accept="image/*"; i.onchange=e=>handleImg("new",e.target.files[0]); i.click(); }}>
            {nw.image
              ? <img src={nw.image} style={{width:"100%",height:"100%",objectFit:"cover"}} alt="new"/>
              : <div style={{textAlign:"center",color:C.textDim}}><div style={{fontSize:28}}>＋</div><div style={{fontSize:10}}>Upload image</div></div>
            }
          </div>
          <div style={{padding:"8px 10px"}}>
            <input value={nw.name} onChange={e=>setNw(n=>({...n,name:e.target.value}))}
              placeholder="Product name" style={{...IS,padding:"4px 8px",fontSize:12,marginBottom:5}}/>
            <input value={nw.category} list="cats-dl" onChange={e=>setNw(n=>({...n,category:e.target.value}))}
              placeholder="Category" style={{...IS,padding:"4px 8px",fontSize:12,marginBottom:5}}/>
            <div style={{display:"flex",alignItems:"center",gap:6}}>
              <input type="number" value={nw.defaultLeadDays} onChange={e=>setNw(n=>({...n,defaultLeadDays:e.target.value}))}
                style={{...IS,padding:"4px 8px",fontSize:12}} placeholder="Lead days"/>
              <span style={{fontSize:10,color:C.textMuted,flexShrink:0}}>days</span>
              <button onClick={add} style={{background:C.accent,border:"none",color:"#fff",borderRadius:5,cursor:"pointer",fontSize:12,padding:"3px 8px",flexShrink:0,fontWeight:700}}>Add</button>
            </div>
          </div>
        </div>
      </div>
      <datalist id="cats-dl">{cats.map(c=><option key={c} value={c}/>)}</datalist>

      <div style={{display:"flex",justifyContent:"flex-end",gap:10}}>
        <button onClick={onClose} style={{background:"none",border:`1px solid ${C.border}`,color:C.textMuted,padding:"9px 18px",borderRadius:8,cursor:"pointer"}}>Cancel</button>
        <button onClick={()=>onSave(list)} style={{background:C.accent,border:"none",color:"#fff",padding:"9px 22px",borderRadius:8,cursor:"pointer",fontWeight:700}}>Save Catalogue</button>
      </div>
    </div>
  );
}

// ─── AM Admin Modal (with regions & passwords) ────────────────────────────────
function AMAdminModal({ams,onSave,onClose}){
  const [list,setList]=useState(ams.map(a=>({...a})));
  const [nw,setNw]=useState({name:"",email:"",region:"central",password:""});
  const [showPw,setShowPw]=useState({});

  const add=()=>{
    if(!nw.name.trim())return;
    const idx=list.length%AM_COLORS.length;
    const initials=nw.name.split(" ").map(w=>w[0]).join("").toUpperCase().slice(0,2);
    setList(l=>[...l,{id:genId("AM"),...nw,color:AM_COLORS[idx],avatar:initials}]);
    setNw({name:"",email:"",region:"central",password:""});
  };
  const upd=(id,k,v)=>setList(l=>l.map(a=>a.id===id?{...a,[k]:v}:a));

  // Group by region for display
  const byRegion=REGIONS.map(r=>({...r,members:list.filter(a=>a.region===r.id)}));

  return (
    <div>
      <p style={{fontSize:12,color:C.textMuted,marginTop:0}}>
        Assign each account manager to a region. Set a password — they'll need it to access their view.
      </p>

      {byRegion.map(r=>(
        <div key={r.id} style={{marginBottom:16}}>
          <div style={{fontSize:11,fontWeight:700,color:r.color,letterSpacing:.5,marginBottom:6,display:"flex",alignItems:"center",gap:6}}>
            <span style={{width:8,height:8,borderRadius:"50%",background:r.color,display:"inline-block"}}/>
            {r.label.toUpperCase()}
          </div>
          {r.members.length===0&&<div style={{fontSize:11,color:C.textDim,padding:"4px 0 4px 14px"}}>No managers assigned</div>}
          {r.members.map(a=>(
            <div key={a.id} style={{display:"grid",gridTemplateColumns:"28px 1fr 1fr 120px 100px 30px",gap:8,alignItems:"center",
              padding:"8px 10px",marginBottom:5,background:C.surfaceHigh,border:`1px solid ${C.border}`,borderRadius:8}}>
              <Avatar am={a} size={24}/>
              <input value={a.name} onChange={e=>upd(a.id,"name",e.target.value)} style={{...IS,padding:"4px 8px",fontSize:12}}/>
              <input value={a.email} onChange={e=>upd(a.id,"email",e.target.value)} style={{...IS,padding:"4px 8px",fontSize:12}}/>
              <select value={a.region} onChange={e=>upd(a.id,"region",e.target.value)} style={{...IS,padding:"4px 8px",fontSize:11}}>
                {REGIONS.map(rg=><option key={rg.id} value={rg.id}>{rg.label}</option>)}
              </select>
              <div style={{position:"relative"}}>
                <input type={showPw[a.id]?"text":"password"} value={a.password||""} onChange={e=>upd(a.id,"password",e.target.value)}
                  placeholder="Password" style={{...IS,padding:"4px 8px",fontSize:12,paddingRight:28}}/>
                <span onClick={()=>setShowPw(s=>({...s,[a.id]:!s[a.id]}))}
                  style={{position:"absolute",right:7,top:"50%",transform:"translateY(-50%)",cursor:"pointer",fontSize:12,color:C.textMuted}}>
                  {showPw[a.id]?"🙈":"👁"}
                </span>
              </div>
              <button onClick={()=>setList(l=>l.filter(x=>x.id!==a.id))} style={{background:"none",border:"none",color:C.textMuted,cursor:"pointer",fontSize:16,padding:0}}>×</button>
            </div>
          ))}
        </div>
      ))}

      {/* Add new */}
      <div style={{background:C.surfaceHigh,border:`1px dashed ${C.border}`,borderRadius:8,padding:12,marginBottom:16}}>
        <div style={{fontSize:10,color:C.textMuted,fontWeight:700,marginBottom:8}}>ADD NEW MANAGER</div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 130px 110px auto",gap:8}}>
          <input placeholder="Full name" value={nw.name} onChange={e=>setNw(n=>({...n,name:e.target.value}))} style={IS}/>
          <input placeholder="Email" value={nw.email} onChange={e=>setNw(n=>({...n,email:e.target.value}))} style={IS}/>
          <select value={nw.region} onChange={e=>setNw(n=>({...n,region:e.target.value}))} style={IS}>
            {REGIONS.map(r=><option key={r.id} value={r.id}>{r.label}</option>)}
          </select>
          <input type="password" placeholder="Password" value={nw.password} onChange={e=>setNw(n=>({...n,password:e.target.value}))} style={IS}/>
          <button onClick={add} style={{background:C.accent,border:"none",color:"#fff",borderRadius:8,padding:"0 16px",cursor:"pointer",fontWeight:700}}>+ Add</button>
        </div>
      </div>

      <div style={{display:"flex",justifyContent:"flex-end",gap:10}}>
        <button onClick={onClose} style={{background:"none",border:`1px solid ${C.border}`,color:C.textMuted,padding:"9px 18px",borderRadius:8,cursor:"pointer"}}>Cancel</button>
        <button onClick={()=>onSave(list)} style={{background:C.accent,border:"none",color:"#fff",padding:"9px 22px",borderRadius:8,cursor:"pointer",fontWeight:700}}>Save Team</button>
      </div>
    </div>
  );
}

// ─── Product Lines (PO form) ──────────────────────────────────────────────────
function ProductLines({lines,products,onChange}){
  const add=()=>onChange([...lines,{productId:"",qty:1,leadDays:""}]);
  const remove=i=>onChange(lines.filter((_,j)=>j!==i));
  const set=(i,k,v)=>{
    const next=lines.map((l,j)=>j!==i?l:{...l,[k]:v});
    if(k==="productId"){ const p=products.find(x=>x.id===v); if(p)next[i].leadDays=p.defaultLeadDays; }
    onChange(next);
  };
  const maxL=Math.max(0,...lines.map(l=>parseInt(l.leadDays)||0));
  return (
    <div style={{marginBottom:16}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}}>
        <label style={LS}>PRODUCTS / LINE ITEMS</label>
        <button onClick={add} style={{background:C.accentSoft,border:`1px solid ${C.accent}44`,color:C.accent,borderRadius:6,padding:"3px 10px",cursor:"pointer",fontSize:11,fontWeight:700}}>+ Add Line</button>
      </div>
      {lines.length===0&&<div style={{textAlign:"center",padding:12,color:C.textDim,fontSize:12,border:`1px dashed ${C.border}`,borderRadius:8}}>No products added — click "+ Add Line"</div>}
      {lines.map((line,i)=>{
        const prd=products.find(p=>p.id===line.productId);
        return (
          <div key={i} style={{display:"grid",gridTemplateColumns:"auto 1fr 70px 100px 30px",gap:8,marginBottom:8,alignItems:"center"}}>
            {prd?.image
              ? <img src={prd.image} style={{width:32,height:32,borderRadius:6,objectFit:"cover",border:`1px solid ${C.border}`}} alt=""/>
              : <div style={{width:32,height:32,borderRadius:6,background:C.bg,border:`1px solid ${C.border}`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:14}}>📦</div>
            }
            <select value={line.productId} onChange={e=>set(i,"productId",e.target.value)} style={IS}>
              <option value="">— Select product —</option>
              {products.map(p=><option key={p.id} value={p.id}>{p.name} ({p.category})</option>)}
            </select>
            <input type="number" placeholder="Qty" value={line.qty} min="1" onChange={e=>set(i,"qty",e.target.value)} style={IS}/>
            <div>
              <input type="number" placeholder="Lead days" value={line.leadDays} onChange={e=>set(i,"leadDays",e.target.value)} style={IS}/>
              {prd&&parseInt(line.leadDays)!==prd.defaultLeadDays&&<div style={{fontSize:9,color:C.yellow,marginTop:2}}>Default: {prd.defaultLeadDays}d</div>}
            </div>
            <button onClick={()=>remove(i)} style={{background:"none",border:`1px solid ${C.border}`,color:C.textMuted,borderRadius:6,cursor:"pointer",height:36,fontSize:14}}>×</button>
          </div>
        );
      })}
      {maxL>0&&<div style={{fontSize:11,color:C.accent,marginTop:4}}>⏱ Critical path: <strong>{maxL} days</strong></div>}
    </div>
  );
}

// ─── Payment Terms Editor ─────────────────────────────────────────────────────
function PaymentTermsEditor({terms,contractValue,currency,paymentsPaid,onChange,onPaidChange}){
  const total=terms.reduce((s,t)=>s+(parseFloat(t.pct)||0),0);
  const over=Math.abs(total-100)>0.5;
  const updTerm=(id,k,v)=>onChange(terms.map(t=>t.id===id?{...t,[k]:v}:t));
  const addTerm=()=>{ if(terms.length>=4)return; const rem=Math.max(0,100-total); onChange([...terms,{id:"t"+Date.now(),label:"Final Payment",phase:"documents",pct:rem}]); };
  const removeTerm=id=>{ onChange(terms.filter(t=>t.id!==id)); const n={...paymentsPaid}; delete n[id]; onPaidChange(n); };
  return (
    <div style={{marginBottom:16}}>
      <div style={{display:"grid",gridTemplateColumns:"1fr 130px 90px 90px 36px",gap:8,padding:"5px 10px",fontSize:10,color:C.textMuted,fontWeight:700,letterSpacing:.5}}>
        <span>LABEL</span><span>TRIGGER PHASE</span><span>%</span><span>AMOUNT</span><span></span>
      </div>
      {terms.map(t=>{
        const amount=contractValue*(parseFloat(t.pct)||0)/100;
        const paid=paymentsPaid?.[t.id];
        return (
          <div key={t.id} style={{display:"grid",gridTemplateColumns:"1fr 130px 90px 90px 36px",gap:8,alignItems:"center",marginBottom:6,
            background:paid?"#26C28108":C.surfaceHigh,border:`1px solid ${paid?C.green:C.border}`,borderRadius:8,padding:"8px 10px"}}>
            <input value={t.label} onChange={e=>updTerm(t.id,"label",e.target.value)} style={{...IS,padding:"5px 8px",fontSize:12}}/>
            <select value={t.phase} onChange={e=>updTerm(t.id,"phase",e.target.value)} style={{...IS,padding:"5px 8px",fontSize:11}}>
              {PHASES.map(ph=><option key={ph} value={ph}>{PHASE_CFG[ph].icon} {PHASE_CFG[ph].label}</option>)}
            </select>
            <div style={{display:"flex",alignItems:"center",gap:4}}>
              <input type="number" min="0" max="100" value={t.pct} onChange={e=>updTerm(t.id,"pct",e.target.value)} style={{...IS,padding:"5px 8px",fontSize:12}}/>
              <span style={{fontSize:11,color:C.textMuted,flexShrink:0}}>%</span>
            </div>
            <div style={{fontSize:12,fontWeight:700,color:C.text,whiteSpace:"nowrap"}}>{fmtCur(amount,currency)}</div>
            <div style={{display:"flex",flexDirection:"column",alignItems:"center",gap:4}}>
              <label title={paid?"Paid":"Mark paid"} style={{cursor:"pointer"}}>
                <input type="checkbox" checked={!!paid} onChange={e=>onPaidChange({...paymentsPaid,[t.id]:e.target.checked})} style={{accentColor:C.green}}/>
              </label>
              {terms.length>2&&<button onClick={()=>removeTerm(t.id)} style={{background:"none",border:"none",color:C.textMuted,cursor:"pointer",fontSize:12,padding:0}}>×</button>}
            </div>
          </div>
        );
      })}
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginTop:8}}>
        <div style={{fontSize:12,color:over?C.red:total===100?C.green:C.yellow,fontWeight:700}}>
          Total: {total.toFixed(0)}% {over?"⚠ Must equal 100%":total===100?"✓":""}
        </div>
        <div style={{display:"flex",gap:8,alignItems:"center"}}>
          <span style={{fontSize:11,color:C.textMuted}}>{terms.filter(t=>paymentsPaid?.[t.id]).length}/{terms.length} collected</span>
          {terms.length<4&&<button onClick={addTerm} style={{background:C.accentSoft,border:`1px solid ${C.accent}44`,color:C.accent,borderRadius:6,padding:"4px 12px",cursor:"pointer",fontSize:11,fontWeight:700}}>+ 4th Term</button>}
        </div>
      </div>
    </div>
  );
}

// ─── Auto-phase logic ─────────────────────────────────────────────────────────
// Derives the correct phase from dates and inputs automatically.
// Rules (in priority order):
//   completed   → documentsDate is in the past
//   documents   → documentsDate is set (future)
//   installation→ installationDate is set and delivery has passed
//   delivered   → confirmedDelivery is in the past
//   shipping    → estShipDate is in the past (goods dispatched)
//   production  → submissionDate is in the past and lead time is set
//   submitted   → default
function derivePhase(f){
  const today=new Date(); today.setHours(0,0,0,0);
  const past=d=>d&&new Date(d)<=today;
  const future=d=>d&&new Date(d)>today;

  const ml=Math.max(0,...(f.products||[]).map(l=>parseInt(l.leadDays)||0));
  const eship=f.submissionDate&&ml?addDays(f.submissionDate,ml):"";
  const td=f.shippingMethod==="air"?parseInt(f.airDays)||7:parseInt(f.seaDays)||30;
  const edel=eship?addDays(eship,td):"";
  const confirmDel=f.deliveryDate||edel;

  if(past(f.documentsDate))                         return "completed";
  if(future(f.documentsDate))                       return "documents";
  if(f.installationDate&&past(confirmDel))          return "installation";
  if(past(confirmDel))                              return "delivered";
  if(eship&&past(eship))                            return "shipping";
  if(f.submissionDate&&past(f.submissionDate)&&ml>0)return "production";
  return "submitted";
}

// ─── PO Form ──────────────────────────────────────────────────────────────────
function POForm({initial,products,ams,presetAmId,onSave,onClose}){
  const blank={
    id:genId("PO"),supplier:"",project:"",products:[],
    submissionDate:new Date().toISOString().split("T")[0],
    contractValue:"",currency:"SAR",
    shippingMethod:"sea",seaDays:30,airDays:7,
    deliveryDate:"",installationDate:"",documentsDate:"",
    phase:"submitted",paymentsPaid:{},
    paymentTerms:DEFAULT_TERMS(),
    priority:"normal",notes:"",incoterm:"CIF",warranty:"",
    accountManagerId:presetAmId||"",
  };
  const [f,setF]=useState(initial?{...blank,...initial}:blank);
  const [phaseMode,setPhaseMode]=useState("auto"); // "auto" | "manual"

  const set=(k,v)=>setF(p=>{
    const next={...p,[k]:v};
    // re-derive phase whenever any scheduling input changes
    if(phaseMode==="auto"&&["submissionDate","products","shippingMethod","seaDays","airDays","deliveryDate","installationDate","documentsDate"].includes(k)){
      next.phase=derivePhase(next);
    }
    return next;
  });

  const ml=Math.max(0,...(f.products||[]).map(l=>parseInt(l.leadDays)||0));
  const eship=f.submissionDate&&ml?addDays(f.submissionDate,ml):"";
  const td=f.shippingMethod==="air"?parseInt(f.airDays)||7:parseInt(f.seaDays)||30;
  const edel=eship?addDays(eship,td):"";
  const confirmDel=f.deliveryDate||edel;

  // When toggling to auto, immediately re-derive
  const toggleMode=()=>{
    const next=phaseMode==="auto"?"manual":"auto";
    setPhaseMode(next);
    if(next==="auto") setF(p=>({...p,phase:derivePhase(p)}));
  };

  const am=ams.find(a=>a.id===f.accountManagerId);
  const G2={display:"grid",gridTemplateColumns:"1fr 1fr",gap:"0 16px"};
  const G3={display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:"0 16px"};
  const Div=()=><div style={{borderTop:`1px solid ${C.border}`,margin:"8px 0 16px"}}/>;
  const Sec=({label,right})=>(
    <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12}}>
      <div style={{fontSize:11,color:C.accent,fontWeight:700,letterSpacing:.5}}>{label}</div>
      {right}
    </div>
  );

  return (
    <div>
      {/* ── PO header info ── */}
      <div style={G2}>
        <F label="PO Number"><input style={IS} value={f.id} onChange={e=>set("id",e.target.value)}/></F>
        {/* AM: locked if presetAmId, editable if admin opens edit */}
        <F label="Account Manager">
          {presetAmId&&!initial?(
            <div style={{...IS,display:"flex",alignItems:"center",gap:8,cursor:"default"}}>
              {am&&<><Avatar am={am} size={20}/><span style={{color:am.color,fontWeight:700}}>{am.name}</span></>}
            </div>
          ):(
            <select style={IS} value={f.accountManagerId} onChange={e=>set("accountManagerId",e.target.value)}>
              <option value="">— Unassigned —</option>
              {REGIONS.map(r=>{ const ms=ams.filter(a=>a.region===r.id); if(!ms.length)return null; return (
                <optgroup key={r.id} label={r.label}>{ms.map(a=><option key={a.id} value={a.id}>{a.name}</option>)}</optgroup>
              );})}
            </select>
          )}
        </F>
        <F label="Supplier / Vendor"><input style={IS} value={f.supplier} onChange={e=>set("supplier",e.target.value)} placeholder="Supplier name"/></F>
        <F label="Project / Site"><input style={IS} value={f.project} onChange={e=>set("project",e.target.value)} placeholder="Project name"/></F>
        <F label="Priority">
          <select style={IS} value={f.priority} onChange={e=>set("priority",e.target.value)}>
            {["low","normal","high","critical"].map(v=><option key={v} value={v}>{v[0].toUpperCase()+v.slice(1)}</option>)}
          </select>
        </F>
        <F label="Contract Value + Currency">
          <div style={{display:"flex",gap:6}}>
            <input style={{...IS,flex:1}} type="number" value={f.contractValue} onChange={e=>set("contractValue",e.target.value)} placeholder="0"/>
            <select style={{...IS,width:78}} value={f.currency} onChange={e=>set("currency",e.target.value)}>
              {["SAR","USD","EUR","GBP","AED","QAR","KWD"].map(c=><option key={c}>{c}</option>)}
            </select>
          </div>
        </F>
      </div>

      <ProductLines lines={f.products||[]} products={products} onChange={v=>set("products",v)}/>

      <Div/><Sec label="SHIPPING & TIMELINE"/>
      <div style={G3}>
        <F label="Submission Date"><input style={IS} type="date" value={f.submissionDate} onChange={e=>set("submissionDate",e.target.value)}/></F>
        <F label="Incoterm">
          <select style={IS} value={f.incoterm} onChange={e=>set("incoterm",e.target.value)}>
            {["EXW","FOB","CIF","DAP","DDP","CFR","CPT"].map(t=><option key={t}>{t}</option>)}
          </select>
        </F>
        <F label="Shipping Method">
          <select style={IS} value={f.shippingMethod} onChange={e=>set("shippingMethod",e.target.value)}>
            <option value="sea">🚢 Sea Freight</option>
            <option value="air">✈️ Air Freight</option>
            <option value="road">🚛 Road Freight</option>
            <option value="courier">📦 Courier</option>
          </select>
        </F>
        <F label="Sea Transit (days)"><input style={IS} type="number" value={f.seaDays} onChange={e=>set("seaDays",e.target.value)}/></F>
        <F label="Air Transit (days)"><input style={IS} type="number" value={f.airDays} onChange={e=>set("airDays",e.target.value)}/></F>
      </div>

      {/* ── Computed delivery banner ── */}
      {(eship||edel)&&(
        <div style={{background:C.accentSoft,border:`1px solid ${C.accent}33`,borderRadius:10,padding:"12px 16px",marginBottom:16}}>
          <div style={{fontSize:10,color:C.textMuted,fontWeight:700,letterSpacing:.5,marginBottom:8}}>CALCULATED FROM LEAD TIME + SHIPPING</div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(160px,1fr))",gap:8}}>
            {[
              {label:"Production Lead Time", val:`${ml} days`, icon:"🏭", color:C.yellow},
              {label:"Est. Ready-to-Ship",   val:fmt(eship),    icon:"📦", color:C.accent},
              {label:"Transit Time",         val:`${td} days (${f.shippingMethod})`, icon:"🚢", color:C.teal},
              {label:"Est. Delivery Date",   val:fmt(edel),     icon:"🗓",  color:C.green},
            ].map(({label,val,icon,color})=>(
              <div key={label} style={{background:C.surface,borderRadius:8,padding:"8px 10px",borderLeft:`3px solid ${color}`}}>
                <div style={{fontSize:9,color:C.textMuted,marginBottom:3}}>{icon} {label.toUpperCase()}</div>
                <div style={{fontSize:13,fontWeight:700,color}}>{val||"—"}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Milestone dates ── */}
      <div style={G3}>
        <F label="Confirmed Delivery Date">
          <input style={IS} type="date" value={f.deliveryDate} onChange={e=>set("deliveryDate",e.target.value)} placeholder={edel}/>
          {edel&&!f.deliveryDate&&<div style={{fontSize:10,color:C.accent,marginTop:3}}>Est: {fmt(edel)} — confirm above or leave blank to use estimate</div>}
        </F>
        <F label="Installation Date"><input style={IS} type="date" value={f.installationDate} onChange={e=>set("installationDate",e.target.value)}/></F>
        <F label="Documents Complete"><input style={IS} type="date" value={f.documentsDate} onChange={e=>set("documentsDate",e.target.value)}/></F>
      </div>

      <Div/>
      <Sec label="PAYMENT TERMS"/>
      <PaymentTermsEditor terms={f.paymentTerms} contractValue={parseFloat(f.contractValue)||0} currency={f.currency}
        paymentsPaid={f.paymentsPaid||{}} onChange={v=>set("paymentTerms",v)} onPaidChange={v=>set("paymentsPaid",v)}/>

      <Div/>
      <Sec label="PHASE & STATUS"
        right={
          <div style={{display:"flex",alignItems:"center",gap:8}}>
            <span style={{fontSize:11,color:C.textMuted}}>Phase mode:</span>
            <button onClick={toggleMode} style={{
              background:phaseMode==="auto"?C.green+"22":C.accentSoft,
              border:`1px solid ${phaseMode==="auto"?C.green:C.border}`,
              color:phaseMode==="auto"?C.green:C.textMuted,
              borderRadius:20,padding:"3px 12px",cursor:"pointer",fontSize:11,fontWeight:700
            }}>
              {phaseMode==="auto"?"⚡ Auto":"✏ Manual"}
            </button>
          </div>
        }
      />
      {phaseMode==="auto"?(
        <div style={{background:C.green+"12",border:`1px solid ${C.green}33`,borderRadius:8,padding:"10px 14px",marginBottom:14,fontSize:12,display:"flex",alignItems:"center",gap:10}}>
          <span style={{fontSize:18}}>⚡</span>
          <div>
            <div style={{color:C.green,fontWeight:700}}>Auto Phase: {PHASE_CFG[f.phase]?.icon} {PHASE_CFG[f.phase]?.label}</div>
            <div style={{color:C.textMuted,fontSize:11,marginTop:2}}>Phase is derived from submission date, lead times, shipping method, and milestone dates. Switch to Manual to override.</div>
          </div>
        </div>
      ):(
        <div style={{...G2,marginBottom:14}}>
          <F label="Current Phase">
            <select style={IS} value={f.phase} onChange={e=>set("phase",e.target.value)}>
              {PHASES.map(ph=><option key={ph} value={ph}>{PHASE_CFG[ph].icon} {PHASE_CFG[ph].label}</option>)}
            </select>
          </F>
        </div>
      )}
      <div style={G2}>
        <F label="Warranty Period"><input style={IS} value={f.warranty||""} onChange={e=>set("warranty",e.target.value)} placeholder="e.g. 24 months"/></F>
      </div>
      <F label="Notes / Remarks"><textarea style={{...IS,minHeight:56,resize:"vertical"}} value={f.notes} onChange={e=>set("notes",e.target.value)} placeholder="Special instructions, risks, updates…"/></F>

      <div style={{display:"flex",gap:10,justifyContent:"flex-end",marginTop:8}}>
        <button onClick={onClose} style={{background:"none",border:`1px solid ${C.border}`,color:C.textMuted,padding:"9px 18px",borderRadius:8,cursor:"pointer",fontSize:13}}>Cancel</button>
        <button onClick={()=>onSave(f)} style={{background:C.accent,border:"none",color:"#fff",padding:"9px 22px",borderRadius:8,cursor:"pointer",fontSize:13,fontWeight:700}}>Save PO</button>
      </div>
    </div>
  );
}

// ─── Timeline Strip ───────────────────────────────────────────────────────────
function Timeline({po}){
  const cur=PHASES.indexOf(po.phase);
  return (
    <div style={{display:"flex",alignItems:"center",overflowX:"auto",paddingBottom:2}}>
      {PHASES.map((ph,i)=>{
        const cfg=PHASE_CFG[ph],done=i<cur,active=i===cur;
        return (
          <div key={ph} style={{display:"flex",alignItems:"center"}}>
            <div style={{display:"flex",flexDirection:"column",alignItems:"center",gap:3,minWidth:62}}>
              <div style={{width:26,height:26,borderRadius:"50%",background:done?cfg.color:active?cfg.bg:C.surfaceHigh,border:`2px solid ${done||active?cfg.color:C.border}`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:11,boxShadow:active?`0 0 8px ${cfg.color}55`:"none"}}>{done?"✓":cfg.icon}</div>
              <span style={{fontSize:9,color:done||active?cfg.color:C.textDim,fontWeight:active?700:500,textAlign:"center",lineHeight:1.2}}>{cfg.label}</span>
            </div>
            {i<PHASES.length-1&&<div style={{height:2,width:14,flexShrink:0,marginBottom:17,background:i<cur?PHASE_CFG[PHASES[i]].color:C.border}}/>}
          </div>
        );
      })}
    </div>
  );
}

// ─── PO Card ──────────────────────────────────────────────────────────────────
function POCard({po,ams,products,onEdit,onDelete,onAdvance}){
  const [open,setOpen]=useState(false);
  const cfg=PHASE_CFG[po.phase];
  const am=ams.find(a=>a.id===po.accountManagerId);
  const priColor={low:C.textMuted,normal:C.accent,high:C.yellow,critical:C.red};
  const terms=po.paymentTerms||DEFAULT_TERMS();
  const paidCount=terms.filter(t=>po.paymentsPaid?.[t.id]).length;
  const ship=estShipDate(po),del=estDelivDate(po),dShip=daysFromNow(ship);
  const prodSummary=(po.products||[]).map(l=>{ const p=products.find(x=>x.id===l.productId); return p?`${p.name} ×${l.qty}`:null; }).filter(Boolean);
  const isOverdue=po.deliveryDate&&daysFromNow(po.deliveryDate)<0&&po.phase!=="completed";
  const shipSoon=po.phase==="production"&&dShip!==null&&dShip<14;

  return (
    <div style={{background:C.surface,border:`1px solid ${isOverdue?C.red+"55":C.border}`,borderLeft:`4px solid ${cfg.color}`,borderRadius:12,overflow:"hidden"}}>
      <div style={{display:"grid",gridTemplateColumns:"1fr auto",gap:12,padding:"14px 18px",cursor:"pointer",alignItems:"center"}} onClick={()=>setOpen(o=>!o)}>
        <div style={{minWidth:0}}>
          <div style={{display:"flex",alignItems:"center",gap:7,flexWrap:"wrap",marginBottom:5}}>
            <span style={{fontSize:11,fontWeight:800,color:C.accent,letterSpacing:.8}}>{po.id}</span>
            <span style={{width:6,height:6,borderRadius:"50%",background:priColor[po.priority]||C.accent,flexShrink:0}}/>
            <PhaseBadge phase={po.phase}/>
            {am&&<div style={{display:"flex",alignItems:"center",gap:5}}><Avatar am={am} size={16}/><span style={{fontSize:10,color:am.color,fontWeight:600}}>{am.name}</span></div>}
            {am&&REGION_MAP[am.region]&&<span style={{fontSize:9,color:REGION_MAP[am.region].color,background:REGION_MAP[am.region].color+"18",borderRadius:8,padding:"1px 6px",fontWeight:700}}>{REGION_MAP[am.region].label}</span>}
            {isOverdue&&<span style={{fontSize:10,background:C.red+"22",color:C.red,border:`1px solid ${C.red}44`,borderRadius:10,padding:"1px 7px",fontWeight:700}}>⚠ Overdue</span>}
            {shipSoon&&<span style={{fontSize:10,background:C.yellow+"22",color:C.yellow,border:`1px solid ${C.yellow}44`,borderRadius:10,padding:"1px 7px",fontWeight:700}}>⏱ Ships in {dShip}d</span>}
          </div>
          <div style={{fontWeight:700,fontSize:14,color:C.text}}>{po.supplier}</div>
          <div style={{fontSize:12,color:C.textMuted,marginTop:1}}>
            {po.project}
            {prodSummary.length>0&&<span style={{color:C.textDim}}> · {prodSummary.slice(0,2).join(", ")}{prodSummary.length>2?` +${prodSummary.length-2}`:""}</span>}
          </div>
          {po.phase==="production"&&ship&&(
            <div style={{marginTop:6,fontSize:11,display:"flex",gap:14,flexWrap:"wrap"}}>
              <span><span style={{color:C.textMuted}}>Submitted: </span><strong style={{color:C.text}}>{fmt(po.submissionDate)}</strong></span>
              <span style={{color:C.textDim}}>→</span>
              <span><span style={{color:C.textMuted}}>Est. Ship: </span><strong style={{color:C.yellow}}>{fmt(ship)}</strong>{dShip!==null&&<span style={{color:dShip<7?C.red:C.textMuted,fontSize:10}}> ({dShip}d)</span>}</span>
              <span style={{color:C.textDim}}>→</span>
              <span><span style={{color:C.textMuted}}>Est. Delivery: </span><strong style={{color:C.teal}}>{fmt(del)}</strong></span>
            </div>
          )}
        </div>
        <div style={{textAlign:"right",flexShrink:0}}>
          <div style={{fontSize:17,fontWeight:800,color:C.text}}>{fmtCur(po.contractValue,po.currency)}</div>
          <div style={{fontSize:11,color:C.textMuted}}>{po.incoterm} · {po.shippingMethod==="air"?"✈ Air":po.shippingMethod==="road"?"🚛 Road":"🚢 Sea"}</div>
          <div style={{fontSize:11,marginTop:3,color:paidCount===terms.length?C.green:paidCount>0?C.yellow:C.textDim}}>
            {paidCount===terms.length?"✓ Fully Paid":`💳 ${paidCount}/${terms.length} payments`}
          </div>
          <div style={{fontSize:10,color:C.textDim,marginTop:2}}>{open?"▲":"▼"}</div>
        </div>
      </div>

      {open&&(
        <div style={{borderTop:`1px solid ${C.border}`,padding:"14px 18px 18px"}}>
          <div style={{marginBottom:14}}><Timeline po={po}/></div>
          {(po.products||[]).length>0&&(
            <div style={{marginBottom:12}}>
              <div style={{fontSize:10,color:C.textMuted,fontWeight:700,marginBottom:6}}>PRODUCTS</div>
              <div style={{display:"flex",flexWrap:"wrap",gap:6}}>
                {po.products.map((l,i)=>{ const p=products.find(x=>x.id===l.productId); return p?(
                  <div key={i} style={{background:C.surfaceHigh,border:`1px solid ${C.border}`,borderRadius:8,padding:"5px 10px",fontSize:11,display:"flex",alignItems:"center",gap:6}}>
                    {p.image&&<img src={p.image} style={{width:20,height:20,borderRadius:3,objectFit:"cover"}} alt=""/>}
                    <strong style={{color:C.text}}>{p.name}</strong>
                    <span style={{color:C.textMuted}}>×{l.qty}</span>
                    <span style={{color:C.accent}}>· {l.leadDays}d</span>
                  </div>
                ):null;})}
              </div>
            </div>
          )}
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(130px,1fr))",gap:7,marginBottom:12}}>
            {[{label:"Submitted",val:po.submissionDate},{label:"Est. Ship",val:ship},{label:"Delivery",val:po.deliveryDate||del},{label:"Installation",val:po.installationDate},{label:"Documents",val:po.documentsDate}].filter(x=>x.val).map(({label,val})=>{
              const d=daysFromNow(val);
              return (
                <div key={label} style={{background:C.surfaceHigh,borderRadius:8,padding:"7px 10px"}}>
                  <div style={{fontSize:9,color:C.textMuted,marginBottom:2}}>{label.toUpperCase()}</div>
                  <div style={{fontSize:12,fontWeight:600,color:C.text}}>{fmt(val)}</div>
                  {d!==null&&val!==po.submissionDate&&<div style={{fontSize:9,color:d<0?C.red:d<7?C.yellow:C.textMuted}}>{d<0?`${Math.abs(d)}d overdue`:`in ${d}d`}</div>}
                </div>
              );
            })}
          </div>
          <div style={{marginBottom:12}}>
            <div style={{fontSize:10,color:C.textMuted,fontWeight:700,marginBottom:6}}>PAYMENT TERMS</div>
            <div style={{display:"flex",gap:7,flexWrap:"wrap"}}>
              {terms.map(t=>{
                const amount=(parseFloat(po.contractValue)||0)*(parseFloat(t.pct)||0)/100;
                const paid=po.paymentsPaid?.[t.id];
                const due=PHASES.indexOf(po.phase)>=PHASES.indexOf(t.phase);
                return (
                  <div key={t.id} style={{flex:"1 1 100px",background:C.surfaceHigh,border:`1px solid ${paid?C.green:due?C.yellow:C.border}`,borderRadius:8,padding:"7px 10px"}}>
                    <div style={{fontSize:9,color:C.textMuted}}>{t.label} · {t.pct}%</div>
                    <div style={{fontSize:13,fontWeight:700,color:C.text}}>{fmtCur(amount,po.currency)}</div>
                    <div style={{fontSize:9,marginTop:2,color:paid?C.green:due?C.yellow:C.textDim}}>{paid?"✓ Paid":due?"⚡ Due":"Pending"}</div>
                  </div>
                );
              })}
            </div>
          </div>
          {(po.inspector||po.warranty||po.notes)&&(
            <div style={{background:C.surfaceHigh,borderRadius:8,padding:10,fontSize:12,marginBottom:12}}>
              {po.inspector&&<div style={{color:C.textMuted}}>🔍 <strong style={{color:C.text}}>{po.inspector}</strong></div>}
              {po.warranty&&<div style={{color:C.textMuted,marginTop:3}}>🛡 <strong style={{color:C.text}}>{po.warranty}</strong></div>}
              {po.notes&&<div style={{color:C.text,marginTop:6,fontStyle:"italic",fontSize:11,borderTop:`1px solid ${C.border}`,paddingTop:6}}>"{po.notes}"</div>}
            </div>
          )}
          <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
            {po.phase!=="completed"&&<button onClick={()=>onAdvance(po)} style={{background:cfg.bg,border:`1px solid ${cfg.color}55`,color:cfg.color,padding:"7px 14px",borderRadius:8,cursor:"pointer",fontSize:12,fontWeight:700}}>→ Advance to {PHASE_CFG[PHASES[PHASES.indexOf(po.phase)+1]]?.label}</button>}
            <button onClick={()=>onEdit(po)} style={{background:C.accentSoft,border:`1px solid ${C.accent}44`,color:C.accent,padding:"7px 14px",borderRadius:8,cursor:"pointer",fontSize:12,fontWeight:600}}>✏ Edit</button>
            <button onClick={()=>onDelete(po.id)} style={{background:"none",border:`1px solid ${C.border}`,color:C.textMuted,padding:"7px 14px",borderRadius:8,cursor:"pointer",fontSize:12}}>🗑 Delete</button>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── PO List ──────────────────────────────────────────────────────────────────
function POList({pos,ams,products,onEdit,onDelete,onAdvance,filterAM}){
  const [search,setSearch]=useState("");
  const [phase,setPhase]=useState("all");
  let list=pos.filter(p=>!filterAM||p.accountManagerId===filterAM)
    .filter(p=>{ const q=search.toLowerCase(); return(!q||p.id.toLowerCase().includes(q)||p.supplier?.toLowerCase().includes(q)||p.project?.toLowerCase().includes(q))&&(phase==="all"||p.phase===phase); })
    .sort((a,b)=>new Date(b.submissionDate)-new Date(a.submissionDate));
  const counts=PHASES.reduce((acc,ph)=>{ acc[ph]=pos.filter(p=>(!filterAM||p.accountManagerId===filterAM)&&p.phase===ph).length; return acc; },{});
  return (
    <div>
      <div style={{display:"flex",gap:6,flexWrap:"wrap",marginBottom:14}}>
        <span onClick={()=>setPhase("all")} style={{cursor:"pointer",borderRadius:20,padding:"4px 14px",fontSize:11,fontWeight:600,background:phase==="all"?C.accentSoft:C.surface,border:`1px solid ${phase==="all"?C.accent:C.border}`,color:phase==="all"?C.accent:C.textMuted}}>
          All ({pos.filter(p=>!filterAM||p.accountManagerId===filterAM).length})
        </span>
        {PHASES.map(ph=>{ const cfg=PHASE_CFG[ph]; if(!counts[ph])return null; return (
          <span key={ph} onClick={()=>setPhase(phase===ph?"all":ph)} style={{cursor:"pointer",borderRadius:20,padding:"4px 12px",fontSize:11,fontWeight:600,background:phase===ph?cfg.bg:C.surface,border:`1px solid ${phase===ph?cfg.color:C.border}`,color:phase===ph?cfg.color:C.textMuted}}>
            {cfg.icon} {cfg.label} ({counts[ph]})
          </span>
        );})}
      </div>
      <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="🔍  Search PO, supplier or project…" style={{...IS,marginBottom:14,maxWidth:340}}/>
      {list.length===0?<div style={{textAlign:"center",padding:60,color:C.textMuted}}><div style={{fontSize:36,marginBottom:10}}>📋</div><div style={{fontWeight:600}}>No POs found</div></div>
        :<div style={{display:"flex",flexDirection:"column",gap:10}}>{list.map(po=><POCard key={po.id} po={po} ams={ams} products={products} onEdit={onEdit} onDelete={onDelete} onAdvance={onAdvance}/>)}</div>}
    </div>
  );
}

// ─── Summary Table ────────────────────────────────────────────────────────────
function SummaryTable({pos,ams}){
  return (
    <div style={{background:C.surface,border:`1px solid ${C.border}`,borderRadius:12,overflow:"hidden",marginTop:32}}>
      <div style={{padding:"12px 18px",borderBottom:`1px solid ${C.border}`,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
        <span style={{fontWeight:700,color:C.text,fontSize:13}}>📊 Full PO Summary</span>
        <span style={{fontSize:11,color:C.textMuted}}>{pos.length} purchase orders</span>
      </div>
      <div style={{overflowX:"auto"}}>
        <table style={{width:"100%",borderCollapse:"collapse",fontSize:12}}>
          <thead>
            <tr style={{background:C.surfaceHigh}}>
              {["PO #","Supplier","Project","Account Manager","Region","Phase","Contract Value","Net Sales","Collected","Outstanding","Est. Ship","Delivery","Status"].map(h=>(
                <th key={h} style={{padding:"8px 12px",textAlign:"left",fontSize:10,color:C.textMuted,fontWeight:700,letterSpacing:.5,whiteSpace:"nowrap",borderBottom:`1px solid ${C.border}`}}>{h.toUpperCase()}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {pos.map((po,i)=>{
              const am=ams.find(a=>a.id===po.accountManagerId);
              const reg=am?REGION_MAP[am.region]:null;
              const cfg=PHASE_CFG[po.phase];
              const tv=parseFloat(po.contractValue)||0;
              const collected=calcPaid(po);
              const outstanding=tv-collected;
              const ship=estShipDate(po);
              const isOverdue=po.deliveryDate&&daysFromNow(po.deliveryDate)<0&&po.phase!=="completed";
              const terms=po.paymentTerms||DEFAULT_TERMS();
              const paidCount=terms.filter(t=>po.paymentsPaid?.[t.id]).length;
              return (
                <tr key={po.id} style={{borderBottom:`1px solid ${C.border}`,background:i%2===0?"transparent":C.surfaceHigh+"55"}}>
                  <td style={{padding:"9px 12px",color:C.accent,fontWeight:700,whiteSpace:"nowrap"}}>{po.id}</td>
                  <td style={{padding:"9px 12px",color:C.text,fontWeight:600,whiteSpace:"nowrap"}}>{po.supplier}</td>
                  <td style={{padding:"9px 12px",color:C.textMuted,whiteSpace:"nowrap"}}>{po.project}</td>
                  <td style={{padding:"9px 12px",whiteSpace:"nowrap"}}>
                    {am?<div style={{display:"flex",alignItems:"center",gap:6}}><Avatar am={am} size={20}/><span style={{color:am.color,fontWeight:600}}>{am.name}</span></div>:<span style={{color:C.textDim}}>—</span>}
                  </td>
                  <td style={{padding:"9px 12px",whiteSpace:"nowrap"}}>
                    {reg?<span style={{color:reg.color,fontWeight:600,fontSize:11}}>{reg.label}</span>:<span style={{color:C.textDim}}>—</span>}
                  </td>
                  <td style={{padding:"9px 12px",whiteSpace:"nowrap"}}><PhaseBadge phase={po.phase}/></td>
                  <td style={{padding:"9px 12px",color:C.text,fontWeight:700,whiteSpace:"nowrap"}}>{fmtCur(tv,po.currency)}</td>
                  <td style={{padding:"9px 12px",whiteSpace:"nowrap"}}>
                    {DELIVERED_AND_BEYOND.includes(po.phase)
                      ? <span style={{color:C.teal,fontWeight:700}}>{fmtCur(tv,po.currency)}</span>
                      : <span style={{color:C.textDim,fontSize:11}}>—</span>}
                  </td>
                  <td style={{padding:"9px 12px",color:C.green,fontWeight:700,whiteSpace:"nowrap"}}>{fmtCur(collected,po.currency)}</td>
                  <td style={{padding:"9px 12px",color:outstanding>0?C.yellow:C.textDim,fontWeight:700,whiteSpace:"nowrap"}}>{fmtCur(outstanding,po.currency)}</td>
                  <td style={{padding:"9px 12px",color:C.textMuted,whiteSpace:"nowrap"}}>{fmt(ship)||"—"}</td>
                  <td style={{padding:"9px 12px",whiteSpace:"nowrap"}}>
                    <span style={{color:isOverdue?C.red:C.textMuted}}>{fmt(po.deliveryDate)||"—"}</span>
                    {isOverdue&&<span style={{fontSize:9,color:C.red,marginLeft:4}}>OVERDUE</span>}
                  </td>
                  <td style={{padding:"9px 12px",whiteSpace:"nowrap"}}>
                    <span style={{fontSize:10,color:paidCount===terms.length?C.green:paidCount>0?C.yellow:C.textDim,fontWeight:700}}>
                      {paidCount===terms.length?"✓ Fully Paid":`${paidCount}/${terms.length} paid`}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
          <tfoot>
            <tr style={{background:C.surfaceHigh,borderTop:`2px solid ${C.border}`}}>
              <td colSpan={6} style={{padding:"10px 12px",color:C.textMuted,fontWeight:700,fontSize:11}}>TOTALS ({pos.length} POs)</td>
              <td style={{padding:"10px 12px",color:C.text,fontWeight:800}}>{fmtCur(pos.reduce((s,p)=>s+(parseFloat(p.contractValue)||0),0))}</td>
              <td style={{padding:"10px 12px",color:C.teal,fontWeight:800}}>{fmtCur(calcNetSales(pos))}</td>
              <td style={{padding:"10px 12px",color:C.green,fontWeight:800}}>{fmtCur(pos.reduce((s,p)=>s+calcPaid(p),0))}</td>
              <td style={{padding:"10px 12px",color:C.yellow,fontWeight:800}}>{fmtCur(pos.reduce((s,p)=>s+(parseFloat(p.contractValue)||0)-calcPaid(p),0))}</td>
              <td colSpan={3}/>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}

function AdminDashboard({pos,ams,products,onEdit,onDelete,onAdvance}){
  const total=pos.reduce((s,p)=>s+(parseFloat(p.contractValue)||0),0);
  const collected=pos.reduce((s,p)=>s+calcPaid(p),0);
  const netSales=calcNetSales(pos);
  const overdue=pos.filter(p=>p.deliveryDate&&daysFromNow(p.deliveryDate)<0&&p.phase!=="completed").length;

  return (
    <div>
      {/* KPIs */}
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(150px,1fr))",gap:10,marginBottom:22}}>
        {[
          {label:"Total POs",     val:pos.length,                                          color:C.accent},
          {label:"Portfolio",     val:fmtCur(total),                                       color:C.purple},
          {label:"Net Sales",     val:fmtCur(netSales),                                   color:C.teal},
          {label:"Collected",     val:fmtCur(collected),                                   color:C.green},
          {label:"Outstanding",   val:fmtCur(total-collected),                             color:C.yellow},
          {label:"Overdue",       val:overdue,                                             color:overdue>0?C.red:C.textMuted},
        ].map(s=>(
          <div key={s.label} style={{background:C.surface,border:`1px solid ${C.border}`,borderTop:`3px solid ${s.color}`,borderRadius:10,padding:"12px 16px"}}>
            <div style={{fontSize:10,color:C.textMuted,fontWeight:700,letterSpacing:.5}}>{s.label.toUpperCase()}</div>
            <div style={{fontSize:22,fontWeight:800,color:s.color,marginTop:4,lineHeight:1}}>{s.val}</div>
            {s.label==="Net Sales"&&<div style={{fontSize:9,color:C.textMuted,marginTop:3}}>delivered &amp; beyond</div>}
          </div>
        ))}
      </div>

      {/* AM table grouped by region */}
      <div style={{background:C.surface,border:`1px solid ${C.border}`,borderRadius:12,marginBottom:22,overflow:"hidden"}}>
        <div style={{padding:"12px 18px",borderBottom:`1px solid ${C.border}`,display:"flex",justifyContent:"space-between"}}>
          <span style={{fontWeight:700,color:C.text,fontSize:13}}>Account Managers by Region</span>
          <span style={{fontSize:11,color:C.textMuted}}>{ams.length} managers</span>
        </div>
        {REGIONS.map(r=>{
          const regionAMs=ams.filter(a=>a.region===r.id);
          if(!regionAMs.length)return null;
          return (
            <div key={r.id}>
              <div style={{padding:"6px 18px",background:r.color+"12",borderBottom:`1px solid ${C.border}`,display:"flex",alignItems:"center",gap:6}}>
                <span style={{width:7,height:7,borderRadius:"50%",background:r.color,display:"inline-block"}}/>
                <span style={{fontSize:10,fontWeight:800,color:r.color,letterSpacing:.8}}>{r.label.toUpperCase()}</span>
              </div>
              {regionAMs.map(am=>{
                const amPos=pos.filter(p=>p.accountManagerId===am.id);
                const amVal=amPos.reduce((s,p)=>s+(parseFloat(p.contractValue)||0),0);
                const amColl=amPos.reduce((s,p)=>s+calcPaid(p),0);
                const amNet=calcNetSales(amPos);
                const collPct=amVal?Math.round(amColl/amVal*100):0;
                return (
                  <div key={am.id} style={{display:"grid",gridTemplateColumns:"190px 1fr 120px 110px 110px 60px 60px",padding:"9px 18px",borderBottom:`1px solid ${C.border}`,alignItems:"center",gap:12}}>
                    <div style={{display:"flex",alignItems:"center",gap:8}}>
                      <Avatar am={am} size={26}/>
                      <div><div style={{fontSize:12,fontWeight:700,color:C.text}}>{am.name}</div><div style={{fontSize:10,color:C.textMuted}}>{am.email}</div></div>
                    </div>
                    <div>
                      <div style={{display:"flex",justifyContent:"space-between",fontSize:10,color:C.textMuted,marginBottom:3}}><span>Collection</span><span style={{color:C.green}}>{collPct}%</span></div>
                      <div style={{background:C.surfaceHigh,borderRadius:4,height:5,overflow:"hidden"}}><div style={{height:"100%",borderRadius:4,background:am.color,width:`${collPct}%`,transition:"width .4s"}}/></div>
                    </div>
                    <div><div style={{fontSize:10,color:C.textMuted}}>Portfolio</div><div style={{fontSize:13,fontWeight:700,color:C.text}}>{fmtCur(amVal)}</div></div>
                    <div><div style={{fontSize:10,color:C.textMuted}}>Net Sales</div><div style={{fontSize:13,fontWeight:700,color:C.teal}}>{fmtCur(amNet)}</div></div>
                    <div><div style={{fontSize:10,color:C.textMuted}}>Collected</div><div style={{fontSize:13,fontWeight:700,color:C.green}}>{fmtCur(amColl)}</div></div>
                    <div><div style={{fontSize:10,color:C.textMuted}}>POs</div><div style={{fontSize:13,fontWeight:700,color:C.text}}>{amPos.length}</div></div>
                    <div><div style={{fontSize:10,color:C.textMuted}}>In Prod.</div><div style={{fontSize:13,fontWeight:700,color:amPos.filter(p=>p.phase==="production").length>0?C.yellow:C.textDim}}>{amPos.filter(p=>p.phase==="production").length}</div></div>
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>

      {/* PO list */}
      <div style={{fontWeight:700,color:C.text,fontSize:14,marginBottom:14}}>All Purchase Orders</div>
      <POList pos={pos} ams={ams} products={products} onEdit={onEdit} onDelete={onDelete} onAdvance={onAdvance}/>

      {/* Summary table */}
      <SummaryTable pos={pos} ams={ams}/>
    </div>
  );
}

// ─── AM Dashboard ─────────────────────────────────────────────────────────────
function AMDashboard({am,pos,ams,products,onEdit,onDelete,onAdvance}){
  const myPos=pos.filter(p=>p.accountManagerId===am.id);
  const total=myPos.reduce((s,p)=>s+(parseFloat(p.contractValue)||0),0);
  const collected=myPos.reduce((s,p)=>s+calcPaid(p),0);
  const netSales=calcNetSales(myPos);
  const overdue=myPos.filter(p=>p.deliveryDate&&daysFromNow(p.deliveryDate)<0&&p.phase!=="completed").length;
  const reg=REGION_MAP[am.region];

  return (
    <div>
      <div style={{display:"flex",alignItems:"center",gap:16,background:C.surface,border:`1px solid ${am.color}44`,borderLeft:`4px solid ${am.color}`,borderRadius:12,padding:"16px 20px",marginBottom:20}}>
        <Avatar am={am} size={48}/>
        <div>
          <div style={{fontSize:18,fontWeight:800,color:C.text}}>{am.name}</div>
          <div style={{fontSize:12,marginTop:2,display:"flex",gap:10}}>
            <span style={{color:C.textMuted}}>{am.email}</span>
            {reg&&<span style={{color:reg.color,fontWeight:700}}>● {reg.label}</span>}
          </div>
        </div>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(140px,1fr))",gap:10,marginBottom:22}}>
        {[
          {label:"My POs",       val:myPos.length,                                       color:am.color},
          {label:"Portfolio",    val:fmtCur(total),                                      color:C.purple},
          {label:"Net Sales",    val:fmtCur(netSales),                                  color:C.teal,   sub:"delivered & beyond"},
          {label:"Collected",    val:fmtCur(collected),                                  color:C.green},
          {label:"Outstanding",  val:fmtCur(total-collected),                            color:C.yellow},
          {label:"Overdue",      val:overdue,                                            color:overdue>0?C.red:C.textMuted},
        ].map(s=>(
          <div key={s.label} style={{background:C.surface,border:`1px solid ${C.border}`,borderTop:`3px solid ${s.color}`,borderRadius:10,padding:"12px 16px"}}>
            <div style={{fontSize:10,color:C.textMuted,fontWeight:700,letterSpacing:.5}}>{s.label.toUpperCase()}</div>
            <div style={{fontSize:20,fontWeight:800,color:s.color,marginTop:4,lineHeight:1}}>{s.val}</div>
            {s.sub&&<div style={{fontSize:9,color:C.textMuted,marginTop:3}}>{s.sub}</div>}
          </div>
        ))}
      </div>
      <POList pos={pos} ams={ams} products={products} onEdit={onEdit} onDelete={onDelete} onAdvance={onAdvance} filterAM={am.id}/>
      <SummaryTable pos={myPos} ams={ams}/>
    </div>
  );
}

// ─── App Root ─────────────────────────────────────────────────────────────────
export default function App(){
  const [pos,setPos]=useState(SEED_POS);
  const [products,setProducts]=useState(SEED_PRODUCTS);
  const [ams,setAms]=useState(SEED_AMS);
  const [view,setView]=useState("admin");
  const [modal,setModal]=useState(null);
  const [editPO,setEditPO]=useState(null);
  const [pwGate,setPwGate]=useState(null);     // am object awaiting password
  const [unlockedAMs,setUnlockedAMs]=useState(new Set()); // ids already unlocked this session

  // Persist
  useEffect(()=>{
    try{
      const d=JSON.parse(localStorage.getItem("po-v4")||"null");
      if(d?.pos)setPos(d.pos);
      if(d?.products)setProducts(d.products);
      if(d?.ams)setAms(d.ams);
    }catch{}
  },[]);
  useEffect(()=>{
    localStorage.setItem("po-v4",JSON.stringify({pos,products,ams}));
  },[pos,products,ams]);

  const saveAMs=list=>{setAms(list);setModal(null);};
  const saveProds=list=>{setProducts(list);setModal(null);};
  const addOrEditPO=form=>{
    setPos(prev=>{ const i=prev.findIndex(p=>p.id===form.id); return i>=0?prev.map((p,j)=>j===i?form:p):[...prev,form]; });
    setModal(null);setEditPO(null);
  };
  const deletePO=id=>{if(confirm("Delete this PO?"))setPos(p=>p.filter(po=>po.id!==id));};
  const advancePO=po=>{const i=PHASES.indexOf(po.phase);if(i<PHASES.length-1)setPos(prev=>prev.map(p=>p.id===po.id?{...p,phase:PHASES[i+1]}:p));};
  const openEdit=po=>{setEditPO(po);setModal("po-edit");};
  const openAdd=()=>{setEditPO(null);setModal("po-add");};

  const handleAMClick=(am)=>{
    if(unlockedAMs.has(am.id)){setView(`am:${am.id}`);return;}
    if(!am.password){setView(`am:${am.id}`);setUnlockedAMs(s=>new Set([...s,am.id]));return;}
    setPwGate(am);
  };

  const viewAM=view.startsWith("am:")?ams.find(a=>a.id===view.split(":")[1]):null;

  return (
    <div style={{minHeight:"100vh",background:C.bg,color:C.text,fontFamily:"'Inter',system-ui,sans-serif",display:"flex"}}>

      {/* Password gate overlay */}
      {pwGate&&(
        <PasswordGate am={pwGate}
          onUnlock={()=>{setUnlockedAMs(s=>new Set([...s,pwGate.id]));setView(`am:${pwGate.id}`);setPwGate(null);}}
          onCancel={()=>setPwGate(null)}/>
      )}

      {/* Sidebar */}
      <div style={{width:215,flexShrink:0,background:C.surface,borderRight:`1px solid ${C.border}`,display:"flex",flexDirection:"column",position:"sticky",top:0,height:"100vh",overflowY:"auto"}}>
        <div style={{padding:"18px 16px 12px",borderBottom:`1px solid ${C.border}`}}>
          <div style={{fontSize:14,fontWeight:800,color:C.text}}><span style={{color:C.accent}}>⬡</span> PO Tracker</div>
          <div style={{fontSize:10,color:C.textMuted,marginTop:2}}>Procurement Lifecycle</div>
        </div>
        <div style={{padding:"10px 8px",flex:1}}>
          <div style={{fontSize:9,color:C.textDim,fontWeight:700,letterSpacing:1,padding:"6px 8px 4px"}}>ADMIN</div>
          <NavItem label="📊 All Projects" active={view==="admin"} onClick={()=>setView("admin")}/>

          {/* AMs grouped by region */}
          {REGIONS.map(r=>{
            const regionAMs=ams.filter(a=>a.region===r.id);
            if(!regionAMs.length)return null;
            return (
              <div key={r.id}>
                <div style={{fontSize:9,color:r.color,fontWeight:700,letterSpacing:1,padding:"12px 8px 4px",display:"flex",alignItems:"center",gap:5}}>
                  <span style={{width:5,height:5,borderRadius:"50%",background:r.color,display:"inline-block"}}/>
                  {r.label.toUpperCase()}
                </div>
                {regionAMs.map(am=>{
                  const n=pos.filter(p=>p.accountManagerId===am.id).length;
                  const locked=!unlockedAMs.has(am.id)&&!!am.password;
                  return (
                    <NavItem key={am.id} active={view===`am:${am.id}`} color={am.color}
                      onClick={()=>handleAMClick(am)}
                      label={<><Avatar am={am} size={18}/><span style={{flex:1}}>{am.name}</span><span style={{fontSize:10,color:locked?C.yellow:C.textDim}}>{locked?"🔒":n}</span></>}/>
                  );
                })}
              </div>
            );
          })}
        </div>
        <div style={{padding:"10px 8px",borderTop:`1px solid ${C.border}`}}>
          <NavItem label="📦 Products" onClick={()=>setModal("products")}/>
          <NavItem label="👥 Manage Team" onClick={()=>setModal("ams")}/>
        </div>
      </div>

      {/* Main content */}
      <div style={{flex:1,overflowX:"hidden"}}>
        <div style={{background:C.surface,borderBottom:`1px solid ${C.border}`,padding:"13px 24px",position:"sticky",top:0,zIndex:50,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
          <div>
            <div style={{fontSize:15,fontWeight:800,color:C.text}}>{viewAM?viewAM.name:"All Projects"}</div>
            <div style={{fontSize:11,color:C.textMuted}}>
              {viewAM?`${pos.filter(p=>p.accountManagerId===viewAM.id).length} POs · ${REGION_MAP[viewAM.region]?.label||""}`:`${pos.length} POs · ${ams.length} managers`}
            </div>
          </div>
          {/* New PO only visible in AM view */}
          {viewAM&&(
            <button onClick={openAdd} style={{background:C.accent,border:"none",color:"#fff",padding:"8px 18px",borderRadius:8,cursor:"pointer",fontSize:13,fontWeight:700,boxShadow:`0 4px 14px ${C.accent}44`}}>＋ New PO</button>
          )}
        </div>
        <div style={{padding:"22px 24px",maxWidth:1100,margin:"0 auto"}}>
          {view==="admin"&&<AdminDashboard pos={pos} ams={ams} products={products} onEdit={openEdit} onDelete={deletePO} onAdvance={advancePO}/>}
          {viewAM&&<AMDashboard am={viewAM} pos={pos} ams={ams} products={products} onEdit={openEdit} onDelete={deletePO} onAdvance={advancePO}/>}
        </div>
      </div>

      {/* Modals */}
      {(modal==="po-add"||modal==="po-edit")&&(
        <Modal title={modal==="po-edit"?`Edit — ${editPO?.id}`:"New Purchase Order"} wide onClose={()=>{setModal(null);setEditPO(null);}}>
          <POForm initial={editPO} products={products} ams={ams} presetAmId={editPO?undefined:viewAM?.id} onSave={addOrEditPO} onClose={()=>{setModal(null);setEditPO(null);}}/>
        </Modal>
      )}
      {modal==="products"&&(
        <Modal title="📦 Product Catalogue" wide onClose={()=>setModal(null)}>
          <ProductLibraryModal products={products} onSave={saveProds} onClose={()=>setModal(null)}/>
        </Modal>
      )}
      {modal==="ams"&&(
        <Modal title="👥 Sales Team & Regions" wide onClose={()=>setModal(null)}>
          <AMAdminModal ams={ams} onSave={saveAMs} onClose={()=>setModal(null)}/>
        </Modal>
      )}
    </div>
  );
}
