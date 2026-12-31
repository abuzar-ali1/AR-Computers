import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  ArrowLeft, ArrowRight, ArrowUpRight, ChevronRight, Minus, Plus, Search, ShoppingBag, Trash2, X,
} from "lucide-react";
import { catalog, imageUrl, matchProducts, type Bag, type Item, type ItemId, type Open, type Panel } from "./catalog";
import { Builder, RepairForm } from "./requests";
import { Contact, LeadForm, TrackRequest, ReviewForm } from "./leads";
import { phone } from "./settings";
import "./panels.css";

type Controls = { open: Open; close: () => void };
type Basket = {
  bag: Bag;
  changeQuantity: (id: ItemId, change: number) => void;
};
type Props = Controls & Basket & { panel: Panel; add: (id: ItemId) => void };

const headings = {
  catalog: "Shop products",
  product: "Product details",
  bag: "Your quote",
  builder: "PC builder",
  repair: "Book a repair",
  contact: "Contact the shop",
  track: "Track a request",
  review: "Write a review",
  privacy: "Your details",
  navigation: "Menu",
};

export function SidePanel({ panel, open, close, add, bag, changeQuantity }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const element = ref.current!;
    element.showModal();
    return () => element.close();
  }, []);
  useEffect(() => {
    if (ref.current) {
      ref.current.scrollTop = 0;
      if (panel.name === "catalog" && panel.search) ref.current.querySelector("input")?.focus();
      else ref.current.querySelector<HTMLButtonElement>(".dismiss")?.focus({ preventScroll: true });
    }
  }, [panel]);

  return (
    <dialog className="drawer" aria-labelledby="drawer-title" ref={ref}
      onCancel={close} onClick={event => { if (event.target === ref.current) close(); }}>
      <div className="drawer-frame">
        <div className="drawer-bar">
          <h2 id="drawer-title">{headings[panel.name]}</h2>
          <button className="dismiss icon-btn" aria-label="Close panel" onClick={close}><X /></button>
        </div>
        <div className="drawer-body slide-in" key={panel.name}>
          {panel.name === "navigation" && <Navigation open={open} close={close} />}
          {panel.name === "product" && <Detail item={panel.item} open={open} add={add} />}
          {panel.name === "catalog" && <Catalog open={open} close={close} />}
          {panel.name === "builder" && <Builder />}
          {panel.name === "repair" && <RepairForm issue={panel.issue} claim={panel.claim} />}
          {panel.name === "contact" && <Contact />}
          {panel.name === "track" && <TrackRequest />}
          {panel.name === "review" && <ReviewForm />}
          {panel.name === "privacy" && <div className="request"><h3>Request information</h3><p>The store saves your name, number and request details to prepare quotes, arrange visits and update your status. The quote bag and your latest reference stay in this browser.</p><p>Only the display name, rating, service and text of approved reviews appear on this site. Do not include personal information in a review.</p><p>WhatsApp and Maps open external services. You choose whether to send a message.</p><button className="btn light" onClick={() => open({ name: "contact" })}>Ask about your details</button></div>}
          {panel.name === "bag" && <Quote open={open} bag={bag} changeQuantity={changeQuantity} />}
        </div>
      </div>
    </dialog>
  );
}

function Navigation({ open, close }: Controls) {
  return (
    <nav aria-label="Mobile navigation" className="drawer-nav">
      <Link href="/" onClick={close}>Home <ArrowUpRight /></Link>
      <Link href="/shop" onClick={close}>Shop <ChevronRight /></Link>
      <Link href="/pc-builder" onClick={close}>PC Builder <ChevronRight /></Link>
      <Link href="/repairs" onClick={close}>Repairs <ArrowUpRight /></Link>
      <Link href="/#reviews" onClick={close}>Reviews <ArrowUpRight /></Link>
      <a href="#visit" onClick={close}>Visit Us <ArrowUpRight /></a>
      <button onClick={() => open({ name: "track" })}>Track request <ChevronRight /></button>
      <button onClick={() => open({ name: "contact" })}>{phone ? "WhatsApp" : "Contact us"} <ChevronRight /></button>
    </nav>
  );
}

function Thumbnail({ item }: { item: Item }) {
  return <span className="thumbnail"><Image src={imageUrl(item.id)} alt="" fill unoptimized /></span>;
}

function Catalog({ open, close }: Controls) {
  const [query, setQuery] = useState("");
  const matches = matchProducts(query);
  return (
    <>
      <label className="search-box">
        <Search size={18} />
        <input type="search" value={query} aria-label="Search the shop" onChange={event => setQuery(event.target.value)} placeholder="Search laptops, keyboards, GPUs…" />
      </label>
      <Link className="catalog-go" href="/shop" onClick={close}>Explore the full shop <ArrowUpRight size={17}/></Link>
      <div className="result-list">
        {matches.map(item => (
          <button key={item.id} onClick={() => open({ name: "product", item })}>
            <Thumbnail item={item} />
            <span><small>{item.category}</small><strong>{item.title}</strong></span>
            <ChevronRight size={19} />
          </button>
        ))}
        {!matches.length && (
          <div className="empty-state">
            <h3>No products found</h3>
            <p>Try a different keyword or ask the shop about a specific model.</p>
            <button className="btn light" onClick={() => setQuery("")}>Clear search</button>
            <button className="under-link" onClick={() => open({ name: "contact" })}>Ask the shop</button>
          </div>
        )}
      </div>
    </>
  );
}

function Detail({ item, open, add }: { item: Item; open: Open; add: (id: ItemId) => void }) {
  return (
    <div className="product-detail">
      <button className="minor" onClick={() => open({ name: "catalog" })}><ArrowLeft size={16} /> All products</button>
      <div className="detail-image"><Image src={imageUrl(item.id)} fill unoptimized alt={item.title} /></div>
      <h3>{item.title}</h3>
      <p>{item.detail}</p>
      <ul>{item.options.map(option => <li key={option}>{option}</li>)}</ul>
      <button className="btn primary" onClick={() => add(item.id)}>Add to quote <Plus size={18} /></button>
      {item.category === "Desktop PCs" && <button className="btn light" onClick={() => open({ name: "builder" })}>Customize your PC <ArrowRight size={17} /></button>}
      <small>Illustrative photo. Confirm models, price and availability with the shop.</small>
    </div>
  );
}

function Quote({ open, bag, changeQuantity }: Basket & { open: Open }) {
  const selected = catalog.filter(item => bag[item.id]);
  if (!selected.length) return (
    <div className="empty-state">
      <ShoppingBag size={36} strokeWidth={1.4} />
      <h3>Your quote list is empty</h3>
      <p>Add products to request prices and availability together.</p>
      <button className="btn primary" onClick={() => open({ name: "catalog" })}>Shop products <ArrowRight size={18} /></button>
    </div>
  );
  const message = ["Hello AR Computers, could you confirm prices and availability for these items?", ...selected.map(item => bag[item.id] + " × " + item.title)].join("\n");
  return (
    <LeadForm kind="Product quote" message={message}>
      {selected.map(item => {
        const quantity = bag[item.id]!;
        return (
          <div className="quote-row" key={item.id}>
            <Thumbnail item={item} />
            <div>
              <strong>{item.title}</strong>
              <div className="quantities">
                <button aria-label={"Decrease " + item.title} onClick={() => changeQuantity(item.id, -1)}><Minus /></button>
                <span aria-live="polite">{quantity}</span>
                <button disabled={quantity === 99} aria-label={"Increase " + item.title} onClick={() => changeQuantity(item.id, 1)}><Plus /></button>
              </div>
            </div>
            <button className="icon-btn" aria-label={"Remove " + item.title} onClick={() => changeQuantity(item.id, -quantity)}><Trash2 size={17} /></button>
          </div>
        );
      })}
      <button className="minor" onClick={() => open({ name: "catalog" })}><Plus size={17} /> Add another product</button>
      <div className="quote-send"><h3>Get a price for this list</h3></div>
    </LeadForm>
  );
}
