"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, Eye, EyeOff, FilePlus2, LayoutDashboard, Pencil, Plus, Search, Tag, Trash2, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { CatalogCategory, CatalogProduct } from "@/lib/catalog/demo-products";
import { AdminToast } from "./admin-toast";

const categories: CatalogCategory[] = ["Tryout Online", "PDF Latihan", "Paket Bundel"];
const money = (value: number) => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(value);

export function AdminCatalogManager({ email }: { email: string }) {
  const [products, setProducts] = useState<CatalogProduct[]>([]);
  const [query, setQuery] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [category, setCategory] = useState<CatalogCategory>("Tryout Online");
  const [deliveryType,setDeliveryType] = useState<"PDF"|"ACCESS">("ACCESS");
  const [price, setPrice] = useState("7000");
  const [description, setDescription] = useState("");
  const [access, setAccess] = useState("Akses online 1 tahun setelah redeem");
  const [badge, setBadge] = useState("Bestseller");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [toastKind,setToastKind] = useState<"success"|"error">("success");

  useEffect(() => {
    let active = true;
    async function loadProducts() {
      const supabase = createClient();
      const { data, error: loadError } = await supabase.from("catalog_products").select("*").order("created_at", { ascending: false });
      if (!active) return;
      if (loadError) { setToastKind("error"); setError("Katalog gagal dimuat: "+loadError.message); }
      else setProducts((data ?? []) as CatalogProduct[]);
      setLoading(false);
    }
    void loadProducts();
    return () => { active = false; };
  }, []);

  const visible = useMemo(() => products.filter((product) => product.name.toLowerCase().includes(query.toLowerCase()) || product.id.toLowerCase().includes(query.toLowerCase())), [products, query]);
  const activeCount = products.filter((product) => product.active).length;

  function openCreate() {
    setEditing(null); setName(""); setCategory("Tryout Online"); setDeliveryType("ACCESS"); setPrice("7000"); setDescription("");
    setAccess("Akses online 1 tahun setelah redeem"); setBadge("Bestseller"); setError(""); setShowForm(true);
  }
  function openEdit(product: CatalogProduct) {
    setEditing(product.id); setName(product.name); setCategory(product.category); setDeliveryType(product.delivery_type ?? (product.category==="PDF Latihan"?"PDF":"ACCESS")); setPrice(String(product.price));
    setDescription(product.description); setAccess(product.access);
    setBadge(product.featured ? product.badge : "Tidak ada label"); setError(""); setShowForm(true);
  }
  async function saveProduct(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsedPrice = Number(price);
    if (!name.trim() || !description.trim() || !Number.isFinite(parsedPrice) || parsedPrice < 0) return;
    setSaving(true); setError("");
    const supabase = createClient();
    let saved = false;
    const payload = {
      name: name.trim(), category, delivery_type: deliveryType, price: parsedPrice, description: description.trim(), access,
      badge: badge === "Tidak ada label" ? "" : badge, featured: badge !== "Tidak ada label",
    };
    if (editing) {
      const { data, error: saveError } = await supabase.from("catalog_products").update(payload).eq("id", editing).select("*").single();
      if (saveError) { setToastKind("error"); setError("Gagal memperbarui produk: "+saveError.message); }
      else { setProducts((items) => items.map((item) => item.id === editing ? data as CatalogProduct : item)); saved = true; }
    } else {
      const prefix = category === "Tryout Online" ? "TRY" : category === "PDF Latihan" ? "PDF" : "BND";
      const id = `NG-${prefix}-${Date.now().toString().slice(-6)}`;
      const { data, error: saveError } = await supabase.from("catalog_products").insert({ id, ...payload, active: true }).select("*").single();
      if (saveError) { setToastKind("error"); setError("Gagal menambahkan produk: "+saveError.message); }
      else { setProducts((items) => [data as CatalogProduct, ...items]); saved = true; }
    }
    setSaving(false);
    if (saved) { setShowForm(false); setToastKind("success"); setError(editing?"Perubahan produk berhasil disimpan.":"Produk berhasil ditambahkan."); }
  }
  async function toggleProduct(product: CatalogProduct) {
    const supabase = createClient();
    const { error: updateError } = await supabase.from("catalog_products").update({ active: !product.active }).eq("id", product.id);
    if (updateError) { setToastKind("error"); setError("Gagal mengubah status produk: "+updateError.message); }
    else { setProducts((items) => items.map((item) => item.id === product.id ? { ...item, active: !item.active } : item)); setToastKind("success"); setError(product.active?"Produk dinonaktifkan.":"Produk diaktifkan."); }
  }
  async function removeProduct(id: string) {
    if (!window.confirm("Hapus produk ini dari katalog?")) return;
    const supabase = createClient();
    const { error: deleteError } = await supabase.from("catalog_products").delete().eq("id", id);
    if (deleteError) { setToastKind("error"); setError("Gagal menghapus produk: "+deleteError.message); }
    else { setProducts((items) => items.filter((item) => item.id !== id)); setToastKind("success"); setError("Produk berhasil dihapus."); }
  }

  return <main className="site-shell admin-shell">
    <header className="admin-topbar"><Link href="/admin" className="brand"><img className="brand-logo" src="https://imgur.com/y9vt6v8.png" alt="NAGALA" /><span className="brand-name">NAGALA<span>.</span><small>ADMIN</small></span></Link><div className="admin-user"><span className="admin-avatar">{email.slice(0,1).toUpperCase()}</span><span><strong>Administrator</strong><small>{email}</small></span><form action="/auth/sign-out" method="post"><button className="admin-logout" type="submit">Keluar</button></form></div></header>
    <div className="admin-breadcrumb"><Link href="/admin"><ArrowLeft size={15} /> Dashboard</Link><span>/</span><strong>Katalog produk</strong></div>
    <section className="admin-page-heading"><div><div className="eyebrow">MANAJEMEN PRODUK</div><h1>Katalog NAGALA.</h1><p>Atur produk, harga, status, dan label yang tampil pada katalog pelanggan.</p></div><button className="button button-primary" onClick={openCreate}><Plus size={17} /> Tambah produk</button></section>
    <div className="admin-demo-alert"><strong>LIVE CATALOG</strong><span>Perubahan produk disimpan ke database dan langsung diperbarui di katalog pelanggan.</span></div>
    <AdminToast message={error} kind={toastKind} onClose={()=>setError("")}/>
    <section className="admin-stats-grid"><article className="admin-stat"><span>Total produk</span><strong>{products.length}</strong><small><Tag size={13} /> Semua kategori</small></article><article className="admin-stat"><span>Produk aktif</span><strong>{activeCount}</strong><small><Eye size={13} /> Ditampilkan pada katalog</small></article><article className="admin-stat"><span>Produk nonaktif</span><strong>{products.length-activeCount}</strong><small><EyeOff size={13} /> Disembunyikan</small></article></section>
    <section className="admin-table-panel"><div className="admin-table-heading"><div><h2>Daftar produk</h2><p>Kelola produk yang tampil di katalog Early Access.</p></div><label className="catalog-search admin-search"><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Cari produk..." /></label></div>
      <div className="admin-product-list"><div className="admin-product-row admin-product-header"><span>PRODUK</span><span>KATEGORI</span><span>HARGA</span><span>STATUS</span><span>AKSI</span></div>
      {loading && <div className="admin-no-results">Memuat produk...</div>}
      {!loading && visible.map((product) => <div className="admin-product-row" key={product.id}><div className="admin-product-name"><span className="admin-product-icon"><FilePlus2 size={18} /></span><span><strong>{product.name}</strong><small>{product.id}{product.featured && product.badge ? ` · ${product.badge}` : ""}</small></span></div><span className="admin-category-pill">{product.category}</span><strong className="admin-price">{money(product.price)}</strong><span className={product.active ? "status-pill status-active" : "status-pill status-hidden"}>{product.active ? "Aktif" : "Nonaktif"}</span><div className="admin-row-actions"><button title="Edit produk" onClick={() => openEdit(product)}><Pencil size={15} /></button><button title={product.active ? "Nonaktifkan" : "Aktifkan"} onClick={() => void toggleProduct(product)}>{product.active ? <EyeOff size={15} /> : <Eye size={15} />}</button><button title="Hapus produk" onClick={() => void removeProduct(product.id)}><Trash2 size={15} /></button></div></div>)}
      {!loading && visible.length === 0 && <div className="admin-no-results">Tidak ada produk yang cocok dengan pencarian.</div>}</div>
    </section>
    <div className="admin-bottom-link"><Link href="/catalog" target="_blank"><LayoutDashboard size={15} /> Lihat katalog customer <span>↗</span></Link></div>
    {showForm && <div className="admin-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowForm(false); }}><section className="admin-modal" role="dialog" aria-modal="true" aria-labelledby="product-modal-title"><div className="admin-modal-heading"><div><span className="eyebrow">{editing ? "PERBARUI PRODUK" : "PRODUK BARU"}</span><h2 id="product-modal-title">{editing ? "Edit produk" : "Tambah produk"}</h2></div><button className="modal-close" onClick={() => setShowForm(false)} aria-label="Tutup"><X size={19} /></button></div><form onSubmit={saveProduct} className="admin-product-form"><label>Nama produk<input value={name} onChange={(e) => setName(e.target.value)} required placeholder="Contoh: Tryout UTBK Paket 1" /></label><div className="admin-form-two"><label>Kategori<select value={category} onChange={(e) => { const next=e.target.value as CatalogCategory; setCategory(next); if(next==="PDF Latihan")setDeliveryType("PDF");setAccess(next === "PDF Latihan" ? "Dikirim admin melalui WhatsApp" : "Akses online 1 tahun setelah redeem"); }}><option>Tryout Online</option><option>PDF Latihan</option><option>Paket Bundel</option></select></label><label>Harga (Rp)<input type="number" min="0" step="500" value={price} onChange={(e) => setPrice(e.target.value)} required /></label></div><label>Jenis pengiriman<select value={deliveryType} onChange={e=>setDeliveryType(e.target.value as "PDF"|"ACCESS")}><option value="ACCESS">Kode akses website (redeem)</option><option value="PDF">File PDF via WhatsApp</option></select></label><label>Deskripsi<textarea value={description} onChange={(e) => setDescription(e.target.value)} required rows={3} placeholder="Jelaskan isi dan manfaat produk..." /></label><label>Keterangan akses<input value={access} onChange={(e) => setAccess(e.target.value)} required /></label><label>Label produk<select value={badge} onChange={(e) => setBadge(e.target.value)}><option>Bestseller</option><option>Pilihan Terbaik</option><option>Early Access</option><option>Produk baru</option><option>Tidak ada label</option></select></label><div className="admin-form-actions"><button type="button" className="button button-outline" onClick={() => setShowForm(false)}>Batal</button><button type="submit" className="button button-primary" disabled={saving}>{saving ? "Menyimpan..." : editing ? "Simpan perubahan" : "Tambahkan produk"}</button></div></form></section></div>}
  </main>;
}
