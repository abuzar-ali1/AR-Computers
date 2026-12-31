import { useState } from "react";
import { ArrowLeft, ArrowRight, BookOpen, BriefcaseBusiness, Clapperboard, Gamepad2, Laptop, PcCase, TicketPercent } from "lucide-react";
import { rupees } from "./catalog";
import { LeadForm } from "./leads";
import { offer, services, type Service } from "./settings";

function Review({ message, edit, repair = false, claim = false }: { message: string; edit: () => void; repair?: boolean; claim?: boolean }) {
  return (
    <div className="request"><LeadForm kind={repair ? "Repair" : "Build"} message={message} claim={claim} label={repair ? "Request repair visit" : "Get my build quote"}>
      <button className="minor" onClick={edit}><ArrowLeft size={16} /> Edit details</button>
      <h3>{repair ? "Confirm your request" : "Your PC brief"}</h3>
      {claim && <div className="applied"><TicketPercent size={21} /><span><b>{offer.code} · Offer attached</b>{offer.description}</span></div>}
      <div className="summary">{message}</div>
    </LeadForm></div>
  );
}

const uses = [
  { name: "Gaming", icon: Gamepad2 },
  { name: "Editing", icon: Clapperboard },
  { name: "Office", icon: BriefcaseBusiness },
  { name: "Study", icon: BookOpen },
];

export function Builder({ initial = "Gaming" }: { initial?: string }) {
  const [step, setStep] = useState(1);
  const [purpose, setPurpose] = useState(initial);
  const [budget, setBudget] = useState(200000);
  const [processor, setProcessor] = useState("No preference");
  const [ram, setRam] = useState("16 GB");
  const [storage, setStorage] = useState("1 TB SSD");
  const [notes, setNotes] = useState("");

  const message = [
    "Hello AR Computers, I’d like a custom PC quote.",
    "Use — " + purpose,
    "Budget — " + rupees(budget),
    "Processor — " + processor,
    "Memory — " + ram,
    "Storage — " + storage,
    "Graphics — " + (purpose === "Gaming" ? "Prioritize a dedicated GPU within budget" : purpose === "Editing" ? "Check GPU support for editing software" : "Integrated graphics preferred"),
    "Please include a compatible motherboard, power supply, case and cooling.",
    notes.trim(),
  ].filter(Boolean).join("\n");

  return (
    <div className="request">
      <div className="steps">
        <span className="eyebrow">Step {step} of 3</span>
        <div>{[1, 2, 3].map(i => <span key={i} className={step >= i ? "filled" : ""} />)}</div>
      </div>
      {step === 1 && (
        <>
          <h3>What will you use it for?</h3>
          <div className="choices">
            {uses.map(({ name, icon: Icon }) => (
              <button key={name} aria-pressed={purpose === name} onClick={() => setPurpose(name)}>
                <Icon /> {name}
              </button>
            ))}
          </div>
          <label className="budget">Your budget
            <strong>{rupees(budget)}</strong>
            <input type="range" min={50000} max={1000000} step={10000}
              value={budget} aria-valuetext={rupees(budget)} onChange={event => setBudget(Number(event.target.value))} />
          </label>
          <button className="btn primary" onClick={() => setStep(2)}>Choose parts <ArrowRight size={18} /></button>
        </>
      )}
      {step === 2 && (
        <>
          <button className="minor" onClick={() => setStep(1)}><ArrowLeft size={16} /> {purpose} · {rupees(budget)}</button>
          <h3>Choose your preferences</h3>
          <label>Processor
            <select value={processor} onChange={event => setProcessor(event.target.value)}>
              <option>No preference</option><option>AMD Ryzen</option><option>Intel Core</option>
            </select>
          </label>
          <label>Memory
            <select value={ram} onChange={event => setRam(event.target.value)}>
              <option>8 GB</option><option>16 GB</option><option>32 GB</option><option>64 GB</option><option>Recommend for me</option>
            </select>
          </label>
          <label>Storage
            <select value={storage} onChange={event => setStorage(event.target.value)}>
              <option>512 GB SSD</option><option>1 TB SSD</option><option>2 TB SSD</option><option>Recommend for me</option>
            </select>
          </label>
          <label>Additional details (optional)
            <textarea maxLength={1000} rows={3} value={notes} onChange={event => setNotes(event.target.value)} placeholder="Games, software, graphics card, or parts you already own…" />
          </label>
          <button className="btn primary" onClick={() => setStep(3)}>Review build <ArrowRight size={18} /></button>
        </>
      )}
      {step === 3 && <Review message={message} edit={() => setStep(2)} />}
    </div>
  );
}

export function RepairForm({ issue: initialIssue, claim = false }: { issue?: Service; claim?: boolean }) {
  const [device, setDevice] = useState("Laptop");
  const [model, setModel] = useState("");
  const [issue, setIssue] = useState<Service>(initialIssue ?? "Won’t power on");
  const [notes, setNotes] = useState("");
  const [first, setFirst] = useState(claim);
  const [date, setDate] = useState("");
  const [review, setReview] = useState(false);
  const today = new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Karachi" });
  const message = [
    "Hello AR Computers, I’d like to request a repair visit.",
    "Device — " + [device, model.trim()].filter(Boolean).join(", "),
    "Issue — " + issue, notes.trim(),
    date && "Preferred day — " + date,
    first && "First repair · " + offer.code + " · 10% off labour only",
    "Please confirm availability.",
  ].filter(Boolean).join("\n");

  if (review) return <Review message={message} edit={() => setReview(false)} repair claim={first} />;
  return (
    <form className="request" onSubmit={event => {
      event.preventDefault();
      setReview(true);
      event.currentTarget.closest("dialog")?.scrollTo({top:0});
    }}>
      <label className="claim-choice">
        <input type="checkbox" checked={first} onChange={event=>setFirst(event.target.checked)} />
        <span><strong>My first repair at AR Computers</strong>Apply 10% off labour. Parts excluded.</span>
        <TicketPercent size={21}/>
      </label>
      <h3>Which device needs help?</h3>
      <div className="choices">
        <button type="button" aria-pressed={device === "Laptop"} onClick={() => setDevice("Laptop")}><Laptop /> Laptop</button>
        <button type="button" aria-pressed={device === "Desktop"} onClick={() => setDevice("Desktop")}><PcCase /> Desktop</button>
      </div>
      <label>Device model (optional)
        <input maxLength={90} value={model} onChange={event => setModel(event.target.value)} placeholder="Brand and model" />
      </label>
      <label>What’s wrong?
        <select value={issue} onChange={event => setIssue(event.target.value as Service)}>
          {services.map(value=><option key={value}>{value}</option>)}
        </select>
      </label>
      <label>Details {issue !== "Something else" && "(optional)"}
        <textarea value={notes} maxLength={1000} required={issue === "Something else"} onChange={event => setNotes(event.target.value)} placeholder="What happens when you turn it on?" rows={3} />
      </label>
      <label>Preferred visit date (optional)
        <input type="date" min={today} value={date} onChange={event => setDate(event.target.value)} />
      </label>
      <button className="btn primary" type="submit">Review request <ArrowRight size={18} /></button>
      <small>The shop will confirm your visit and any discount before work begins.</small>
    </form>
  );
}
