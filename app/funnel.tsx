"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  ArrowLeft, ArrowRight, ArrowUpRight, CircleHelp, Fan, Gauge, Keyboard, ListChecks,
  Monitor, Plus, Power, Quote, ReceiptText, Star, TicketPercent, Wrench,
} from "lucide-react";
import { imageUrl, rupees, type Open } from "./catalog";
import { exampleReviews, offer, services, type CustomerReview } from "./settings";
import { OfferLabel, TrackRequest } from "./leads";

type Actions = { open: Open };

export function OfferSteps({ open }: Actions) {
  return (
    <section className="offer-steps" aria-label="How the repair offer works">
      <div className="wrap">
        <button onClick={() => open({name:"repair",claim:true})}>
          <Wrench/><span><b>Tell us what’s wrong</b><small>Choose your device and issue</small></span><ArrowUpRight/>
        </button>
        <button onClick={() => open({name:"track"})}>
          <ListChecks/><span><b>Track your request</b><small>Check progress with your reference</small></span><ArrowUpRight/>
        </button>
        <a href="#savings">
          <ReceiptText/><span><b>See what you’ll save</b><small>Calculate your labour discount</small></span><ArrowUpRight/>
        </a>
      </div>
    </section>
  );
}

const issueIcons = [Monitor, Power, Fan, Gauge, Keyboard, Wrench, CircleHelp];
export function Savings({ open }: Actions) {
  const [labour,setLabour] = useState(4000);
  const [parts,setParts] = useState(0);
  const discount = Math.round(labour * offer.percent) / 100;
  return (
    <section className="wrap saving-card" id="savings">
      <div className="saving-photo">
        <Image src={imageUrl("workshop")} alt="A technician servicing a PC motherboard" unoptimized fill />
        <div><OfferLabel/><h2>What will you save?</h2><p>Enter a labour charge and any parts cost to see how the discount works.</p></div>
      </div>
      <div className="calculator">
        <div className="calc-head"><h3>Repair savings</h3><span>Example estimate</span></div>
        <label className="calc-field">
          <span>Labour <small>PKR</small></span>
          <input type="number" min={0} max={1000000} step="1" inputMode="numeric" value={labour || ""} placeholder="0" onChange={event=>setLabour(Math.min(1000000,Math.max(0,Math.round(Number(event.target.value)))))} />
        </label>
        <label className="calc-field">
          <span>Parts <small>PKR</small></span>
          <input type="number" min={0} max={10000000} inputMode="numeric" value={parts || ""} placeholder="0" onChange={event=>setParts(Math.min(10000000,Math.max(0,Math.round(Number(event.target.value)))))} />
        </label>
        <div className="calc-sub"><TicketPercent size={18}/> First repair · 10% off labour <b>− {rupees(discount)}</b></div>
        <div className="calc-total" aria-live="polite"><span>Estimated total</span><b>{rupees(Math.round((labour + parts - discount) * 100) / 100)}</b></div>
        <button className="btn primary" onClick={()=>open({name:"repair",claim:true})}>Claim my offer <ArrowUpRight size={18}/></button>
        <small>Illustration only. Final charges depend on inspection.</small>
      </div>
    </section>
  );
}

export function Testimonials({ open }: Actions) {
  const [reviews,setReviews] = useState<CustomerReview[]>([]);
  const [start,setStart] = useState(0);
  const swipe = useRef({x:0,y:0});
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/reviews",{signal:controller.signal,cache:"no-store"})
      .then(res=>res.ok ? res.json() : null)
      .then(data=>{if(data?.reviews?.length) {setReviews(data.reviews); setStart(0);}})
      .catch(()=>{ /* Offline previews keep their explicit example labels. */ });
    return () => controller.abort();
  },[]);
  const sample = !reviews.length;
  const items = sample ? exampleReviews : reviews;
  const move = (n:number) => setStart(index => (index + n + items.length) % items.length);
  const cards = items.slice(start).concat(items.slice(0,start)).slice(0,3);
  return (
    <section className="wrap testimonials" id="reviews">
      <div className="section-head">
        <h2>Customer reviews</h2>
        {items.length > 1 && <div className="review-arrows">
          <button onClick={()=>move(-1)} aria-label="Previous review"><ArrowLeft/></button>
          <button onClick={()=>move(1)} aria-label="Next review"><ArrowRight/></button>
        </div>}
      </div>
      <div className="review-row" aria-live="polite" aria-atomic="true"
        onTouchStart={e=>{swipe.current={x:e.touches[0].clientX,y:e.touches[0].clientY};}}
        onTouchEnd={e=>{
          const dx=e.changedTouches[0].clientX-swipe.current.x;
          const dy=e.changedTouches[0].clientY-swipe.current.y;
          if(Math.abs(dx)>55 && Math.abs(dx)>Math.abs(dy)*1.5) move(dx>0?-1:1);
        }}>
        {cards.map((item,i)=>(
          <article key={start+"-"+i} className="review-card">
            <div className="review-top"><div aria-label={item.rating + " out of 5 stars"}>{Array.from({length:item.rating},(_,j)=><Star key={j} size={16} fill="currentColor"/>)}</div><Quote size={23}/></div>
            <blockquote>“{item.comment}”</blockquote>
            <div className="review-author"><span aria-hidden="true">{item.name.split(" ").slice(0,2).map(s=>s[0]).join("").toUpperCase()}</span>
              <div><b>{item.name}</b><small>{item.topic}</small></div>
              {sample && <small className="sample">Example</small>}
            </div>
          </article>
        ))}
      </div>
      <div className="review-bottom">
        <div>{sample ? "Sample testimonials for this preview." : "Visited AR Computers?"} <button className="under-link" onClick={()=>open({name:"review"})}>Write a review</button></div>
        <button className="text-cta" onClick={()=>open({name:"repair",claim:true})}>Claim your repair offer <ArrowUpRight size={18}/></button>
      </div>
    </section>
  );
}

const questions = [
  ["How do I claim 10% off my first repair?", "Choose Claim 10% off and leave the first-repair box checked. Your request will include code ARFIX10. The shop will check eligibility before applying 10% off the labour charge. Parts are billed separately."],
  ["Can I find out the price before buying?", "Add the items you’re interested in to your quote list, then send it with your contact details. Ask for exact models, current prices and availability before deciding."],
  ["Is my repair appointment confirmed when I submit?", "Your preferred day is a request. Wait for confirmation from the shop before travelling. Keep the reference to check your request status."],
  ["Can I bring my existing PC for an upgrade?", "Yes. Select Upgrade or cleaning in the repair form and include your current parts and what you want to improve. You can also ask for a quote for specific components."],
  ["Where can I find the shop?", "AR Computers is in Hafeez Center, Gulberg, Lahore. Get directions to the centre below and confirm the shop number and floor with the team before your visit."],
];

export function Questions({open}: Actions) {
  return (
    <section className="wrap questions" id="faq">
      <div><h2>Common questions</h2><button className="text-cta" onClick={()=>open({name:"contact"})}>Ask the shop <ArrowUpRight size={18}/></button></div>
      <div>{questions.map(([title,answer])=>(
        <details key={title}><summary>{title}<Plus size={18}/></summary><p>{answer}</p></details>
      ))}</div>
    </section>
  );
}

export function Repairs({open}: Actions) {
  return (
    <>
      <section className="repair-block service-cover">
        <div className="repair-art"><Image src={imageUrl("technician")} alt="PC cooler and processor repair" fill unoptimized preload /></div>
        <div className="wrap">
          <OfferLabel/>
          <h1>Repairs & upgrades</h1>
          <p>Get 10% off labour on your first laptop or desktop repair. Parts are excluded.</p>
          <div className="hero-actions"><button className="btn primary" onClick={()=>open({name:"repair",claim:true})}>Claim 10% off <ArrowUpRight size={17}/></button>
            <a className="btn outline" href="#track">Track request</a></div>
        </div>
      </section>
      <section className="wrap service-choices">
        <div className="section-head"><h2>What’s wrong?</h2></div>
        <div>{services.map((issue,i)=>{
          const Icon = issueIcons[i];
          return <button key={issue} onClick={()=>open({name:"repair",issue,claim:true})}><Icon/>{issue}<ArrowUpRight size={18}/></button>;
        })}</div>
      </section>
      <Savings open={open}/>
      <section className="wrap tracker" id="track"><div><h2>Track your request</h2><p>See the latest update for a repair, quote or custom build.</p></div><TrackRequest/></section>
      <Testimonials open={open}/>
    </>
  );
}
