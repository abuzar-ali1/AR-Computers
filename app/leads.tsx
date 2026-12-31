"use client";
import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { ArrowRight, Check, CircleCheck, Copy, MessageCircle, Search, Star, TicketPercent } from "lucide-react";
import { phone, reviewTopics, type RequestKind } from "./settings";

async function post<T>(path: string, fields: object): Promise<T> {
  const response = await fetch("/api/" + path, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(fields),
  });
  const data = await response.json().catch(() => null);
  if (!response.ok || !data) throw new Error(data?.error || "The shop couldn’t save this request. Please try again.");
  return data;
}

function problem(error: unknown) {
  return error instanceof Error && !(error instanceof TypeError)
    ? error.message : "Couldn’t connect to the shop. Check your connection and try again.";
}

export function CopyButton({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = useState("");
  const [select, setSelect] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(value);
      setTimeout(() => setCopied(""), 2300);
    } catch {
      setSelect(true);
    }
  }
  return (
    <>
      <button type="button" onClick={copy} aria-live="polite" className="copy-btn">
        {copied === value ? <><Check size={16}/>Copied</> : <><Copy size={16}/>{label}</>}
      </button>
      {select && <textarea readOnly value={value} onFocus={e=>e.target.select()} aria-label="Select and copy" />}
    </>
  );
}

export function OfferLabel() {
  return <span className="offer-label"><TicketPercent size={16} /> First repair offer</span>;
}

type LeadProps = { kind: RequestKind; message: string; claim?: boolean; label?: string; children?: ReactNode };

export function LeadForm({ kind, message, claim = false, label, children }: LeadProps) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [receipt, setReceipt] = useState<{ ref: string; message: string }>();
  const validMessage = Boolean(message.trim());
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy || !validMessage) return;
    const form = new FormData(e.currentTarget);
    setBusy(true);
    setError("");
    try {
      const result = await post<{ ref: string }>("requests", {
        kind, message, claim, name: form.get("name"), phone: form.get("phone"),
        consent: form.has("consent"), website: form.get("website"),
      });
      setReceipt({ref: result.ref, message});
      try { localStorage.setItem("ar.last-reference", result.ref); } catch { /* Copy still works. */ }
      window.dispatchEvent(new CustomEvent("ar:request", {detail: result.ref}));
    } catch (err) {
      setError(problem(err));
    } finally { setBusy(false); }
  }
  if (receipt) return (
    <div className="receipt" role="status" ref={node => { if (node) node.scrollIntoView({ block: "nearest" }); }}>
      <CircleCheck size={33} />
      <h3>Request received</h3>
      <p>{claim ? "Your first-repair offer is attached. The shop will confirm eligibility and the visit." : "The shop has your details. Keep this reference to check progress."}</p>
      <strong>{receipt.ref}</strong>
      <CopyButton label="Copy reference" value={receipt.ref}/>
      <Link href="/repairs#track" onClick={e=>e.currentTarget.closest("dialog")?.dispatchEvent(new Event("cancel"))}>Track this request <ArrowRight size={16}/></Link>
      <details><summary>View submitted details</summary><p>{receipt.message}</p></details>
    </div>
  );
  return (<>
    {children}
    <form className="request lead-form" onSubmit={submit}>
      <label>Your name<input name="name" autoComplete="name" maxLength={70} required placeholder="Full name" pattern=".*\S.*" /></label>
      <label>Phone or WhatsApp number
        <input name="phone" type="tel" autoComplete="tel" placeholder="03XX XXXXXXX" minLength={10} maxLength={30} required />
      </label>
      <input type="hidden" name="website" value="" readOnly />
      <label className="opt-in"><input type="checkbox" name="consent" required /> I agree to be contacted about this request.</label>
      {error && <p role="alert" className="form-error">{error}</p>}
      <button type="submit" disabled={busy || !validMessage} className="btn primary">
        {busy ? "Submitting…" : (label || "Request a quote")} <ArrowRight size={17}/>
      </button>
      {validMessage && (
        <div className="other-actions">
          <CopyButton value={message} label="Copy details"/>
          <a href={"https://wa.me/" + phone + "?text=" + encodeURIComponent(message)} target="_blank" rel="noreferrer">
            <MessageCircle size={16}/>{phone ? "WhatsApp shop" : "Share via WhatsApp"}
          </a>
        </div>
      )}
      {!phone && validMessage && <small>WhatsApp opens your contact picker. Use the form to reach the shop directly.</small>}
    </form>
  </>);
}

export function Contact() {
  const [message, setMessage] = useState("");
  return (
    <div className="request"><LeadForm kind="Enquiry" message={message} label="Send enquiry">
      <h3>How can we help?</h3>
      <p>Ask about a model, a part you need or a repair.</p>
      <label>Your message
        <textarea rows={4} maxLength={1200} value={message} onChange={event => setMessage(event.target.value)} placeholder="I’m looking for…" />
      </label>
    </LeadForm></div>
  );
}

type Tracking = { ref: string; status: string; kind: string; promo: string; updated: number };

export function TrackRequest() {
  const [result, setResult] = useState<Tracking>();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const reference = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const field = reference.current;
    if (!field) return;
    try { field.value ||= localStorage.getItem("ar.last-reference") || ""; } catch { /* Manual lookup is available. */ }
    function update(event: Event) {
      if (!reference.current) return;
      reference.current.value = (event as CustomEvent<string>).detail;
      setResult(undefined);
      setError("");
    }
    window.addEventListener("ar:request", update);
    return () => window.removeEventListener("ar:request", update);
  }, []);
  async function track(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setError("");
    setBusy(true);
    setResult(undefined);
    try {
      setResult(await post<Tracking>("requests", { action: "track", ref: form.get("ref"), phone: form.get("phone") }));
    } catch (err) { setError(problem(err)); } finally { setBusy(false); }
  }
  return (
    <form className="request" onSubmit={track} onChange={() => { setError(""); setResult(undefined); }}>
      <p>Use the reference and phone number from your request.</p>
      <label>Reference
        <input name="ref" placeholder="AR-…" maxLength={25} required autoCapitalize="characters" ref={reference}/>
      </label>
      <label>Phone number<input type="tel" name="phone" autoComplete="tel" placeholder="03XX XXXXXXX" maxLength={30} required /></label>
      <button className="btn dark" disabled={busy}><Search size={17}/>{busy ? "Checking…" : "Check status"}</button>
      {error && <p role="alert" className="form-error">{error}</p>}
      {result && <div role="status" className="tracking-result">
        <small>{result.kind} • {result.ref}</small>
        <h3>{result.status}</h3>
        {result.promo && <p>{result.promo} · First-repair offer requested</p>}
        <small>Updated {new Date(result.updated).toLocaleString("en-GB",{ timeZone:"Asia/Karachi", dateStyle:"medium", timeStyle:"short" })} PKT</small>
      </div>}
    </form>
  );
}

export function ReviewForm() {
  const [rating, setRating] = useState(0);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fields = new FormData(e.currentTarget);
    setBusy(true);
    try {
      await post("reviews", { rating, name: fields.get("name"), topic: fields.get("topic"), comment: fields.get("comment"), consent: fields.has("consent") });
      setDone(true);
    } catch (err) { setError(problem(err)); } finally { setBusy(false); }
  }
  if (done) return <div className="receipt" role="status"><CircleCheck/><h3>Thanks for your review.</h3><p>The shop will review it before it appears on the homepage.</p></div>;
  return (
    <form className="request" onSubmit={submit}>
      <h3>How was your visit?</h3>
      <div className="rate" role="group" aria-label="Star rating">
        {[1,2,3,4,5].map(n => <button key={n} type="button" aria-label={n + " stars"} aria-pressed={n === rating} onClick={() => setRating(n)}>
          <Star size={28} fill={n <= rating ? "currentColor" : "transparent"} />
        </button>)}
      </div>
      <label>Display name or initials<input name="name" maxLength={40} required /></label>
      <label>Service<select name="topic">{reviewTopics.map(topic => <option key={topic}>{topic}</option>)}</select></label>
      <label>Your review<textarea name="comment" placeholder="Please leave out phone numbers and personal details." required maxLength={500} minLength={10} rows={5} /></label>
      <label className="opt-in"><input type="checkbox" name="consent" required /> AR Computers can publish this review with my display name.</label>
      {error && <p className="form-error" role="alert">{error}</p>}
      <button className="btn primary" disabled={!rating || busy}>{busy ? "Submitting…" : "Submit review"} <ArrowRight size={17}/></button>
    </form>
  );
}
