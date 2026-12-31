"use client";

import { useState } from "react";
import { LogOut, RefreshCw } from "lucide-react";
import { stages, type CustomerReview, type Stage } from "../settings";
import { Brand } from "../storefront";
import "./staff.css";

type Inbox = {
  requests: {ref:string; kind:string; name:string; phone:string; status:Stage; created:number; promo:string; message:string}[];
  reviews: (CustomerReview & {id:string; state:string})[];
};

export default function Staff(){
  const [key,setKey] = useState("");
  const [data,setData] = useState<Inbox>();
  const [error,setError] = useState("");
  const [pending,busy] = useState(false);
  const [section,select] = useState<"requests"|"reviews">("requests");
  const [filter,setFilter] = useState("");
  const [stage,setStage] = useState("");
  async function load(body:object={action:"list"}) {
    if (pending) return;
    setError("");
    busy(true);
    try {
      const response = await fetch("/api/staff",{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+key.trim()},body:JSON.stringify(body)});
      const json = await response.json();
      if(!response.ok) setError(json.error); else setData(json);
    } catch {setError("Connection failed. Please try again.");} finally {busy(false);}
  }
  const requests = data?.requests.filter(row=>(!stage||stage===row.status)&&[row.name,row.phone,row.ref,row.kind,row.message].join(" ").toLowerCase().includes(filter.toLowerCase().trim()));
  return <main className="staff">
    <header><Brand/>{data&& <><button onClick={()=>load()} disabled={pending}><RefreshCw size={15}/> Refresh</button>
      <button onClick={()=>{setKey("");setData(undefined);setFilter("");setStage("");setError("");}} disabled={pending}><LogOut size={15}/> Lock</button></>}</header>
    <h1>Shop inbox</h1>
    {error && <p role="alert">{error}</p>}
    {!data ? <form onSubmit={e=>{e.preventDefault();load();}}>
      <label>Staff key<input type="password" required autoComplete="current-password" value={key} onChange={e=>setKey(e.target.value)}/></label>
      <button className="btn dark" disabled={pending}>Open inbox</button>
    </form> : <>
      <nav><button aria-pressed={section==="requests"} onClick={()=>select("requests")}>Requests ({data.requests.length})</button>
      <button aria-pressed={section==="reviews"} onClick={()=>select("reviews")}>Reviews ({data.reviews.filter(r=>r.state==="Pending").length} pending)</button></nav>
      {section==="requests"?<>
        <div className="staff-filter"><input type="search" aria-label="Search requests" placeholder="Search by reference, name, phone or service" value={filter} onChange={e=>setFilter(e.target.value)}/>
          <select aria-label="Filter by status" value={stage} onChange={e=>setStage(e.target.value)}><option value="">All statuses</option>{stages.map(s=><option key={s}>{s}</option>)}</select></div>
        {!requests?.length&&<p>No matching requests.</p>}
        {requests?.map(item=><article key={item.ref}>
          <div><small>{item.ref} · {new Date(item.created).toLocaleString("en-GB",{timeZone:"Asia/Karachi"})}</small>
          <h2>{item.name} · {item.kind}</h2>
          <a href={"tel:+"+item.phone}>+{item.phone}</a>
          {item.promo && <strong>{item.promo} · Verify first repair before discounting labour</strong>}
          <p>{item.message}</p></div>
          <select disabled={pending} aria-label={"Update "+item.ref} value={item.status} onChange={e=>load({action:"status",ref:item.ref,status:e.target.value})}>
            {stages.map(s=><option key={s}>{s}</option>)}</select>
        </article>)}
      </>:<>
        {!data.reviews.length && <p>No reviews submitted.</p>}
        {data.reviews.map(item=><article key={item.id}><div>
          <small>{item.state} · {item.topic} · {item.rating}/5</small><h2>{item.name}</h2><p>{item.comment}</p></div>
          <div>{["Published","Hidden"].map(state=><button key={state} disabled={pending||item.state===state} onClick={()=>load({action:"moderate",id:item.id,state})}>{state==="Published"?"Publish":"Hide"}</button>)}</div>
        </article>)}
      </>}
      <small>Showing the latest 250 entries per section. Times in Lahore.</small>
    </>}
  </main>
}
