import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, ClipboardList, Package, Settings2, Users, CreditCard, ChartNoAxesCombined, TicketPercent } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { isAdminEmail } from "@/lib/auth/roles";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/admin");
  if (!isAdminEmail(user.email)) redirect("/dashboard");

  const [products, orders, payments, customers] = await Promise.all([
    supabase.from("catalog_products").select("id", { count: "exact", head: true }),
    supabase.from("orders").select("id", { count: "exact", head: true }),
    supabase.from("payment_methods").select("id", { count: "exact", head: true }),
    supabase.from("profiles").select("id", { count: "exact", head: true }),
  ]);

  return <main className="site-shell admin-shell admin-dashboard">
    <header className="admin-topbar"><Link href="/" className="brand"><img className="brand-logo" src="https://imgur.com/y9vt6v8.png" alt="NAGALA" /><span className="brand-name">NAGALA<span>.</span><small>ADMIN</small></span></Link><div className="admin-user"><span className="admin-avatar">{user.email?.slice(0,1).toUpperCase() ?? "A"}</span><span><strong>Administrator</strong><small>{user.email}</small></span><form action="/auth/sign-out" method="post"><button className="admin-logout" type="submit">Keluar</button></form></div></header>
    <section className="admin-welcome">
      <div><div className="eyebrow">NAGALA CONTROL CENTER</div><h1>Dashboard admin</h1><p>Ringkasan operasional dan akses cepat untuk mengelola NAGALA Education.</p></div>
      <div className="admin-welcome-mark"><ChartNoAxesCombined size={34}/></div>
    </section>
    <section className="admin-stats-grid admin-dashboard-stats">
      <article className="admin-stat"><span><Package size={18}/> Total produk</span><strong>{products.count ?? 0}</strong><small>Produk katalog tersimpan</small></article>
      <article className="admin-stat"><span><ClipboardList size={18}/> Total pesanan</span><strong>{orders.count ?? 0}</strong><small>Transaksi pelanggan</small></article>
      <article className="admin-stat"><span><CreditCard size={18}/> Metode pembayaran</span><strong>{payments.count ?? 0}</strong><small>Metode yang terdaftar</small></article>
      <article className="admin-stat"><span><Users size={18}/> Pelanggan</span><strong>{customers.count ?? 0}</strong><small>Akun terdaftar</small></article>
    </section>
    <div className="admin-section-title"><div><h2>Kelola operasional</h2><p>Pilih area yang ingin kamu kelola.</p></div></div>
    <section className="admin-home-grid admin-dashboard-grid">
      <Link href="/admin/catalog" className="admin-home-card"><span className="admin-home-icon"><Package size={22} /></span><span className="eyebrow">PRODUK</span><h2>Manajemen katalog</h2><p>Tambah produk, ubah harga, atur kategori, dan kelola status publikasi.</p><strong>Buka katalog <ArrowRight size={16} /></strong></Link>
      <Link href="/admin/orders" className="admin-home-card"><span className="admin-home-icon"><ClipboardList size={22} /></span><span className="eyebrow">TRANSAKSI</span><h2>Pesanan</h2><p>Periksa pesanan, verifikasi pembayaran, hubungi pelanggan, dan perbarui pemenuhan.</p><strong>Buka pesanan <ArrowRight size={16} /></strong></Link>
      <Link href="/admin/payment-methods" className="admin-home-card"><span className="admin-home-icon"><Settings2 size={22} /></span><span className="eyebrow">PEMBAYARAN</span><h2>Metode pembayaran</h2><p>Atur DANA, GoPay, ShopeePay, QRIS, rekening bank, dan informasi tujuan transfer.</p><strong>Atur pembayaran <ArrowRight size={16} /></strong></Link>
      <Link href="/admin/vouchers" className="admin-home-card"><span className="admin-home-icon"><TicketPercent size={22} /></span><span className="eyebrow">PROMO</span><h2>Voucher diskon</h2><p>Buat kode potongan persentase atau nominal dan atur masa berlaku serta kuotanya.</p><strong>Kelola voucher <ArrowRight size={16} /></strong></Link>
      <Link href="/admin/customers" className="admin-home-card"><span className="admin-home-icon"><Users size={22} /></span><span className="eyebrow">PELANGGAN</span><h2>Data pelanggan</h2><p>Lihat daftar akun, riwayat pesanan, dan ringkasan pembelian pelanggan.</p><strong>Buka pelanggan <ArrowRight size={16} /></strong></Link>
    </section>
  </main>;
}
