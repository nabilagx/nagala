"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowRight, BookOpen, Clock3, FileText, GraduationCap, Search, ShoppingBag, Sparkles, Check } from "lucide-react";
import type { CatalogCategory, CatalogProduct } from "@/lib/catalog/demo-products";
import styles from "./customer-catalog.module.css";
import { createClient } from "@/lib/supabase/client";

const categories = ["Semua", "Tryout Online", "PDF Latihan", "Paket Bundel"] as const;
const icons = { "Tryout Online": GraduationCap, "PDF Latihan": FileText, "Paket Bundel": BookOpen };
type Cart = Record<string, number>;
type Promotion={product_id:string;code:string;discount_type:"PERCENT"|"FIXED";discount_value:number;usage_remaining:number|null};
const CART_KEY = "nagala-cart-v1";
function rupiah(value: number) {
  return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(value);
}

export function CustomerCatalog({ initialProducts }: { initialProducts: CatalogProduct[] }) {
  const [category, setCategory] = useState<(typeof categories)[number]>("Semua");
  const [search, setSearch] = useState("");
  const [cart, setCart] = useState<Cart>({});
  const [promotions,setPromotions]=useState<Promotion[]>([]);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    try { setCart(JSON.parse(localStorage.getItem(CART_KEY) || "{}") as Cart); } catch { setCart({}); }
    setReady(true);
    void createClient().rpc("get_catalog_voucher_promotions").then(({data})=>setPromotions((data??[]) as Promotion[]));
  }, []);
  useEffect(() => { if (ready) localStorage.setItem(CART_KEY, JSON.stringify(cart)); }, [cart, ready]);

  const products = useMemo(() => initialProducts.filter((product) =>
    product.active &&
    (category === "Semua" || product.category === category) &&
    (product.name.toLowerCase().includes(search.toLowerCase()) || product.description.toLowerCase().includes(search.toLowerCase()))
  ), [initialProducts, category, search]);
  const cartCount = Object.values(cart).reduce((sum, qty) => sum + qty, 0);
  function add(productId: string) { setCart((current) => ({ ...current, [productId]: Math.min((current[productId] ?? 0) + 1, 20) })); }

  return (
    <main className="site-shell catalog-shell">
      <header className="catalog-topbar">
        <Link href="/" className="brand"><img className="brand-logo" src="https://imgur.com/y9vt6v8.png" alt="NAGALA" /><span className="brand-name">NAGALA<span>.</span><small>EDUCATION</small></span></Link>
        <nav className="catalog-nav"><Link href="/">Beranda</Link><Link href="/login">Akun saya</Link><Link href="/checkout" className={styles.cartLink}><ShoppingBag size={17}/> Keranjang <b>{cartCount}</b></Link></nav>
      </header>
      <section className="catalog-hero">
        <div><div className="eyebrow"><span className="eyebrow-dot" /> KATALOG BELAJAR NAGALA</div><h1>Temukan cara<br /><span>belajar lebih terarah.</span></h1><p>Pilih latihan dan akses belajar yang sesuai dengan target persiapanmu.</p></div>
        <div className="catalog-hero-note"><Sparkles size={19} /><span><strong>Small steps, big progress.</strong><small>Mulai dari satu latihan hari ini.</small></span></div>
      </section>
      <div className="demo-notice"><span>EARLY ACCESS</span> Pilih beberapa produk sekaligus, masukkan ke keranjang, lalu checkout satu kali.</div>
      <section className="catalog-toolbar">
        <div className="category-tabs" role="tablist" aria-label="Kategori produk">{categories.map((item) => <button key={item} type="button" className={category === item ? "category-tab active" : "category-tab"} onClick={() => setCategory(item)}>{item}</button>)}</div>
        <label className="catalog-search"><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Cari materi atau tryout..." /></label>
      </section>
      <section className="catalog-grid" aria-live="polite">
        {products.map((product) => {
          const Icon = icons[product.category as CatalogCategory];
          const quantity = cart[product.id] ?? 0;
          return <article className="product-card" key={product.id}>
            <div className="product-visual"><div className="product-visual-top"><span>{product.category}</span><span className="product-spark"><Sparkles size={16} /></span></div><div className="product-visual-icon"><Icon size={35} strokeWidth={1.5} /></div><div className="product-code">{product.id}</div></div>
            <div className="product-content"><div className="product-badges">{product.featured && <span className="product-featured">{product.badge}</span>}<span className="product-type">{product.category}</span>{promotions.filter(p=>p.product_id===product.id).map(p=><span className={styles.promoBadge} key={p.code}>{p.discount_type==="PERCENT"?p.discount_value+"% OFF":"DISKON "+rupiah(p.discount_value)} · {p.code}</span>)}</div>
              <h2>{product.name}</h2><p>{product.description}</p><div className="product-access"><Clock3 size={14} />{product.access}</div>
              <div className="product-card-bottom"><div><small>Harga</small><strong>{rupiah(product.price)}</strong></div><button type="button" className={styles.addButton} onClick={() => add(product.id)}>{quantity > 0 ? <><Check size={15}/> Ditambahkan ({quantity})</> : <><ShoppingBag size={15}/> Masukkan keranjang</>}</button></div>
            </div>
          </article>;
        })}
        {products.length === 0 && <div className="catalog-empty"><ShoppingBag size={24} /><strong>Produk belum ditemukan</strong><span>Coba kata kunci atau kategori lainnya.</span></div>}
      </section>
      {cartCount > 0 && <aside className={styles.cartBar}><div><strong>{cartCount} produk di keranjang</strong><span>Pesanan digabung dalam satu checkout.</span></div><Link href="/checkout">Lihat keranjang · Checkout <ArrowRight size={16}/></Link></aside>}
      <section className="catalog-help"><div><span className="eyebrow">BUTUH BANTUAN?</span><h2>Belum yakin mau mulai dari mana?</h2><p>Tim NAGALA siap membantu memilih materi sesuai kebutuhan belajarmu.</p></div><a href="https://wa.me/6283161559497?text=Halo%20NAGALA%2C%20saya%20ingin%20bertanya%20tentang%20produk%20belajar." target="_blank" rel="noreferrer" className="button button-primary">Tanya NAGALA <ArrowRight size={16} /></a></section>
      <footer className="footer"><Link href="/" className="brand footer-brand"><img className="brand-logo" src="https://imgur.com/y9vt6v8.png" alt="NAGALA" /><span className="brand-name">NAGALA<span>.</span><small>EDUCATION</small></span></Link><p>Belajar bersama, bertumbuh bersama.</p><span>© {new Date().getFullYear()} NAGALA Education</span></footer>
    </main>
  );
}
