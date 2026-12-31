"use client";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowRight, ArrowUpRight, Heart, Plus, Search, ShoppingBag } from "lucide-react";
import { catalog, categories, imageUrl, matchProducts, type Bag, type ItemId, type Open } from "./catalog";

type Props = {
  open: Open; bag: Bag; add: (id: ItemId)=>void;
};

export function ShopGrid({ open, bag, add }: Props) {
  const [query,setQuery] = useState("");
  const group = useSearchParams().get("category");
  const category = categories.find(item=>item.category===group)?.category || "";
  const [saved,setSaved] = useState<string[]>([]);
  const [savedOnly,setSavedOnly] = useState(false);
  const [sort,setSort] = useState("featured");
  const [products,setProducts] = useState<ItemId[]>([]);
  const key = "ar.favourites";
  useEffect(()=>{
    function load() {
      try {
        const items = JSON.parse(localStorage.getItem(key) || "[]");
        if (Array.isArray(items)) setSaved(items);
      } catch { /* A private browsing session can use memory instead. */ }
    }
    load();
    window.addEventListener("storage",load);
    return ()=>window.removeEventListener("storage",load);
  }, []);
  function choose(value:string) {
    if (value===category) return;
    const url = new URL(location.href);
    if (value) url.searchParams.set("category",value); else url.searchParams.delete("category");
    window.history.pushState(null,"",url);
  }
  function favourite(id:string){
    const next = saved.includes(id) ? saved.filter(x=>x!==id) : [...saved,id];
    setSaved(next);
    try { localStorage.setItem(key,JSON.stringify(next)); } catch { /* Local saving is optional. */ }
  }
  const results = matchProducts(query,category).filter(item=>!savedOnly || saved.includes(item.id));
  if (sort==="name") results.sort((a,b)=>a.title.localeCompare(b.title));
  const compare = catalog.filter(item=>products.includes(item.id));
  return (
    <section className="wrap shop-page">
      <div className="shop-heading">
        <div><p className="label-line">AR Computers / Shop</p><h1>Shop hardware</h1></div>
        <button className="btn dark" onClick={()=>open({name:"bag"})}><ShoppingBag size={17}/>Review quote ({Object.values(bag).reduce((s,n)=>s+n,0)})</button>
      </div>
      <div className="shop-filters">
        <label className="search-box"><Search size={19}/><input type="search" value={query} aria-label="Filter products" placeholder="Search a product or component" onChange={e=>setQuery(e.target.value)}/></label>
        <select aria-label="Sort products" value={sort} onChange={e=>setSort(e.target.value)}><option value="featured">Featured</option><option value="name">Name A–Z</option></select>
        <button aria-pressed={savedOnly} onClick={()=>setSavedOnly(!savedOnly)}><Heart size={17}/>Saved ({saved.length})</button>
      </div>
      <div className="filter-chips">
        {["",...categories.map(item=>item.category)].map(value=><button key={value} onClick={()=>choose(value)} aria-pressed={value===category}>{value || "All products"}</button>)}
      </div>
      <div className="result-count" aria-live="polite">{results.length} {results.length===1?"result":"results"} · Request current prices and stock from the shop.</div>
      {products.length>0 && <div className="compare-box">
        <div><b>Compare {products.length} of 3</b><button onClick={()=>setProducts([])} className="under-link">Clear comparison</button></div>
        {compare.length===1 ? <p>Select one more product to compare with {compare[0].title.toLowerCase()}.</p> :
        <div className="compare-details">{compare.map(item=><article key={item.id}><b>{item.title}</b>{item.options.map(opt=><span key={opt}>{opt}</span>)}<button className="under-link" onClick={()=>open({name:"product",item})}>View details</button></article>)}</div>}
      </div>}
      <div className="inventory">
        {results.map(item=>(
          <article key={item.id}>
            <button aria-label={"Save "+item.title} aria-pressed={saved.includes(item.id)} className="heart" onClick={()=>favourite(item.id)}>
              <Heart size={18} fill={saved.includes(item.id)?"currentColor":"none"}/>
            </button>
            <button className="browse-product" onClick={()=>open({name:"product",item})}>
              <span className="sku-photo"><Image src={imageUrl(item.id)} alt="" unoptimized fill/></span>
              <small>{item.category}</small>
              <strong>{item.title} <ArrowUpRight size={17}/></strong>
              <span>{item.options.slice(0,2).join(" · ")}</span>
            </button>
            <div className="sku-tools">
              <label><input type="checkbox" checked={products.includes(item.id)} disabled={products.length===3&&!products.includes(item.id)} onChange={e=>setProducts(e.target.checked?[...products,item.id]:products.filter(id=>id!==item.id))}/>Compare</label>
              <button onClick={()=>bag[item.id] ? open({name:"bag"}):add(item.id)}>{bag[item.id]?"In quote":"Add to quote"} {bag[item.id]?<ArrowRight size={16}/>:<Plus size={16}/>}</button>
            </div>
          </article>
        ))}
      </div>
      {!results.length && <div className="empty-state"><h3>{savedOnly ? "No matching saved products":"No matches"}</h3><p>Try another keyword or ask us about a specific part.</p>
        <button className="btn light" onClick={()=>{setQuery("");setSavedOnly(false);choose("");}}>Show all products</button>
        <button className="under-link" onClick={()=>open({name:"contact"})}>Ask the shop</button></div>}
    </section>
  );
}
