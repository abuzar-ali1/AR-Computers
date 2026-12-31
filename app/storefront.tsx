import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowLeft, ArrowRight, ArrowUpRight, ChevronDown, MapPin, Menu, MessageCircle,
  Plus, Search, ShoppingBag, Wrench, PackageSearch, ArrowUp,
} from "lucide-react";
import { catalog, directions, imageUrl, categoryUrl, categories, type ItemId, type Open } from "./catalog";

import { offer, phone, shopAddress } from "./settings";
import { CopyButton, OfferLabel } from "./leads";

type WithPanel = { open: Open };

export function Brand() {
  return (
    <Link className="brand" href="/" aria-label="AR Computers home">
      <svg aria-hidden="true" viewBox="0 0 78 36" fill="currentColor">
        <path d="M0 35 25.6 1h12.1l-3.4 34H23.8l.7-6H14l6.4-8.5h5.1l1.1-9.1L10.4 35Z" />
        <path d="M42.5 1h24.4c14.8 0 12.7 18.7-.9 22.3L73.4 35H60.9L50.3 16.1h11.4c4.3 0 6.4-6.4 1.1-6.4H40.2Z" />
        <path d="M38.7 16.1h10.5L44.1 35H33.6Z" />
      </svg>
      <span>Computers</span>
    </Link>
  );
}

export function Header({ open, count, active }: WithPanel & { count: number; active: string }) {
  const [shop, setShop] = useState(false);
  const menu = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!shop) return;
    function dismiss(event: Event) {
      if (!menu.current?.contains(event.target as Node)) setShop(false);
    }
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setShop(false);
        trigger.current?.focus();
      }
    }
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("focusin", dismiss);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("focusin", dismiss);
      document.removeEventListener("keydown", escape);
    };
  }, [shop]);

  return (
    <header id="home" className="topbar">
      <div className="wrap header-row">
        <Brand />
        <nav aria-label="Main navigation" className="main-nav">
          <Link aria-current={active === "home" ? "page" : undefined} href="/">Home</Link>
          <div className="shop-link" ref={menu}>
            <button aria-current={active === "shop" ? "page" : undefined} ref={trigger} aria-expanded={shop} onClick={() => setShop(!shop)}>
              Shop <ChevronDown size={15} />
            </button>
            {shop && (
              <div className="shop-menu">
                {categories.map(item => (
                  <Link key={item.id} href={categoryUrl(item.category)} onClick={()=>setShop(false)}>
                    <Image src={imageUrl(item.id)} alt="" width={38} height={38} unoptimized />
                    {item.category}
                  </Link>
                ))}
                <Link href="/shop" onClick={()=>setShop(false)}>View all products <ArrowUpRight size={16} /></Link>
              </div>
            )}
          </div>
          <Link aria-current={active === "builder" ? "page" : undefined} href="/pc-builder">PC Builder</Link>
          <Link aria-current={active === "repairs" ? "page" : undefined} href="/repairs">Repairs</Link>
          <Link href="/#reviews">Reviews</Link>
          <a href="#visit">Visit Us</a>
        </nav>
        <div className="header-tools">
          <button className="icon-btn" aria-label="Search products" onClick={() => open({ name: "catalog", search: true })}>
            <Search />
          </button>
          <button className="icon-btn bag-btn" aria-label={"Quote bag, " + count + " items"} onClick={() => open({ name: "bag" })}>
            <ShoppingBag /><span>{count}</span>
          </button>
          <span className="tool-divider" />
          <button className="contact-btn" onClick={() => open({ name: "track" })}>
            <PackageSearch size={18} /> Track request
          </button>
          <button className="icon-btn hamburger" aria-label="Open navigation" onClick={() => open({ name: "navigation" })}>
            <Menu />
          </button>
        </div>
      </div>
    </header>
  );
}

const slides = [
  {
    image: "technician", alt: "Technician adjusting the cooler inside a desktop PC",
    line1: "10% off", line2: "repair labour.",
    description: "Bring your laptop or desktop to Hafeez Center, Lahore. Save on your first repair. Parts are excluded.",
    action: "Claim 10% off", secondary: "Our services",
  },
  {
    image: "tower", alt: "Custom graphite desktop with orange-lit fans and a glass side panel",
    line1: "Your PC.", line2: "Your way.",
    description: "Custom PCs, laptops, and accessories. Expert repairs and upgrades, all under one roof.",
    action: "Build a PC", secondary: "Book a repair",
  },
  {
    image: "notebook", alt: "Open gaming laptop with an orange backlit keyboard",
    line1: "Big power.", line2: "To go.",
    description: "Find a laptop for lectures, late-night gaming, or your next big editing project.",
    action: "Explore laptops", secondary: "Shop all",
  },

];

export function Hero({ open }: WithPanel) {
  const router = useRouter();
  const [current, setCurrent] = useState(0);
  const swipe = useRef({ x: 0, y: 0 });
  const slide = slides[current];
  const move = (offset: number) => setCurrent(index => (index + slides.length + offset) % slides.length);
  function primary() {
    if (current === 0) open({ name: "repair", claim: true });
    if (current === 1) router.push("/pc-builder");
    if (current === 2) router.push(categoryUrl("Laptops"));
  }
  function secondary() {
    if (current === 0) router.push("/repairs");
    if (current === 1) open({ name: "repair" });
    if (current === 2) router.push("/shop");
  }
  return (
    <section
      className={"hero hero-" + slide.image}
      aria-label="Shop highlights"
      aria-roledescription="carousel"
      onTouchStart={({ touches }) => { swipe.current = { x: touches[0].clientX, y: touches[0].clientY }; }}
      onTouchEnd={({ changedTouches }) => {
        const dx = changedTouches[0].clientX - swipe.current.x;
        const dy = changedTouches[0].clientY - swipe.current.y;
        if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.5) move(dx > 0 ? -1 : 1);
      }}
    >
      <div className="hero-stage">
        <div className={"hero-art art-" + slide.image} key={slide.image}>
          <Image src={imageUrl(slide.image)} alt={slide.alt} fill unoptimized preload={current === 0} loading={current === 0 ? undefined : "eager"} />
          {current === 1 && <>
            <button className="hotspot cooler" aria-label="Customize this PC" onClick={primary}>
              <Plus /><span>Customize PC</span>
            </button>
            <button className="hotspot graphics" aria-label="View graphics card" onClick={() => open({ name: "product", item: catalog[2] })}>
              <Plus /><span>Graphics card</span>
            </button>
          </>}
        </div>
        <div className="wrap hero-inner">
          <div className="hero-copy">
            {current === 0 ? <OfferLabel /> : <a className="eyebrow location" href="#visit"><MapPin size={16} /> Hafeez Center, Lahore</a>}
            <div aria-live="polite" aria-atomic="true" className="slide-content">
              <div key={current} className="slide-in">
                <h1>{slide.line1}<br /><em>{slide.line2}</em></h1>
                <p>{slide.description}</p>
              </div>
            </div>
            <div className="hero-actions">
              <button className="btn primary" onClick={primary}>{slide.action} <ArrowUpRight size={20} /></button>
              <button className="btn outline" onClick={secondary}>
                {current !== 2 ? <Wrench size={17} /> : <ShoppingBag size={17} />}
                {slide.secondary}
              </button>
            </div>
          </div>
          {current === 0 && <div className="coupon"><span><small>Offer code</small><b>{offer.code}</b></span><CopyButton label="Copy" value={offer.code}/></div>}
          <div className="slider-controls">
            <button aria-label="Previous slide" onClick={() => move(-1)}><ArrowLeft /></button>
            <button aria-label="Next slide" onClick={() => move(1)}><ArrowRight /></button>
            <span className="current-index">0{current + 1}</span>
            <div className="slider-track"><span style={{ width: ((current + 1) / slides.length) * 100 + "%" }} /></div>
            <span>0{slides.length}</span>
          </div>
        </div>
      </div>
    </section>
  );
}

const spots = [
  { index: 5, left: 15, top: 54 },
  { index: 3, left: 46, top: 43 },
  { index: 1, left: 82, top: 45 },
  { index: 4, left: 45, top: 73 },
];

export function Categories() {
  return (
      <section id="shop" className="wrap categories">
        <div className="section-head">
          <h2>Shop by category</h2>
          <Link className="text-cta" href="/shop">
            View all<span className="desktop-word">&nbsp;products</span><ArrowUpRight size={19} />
          </Link>
        </div>
        <div className="category-grid">
          {categories.map(product => (
            <Link
              className={"category-card category-" + product.id}
              key={product.id}
              href={categoryUrl(product.category)}
            >
              <span className="category-photo">
                <Image src={imageUrl(product.id)} fill alt="" unoptimized />
              </span>
              <span className="category-label">{product.category}<ArrowUpRight size={17} /></span>
            </Link>
          ))}
        </div>
      </section>
  );
}

export function Setup({ open, add }: WithPanel & { add: (id: ItemId) => void }) {
  const [selected, setSelected] = useState(4);
  const item = catalog[selected];
  const reduced = useReducedMotion();
  return (
      <motion.section
        className="wrap setup" id="setup"
        initial={false}
        whileInView={reduced ? undefined : { y: [20, 0] }}
        viewport={{ once: true, amount: 0.12 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
      >
        <div className="section-head">
          <h2>Shop the setup</h2>
          <button className="text-cta" onClick={() => open({ name: "builder" })}>
            Build your own <ArrowUpRight size={19} />
          </button>
        </div>
        <div className="setup-grid">
          <div className="desk-photo">
            <Image src={imageUrl("setup")} alt="Desk with a monitor, desktop PC, headphones, keyboard and mouse" unoptimized fill />
            {spots.map(({ index, left, top }) => (
              <button key={index} style={{ left: left + "%", top: top + "%" }}
                aria-label={"Show " + catalog[index].title} aria-pressed={selected === index}
                onClick={() => setSelected(index)} className="hotspot">
                <Plus />
              </button>
            ))}
          </div>
          <div className="spot-detail" aria-live="polite">
            <div className="spot-body slide-in" key={selected}>
              <div className="spot-photo"><Image src={imageUrl(item.id)} alt="" unoptimized fill /></div>
              <h3>{item.title}</h3>
              <p>{item.options.slice(0, 2).join("  ·  ")}</p>
            </div>
            <div className="spot-tools">
              <button className="btn dark" onClick={() => add(item.id)}>Add to quote <Plus size={17} /></button>
              <button className="under-link" onClick={() => open({ name: "product", item })}>View details</button>
            </div>
          </div>
        </div>
      </motion.section>
  );
}

export function BuildBanner() {
  return (
    <section className="repair-block build-banner">
      <div className="repair-art">
        <Image src={imageUrl("parts")} alt="A motherboard, memory and graphics card arranged for assembly" unoptimized fill />
      </div>
      <div className="wrap">
        <div className="eyebrow">Custom desktops</div>
        <h2>Build around your budget.</h2>
        <p>Tell us what you play, edit or work on. Choose your components and request a parts quote.</p>
        <Link href="/pc-builder" className="btn primary">Build a PC <ArrowUpRight size={18}/></Link>
      </div>
    </section>
  );
}

export function Footer({ open }: WithPanel) {
  return (
    <footer id="visit">
      <div className="wrap">
        <div className="visit-row">
          <div>
            <h2>Visit AR Computers</h2>
            <p><MapPin size={18} /> Hafeez Center, Gulberg, Lahore</p>
            <div className="address-note">
              {shopAddress || <span>Shop 24, first floor <small>Sample location</small></span>}
              {phone ? <a href={"tel:+" + phone}>+{phone}</a> : <span>+92 3XX 000 0000 <small>Sample number</small></span>}
            </div>
          </div>
          <div className="visit-actions">
            <a className="btn light" href={directions} target="_blank" rel="noreferrer">Get directions <ArrowUpRight size={18} /></a>
            <button className="btn dark" onClick={() => open({ name: "contact" })}><MessageCircle size={17} /> Contact us</button>
          </div>
        </div>
        <div className="footer-bottom">
          <Brand />
          <Link href="/shop">Shop</Link><Link href="/pc-builder">PC Builder</Link><Link href="/repairs">Repairs</Link>
          <button onClick={()=>open({name:"track"})}>Track request</button>
          <button onClick={()=>open({name:"privacy"})}>Privacy</button>
          <a href="#home">Back to top <ArrowUp size={14}/></a>
        </div>
      </div>
    </footer>
  );
}
