"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { catalog, imageUrl, type Bag, type ItemId, type Panel } from "./catalog";
import { Header, Hero, Categories, Setup, BuildBanner, Footer } from "./storefront";
import { OfferSteps, Questions, Repairs, Savings, Testimonials } from "./funnel";
import { Builder } from "./requests";
import { ShopGrid } from "./shop-grid";
import { SidePanel } from "./side-panel";
import "./sales.css";

const storageKey = "ar-computers.quote.v1";

function loadBag(): Bag {
  try {
    const values = JSON.parse(localStorage.getItem(storageKey) ?? "{}");
    const valid: Bag = {};
    for (const { id } of catalog) {
      if (Number.isInteger(values?.[id]) && values[id] > 0 && values[id] <= 99) {
        valid[id] = values[id];
      }
    }
    return valid;
  } catch {
    return {};
  }
}

export function Store({active}:{active:"home"|"shop"|"repairs"|"builder"}) {
  const [panel,open] = useState<Panel | null>(null);
  const [bag,setBag] = useState<Bag>({});
  useEffect(() => {
    const refresh = () => setBag(loadBag());
    refresh();
    window.addEventListener("storage", refresh);
    window.addEventListener("pageshow",refresh);
    return () => {
      window.removeEventListener("storage", refresh);
      window.removeEventListener("pageshow", refresh);
    };
  }, []);

  function changeQuantity(id: ItemId, change: number) {
    const next = { ...bag, [id]: Math.max(0, Math.min(99, (bag[id] || 0) + change)) };
    setBag(next);
    try { localStorage.setItem(storageKey, JSON.stringify(next)); } catch { /* Use in-memory quantities. */ }
  }

  function add(id: ItemId) {
    changeQuantity(id, 1);
    open({ name: "bag" });
  }

  const count = Object.values(bag).reduce((sum, qty) => sum + qty, 0);
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <Header open={open} count={count} active={active} />
      <main id="main">
        {active==="home" && <>
          <Hero open={open} />
          <OfferSteps open={open}/>
          <Categories/>
          <Savings open={open}/>
          <Testimonials open={open}/>
          <Setup open={open} add={add} />
          <BuildBanner/>
        </>}
        {active==="shop" && <>
          <ShopGrid open={open} bag={bag} add={add}/>
          <Setup open={open} add={add} />
          <BuildBanner/>
        </>}
        {active==="builder" && <>
          <section className="wrap builder-page">
            <div className="builder-art">
              <Image src={imageUrl("parts")} alt="Custom PC components arranged for assembly" fill unoptimized preload/>
              <div><span className="eyebrow">Custom builds</span><h1>Plan your PC.</h1>
              <p>Choose a budget and the parts you want. The shop will check compatibility and quote before assembly.</p></div>
            </div>
            <div className="builder-form drawer-body"><Builder/></div>
          </section>
          <Testimonials open={open}/>
        </>}
        {active==="repairs" && <Repairs open={open}/>}
        <Questions open={open}/>
      </main>
      <Footer open={open} />
      {panel && <SidePanel panel={panel} open={open} close={()=>open(null)} bag={bag} add={add} changeQuantity={changeQuantity}/>}
    </>
  );
}
