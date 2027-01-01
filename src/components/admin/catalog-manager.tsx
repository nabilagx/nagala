"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowLeft, Eye, EyeOff, FilePlus2, LayoutDashboard, Pencil, Plus, Search, Tag, Trash2, X } from "lucide-react";
import { demoProducts, type CatalogCategory, type CatalogProduct } from "@/lib/catalog/demo-products";

const categories: CatalogCategory[] = ["Tryout Online", "PDF Latihan", "Paket Bundel"];
const money = (value: number) => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(value);

export function AdminCatalogManager({ email }: { email: string }) {
  const [products, setProducts] = useState<CatalogProduct[]>(demoProducts);
  const [query, setQuery] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [category, setCategory] = useState<CatalogCategory>("Tryout Online");
  const [price, setPrice] = useState("7000");
  const [description, setDescription] = useState("");
  const [access, setAccess] = useState("Akses online 1 tahun setelah redeem");
  const [badge, setBadge] = useState("Produk baru");

  const visible = useMemo(() => products.filter((product) => product.name.toLowerCase().includes(query.toLowerCase()) || product.id.toLowerCase().includes(query.toLowerCase())), [products, query]);
  const activeCount = products.filter((product) => product.active).length;

  function openCreate() {
    setEditing(null); setName(""); setCategory("Tryout Online"); setPrice("7000"); setDescription(""); setAccess("Akses online 1 tahun setelah redeem"); setBadge("Produk baru"); setShowForm(true);
  }
  function openEdit(product: CatalogProduct) {
    setEditing(product.id); setName(product.name); setCategory(product.category); setPrice(String(product.price)); setDescription(product.description); setAccess(product.access); setBadge(product.featured ? product.badge : "Tidak ada label"); setShowForm(true);
  }
  function saveProduct(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsedPrice = Number(price);
    if (!name.trim() || !description.trim() || !Number.isFinite(parsedPrice) || parsedPrice < 0) return;
    if (editing) {
      setProducts((items) => items.map((item) => item.id === editing ? { ...item, name: name.trim(), category, price: parsedPrice, description: description.trim(), access, badge: badge === "Tidak ada label" ? "" : badge, featured: badge !== "Tidak ada label" } : item));
    } else {
      const id = `NG-DEMO-${String(Date.now()).slice(-5)}`;
      setProducts((items) => [{ id, name: name.trim(), category, price: parsedPrice, description: description.trim(), access, badge: badge === "Tidak ada label" ? "" : badge, featured: badge !== "Tidak ada label", active: true }, ...items]);
    }
    setShowForm(false);
  }
  function toggleProduct(id: string) {
    setProducts((items) => items.map((item) => item.id === id ? { ...item, active: !item.active } : item));
  }
  function removeProduct(id: string) {
    if (window.confirm("Hapus produk demo ini dari daftar?")) setProducts((items) => items.filter((item) => item.id !== id));
  }

  return <main className="site-shell admin-shell">
    <header className="admin-topbar"><Link href="/admin" className="brand"><img className="brand-logo" src="https://imgur.com/y9vt6v8.png" alt="NAGALA" /><span className="brand-name">NAGALA<span>.</span><small>ADMIN</small></span></Link><div className="admin-user"><span className="admin-avatar">{email.slice(0,1).toUpperCase()}</span><span><strong>Administrator</strong><small>{email}</small></span><form action="/auth/sign-out" method="post"><button className="admin-logout" type="submit">Keluar</button></form></div></header>
    <div className="admin-breadcrumb"><Link href="/admin"><ArrowLeft size={15} /> Dashboard</Link><span>/</span><strong>Katalog produk</strong></div>
    <section className="admin-page-heading"><div><div className="eyebrow">MANAJEMEN PRODUK</div><h1>Katalog NAGALA.</h1><p>Atur produk digital yang akan tampil di halaman katalog pelanggan.</p></div><button className="button button-primary" onClick={openCreate}><Plus size={17} /> Tambah produk</button></section>
    <div className="admin-demo-alert"><strong>MODE DEMO</strong><span>Perubahan di halaman ini hanya tersimpan sementara di browser. Belum tersimpan ke database dan tidak memengaruhi katalog publik.</span></div>
    <section className="admin-stats-grid"><article className="admin-stat"><span>Total produk</span><strong>{products.length}</strong><small><Tag size={13} /> Semua kategori</small></article><article className="admin-stat"><span>Produk aktif</span><strong>{activeCount}</strong><small><Eye size={13} /> Ditampilkan pada katalog demo</small></article><article className="admin-stat"><span>Produk nonaktif</span><strong>{products.length-activeCount}</strong><small><EyeOff size={13} /> Disembunyikan dari katalog demo</small></article></section>
    <section className="admin-table-panel"><div className="admin-table-heading"><div><h2>Daftar produk</h2><p>Kelola nama, kategori, harga, dan visibilitas produk.</p></div><label className="catalog-search admin-search"><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Cari produk..." /></label></div>
      <div className="admin-product-list"><div className="admin-product-row admin-product-header"><span>PRODUK</span><span>KATEGORI</span><span>HARGA DEMO</span><span>STATUS</span><span>AKSI</span></div>
      {visible.map((product) => <div className="admin-product-row" key={product.id}><div className="admin-product-name"><span className="admin-product-icon"><FilePlus2 size={18} /></span><span><strong>{product.name}</strong><small>{product.id}</small></span></div><span className="admin-category-pill">{product.category}</span><strong className="admin-price">{money(product.price)}</strong><span className={product.active ? "status-pill status-active" : "status-pill status-hidden"}>{product.active ? "Aktif" : "Nonaktif"}</span><div className="admin-row-actions"><button title="Edit produk" onClick={() => openEdit(product)}><Pencil size={15} /></button><button title={product.active ? "Nonaktifkan" : "Aktifkan"} onClick={() => toggleProduct(product.id)}>{product.active ? <EyeOff size={15} /> : <Eye size={15} />}</button><button title="Hapus produk demo" onClick={() => removeProduct(product.id)}><Trash2 size={15} /></button></div></div>)}
      {visible.length === 0 && <div className="admin-no-results">Tidak ada produk yang cocok dengan pencarian.</div>}</div>
    </section>
    <div className="admin-bottom-link"><Link href="/catalog" target="_blank"><LayoutDashboard size={15} /> Lihat katalog customer <span>↗</span></Link></div>
    {showForm && <div className="admin-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowForm(false); }}><section className="admin-modal" role="dialog" aria-modal="true" aria-labelledby="product-modal-title"><div className="admin-modal-heading"><div><span className="eyebrow">{editing ? "PERBARUI PRODUK" : "PRODUK BARU"}</span><h2 id="product-modal-title">{editing ? "Edit produk" : "Tambah produk"}</h2></div><button className="modal-close" onClick={() => setShowForm(false)} aria-label="Tutup"><X size={19} /></button></div><form onSubmit={saveProduct} className="admin-product-form"><label>Nama produk<input value={name} onChange={(e) => setName(e.target.value)} required placeholder="Contoh: Tryout UTBK Paket 1" /></label><div className="admin-form-two"><label>Kategori<select value={category} onChange={(e) => { const next=e.target.value as CatalogCategory; setCategory(next); setAccess(next === "PDF Latihan" ? "Dikirim admin melalui WhatsApp" : "Akses online 1 tahun setelah redeem"); }}><option>Tryout Online</option><option>PDF Latihan</option><option>Paket Bundel</option></select></label><label>Harga demo (Rp)<input type="number" min="0" step="500" value={price} onChange={(e) => setPrice(e.target.value)} required /></label></div><label>Deskripsi<textarea value={description} onChange={(e) => setDescription(e.target.value)} required rows={3} placeholder="Jelaskan isi dan manfaat produk..." /></label><label>Keterangan akses<input value={access} onChange={(e) => setAccess(e.target.value)} required /></label><label>Label produk<select value={badge} onChange={(e) => setBadge(e.target.value)}><option>Bestseller</option><option>Pilihan Terbaik</option><option>Early Access</option><option>Produk baru</option><option>Tidak ada label</option></select></label><div className="admin-form-actions"><button type="button" className="button button-outline" onClick={() => setShowForm(false)}>Batal</button><button type="submit" className="button button-primary">{editing ? "Simpan perubahan" : "Tambahkan produk"}</button></div></form></section></div>}
  </main>;
}
