"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, MessageCircle, RefreshCw } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type Order = {
  id: string;
  user_id: string;
  product_name: string;
  customer_name: string;
  customer_phone: string;
  amount: number;
  status: string;
  created_at: string;
};

const statuses = ["WAITING_PAYMENT","PAYMENT_REVIEW","PAID","PROCESSING","COMPLETED","CANCELLED"];
const labels: Record<string,string> = {
  PENDING_CONFIRMATION:"Konfirmasi", WAITING_PAYMENT:"Menunggu pembayaran",
  PAYMENT_REVIEW:"Review pembayaran", PAID:"Lunas", PROCESSING:"Diproses",
  COMPLETED:"Selesai", CANCELLED:"Dibatalkan",
};
const money = (value:number) => new Intl.NumberFormat("id-ID",{style:"currency",currency:"IDR",maximumFractionDigits:0}).format(value);

export function AdminOrdersManager({ email }: { email:string }) {
  const [orders,setOrders] = useState<Order[]>([]);
  const [loading,setLoading] = useState(true);
  const [error,setError] = useState("");
  const [saving,setSaving] = useState<string|null>(null);

  async function load() {
    setLoading(true); setError("");
    const supabase = createClient();
    const {data,error:loadError} = await supabase.from("orders").select("*").order("created_at",{ascending:false});
    if(loadError) setError("Pesanan belum dapat dimuat. Pastikan akun ini sudah terdaftar sebagai admin.");
    else setOrders((data ?? []) as Order[]);
    setLoading(false);
  }
  useEffect(()=>{ void load(); },[]);

  async function updateStatus(id:string,status:string) {
    setSaving(id); setError("");
    const supabase = createClient();
    const {error:updateError} = await supabase.from("orders").update({status}).eq("id",id);
    if(updateError) setError("Status pesanan belum berhasil diperbarui.");
    else setOrders(items=>items.map(item=>item.id===id?{...item,status}:item));
    setSaving(null);
  }

  return <main className="site-shell admin-shell">
    <header className="admin-topbar"><Link href="/admin" className="brand"><img className="brand-logo" src="https://imgur.com/y9vt6v8.png" alt="NAGALA" /><span className="brand-name">NAGALA<span>.</span><small>ADMIN</small></span></Link><div className="admin-user"><span className="admin-avatar">{email.slice(0,1).toUpperCase()}</span><span><strong>Administrator</strong><small>{email}</small></span><form action="/auth/sign-out" method="post"><button className="admin-logout" type="submit">Keluar</button></form></div></header>
    <div className="admin-breadcrumb"><Link href="/admin"><ArrowLeft size={15} /> Dashboard</Link><span>/</span><strong>Pesanan</strong></div>
    <section className="admin-page-heading"><div><div className="eyebrow">ORDER MANAGEMENT</div><h1>Pesanan pelanggan.</h1><p>Pantau pesanan Early Access dan perbarui status setelah memeriksa bukti pembayaran di WhatsApp.</p></div><button className="button button-outline" onClick={()=>void load()}><RefreshCw size={16}/> Muat ulang</button></section>
    <div className="admin-demo-alert"><strong>ALUR MANUAL</strong><span>Pelanggan mengirim bukti transfer melalui WhatsApp. Verifikasi bukti secara manual sebelum mengubah status pesanan.</span></div>
    {error && <p className="auth-error" role="alert">{error}</p>}
    <section className="admin-table-panel">
      <div className="admin-table-heading"><div><h2>Daftar pesanan</h2><p>{orders.length} pesanan tercatat</p></div></div>
      {loading ? <div className="admin-no-results">Memuat pesanan...</div> : orders.length===0 ? <div className="admin-no-results">Belum ada pesanan masuk.</div> : <div className="admin-order-list">
        {orders.map(order=><article className="admin-order-card" key={order.id}>
          <div className="admin-order-top"><strong>{order.product_name}</strong><span>{new Date(order.created_at).toLocaleString("id-ID",{dateStyle:"medium",timeStyle:"short"})}</span></div>
          <div className="admin-order-meta"><span>{order.customer_name}</span><span>{order.customer_phone}</span><strong>{money(order.amount)}</strong></div>
          <div className="admin-order-bottom">
            <code>{order.id}</code>
            <a className="admin-order-wa" href={`https://wa.me/${order.customer_phone.replace(/\D/g,"")}`} target="_blank" rel="noreferrer"><MessageCircle size={15}/> Hubungi pelanggan</a>
            <select value={order.status} disabled={saving===order.id} onChange={event=>void updateStatus(order.id,event.target.value)} aria-label="Status pesanan">
              {statuses.map(status=><option key={status} value={status}>{labels[status]}</option>)}
              {order.status==="PENDING_CONFIRMATION" && <option value="PENDING_CONFIRMATION">Konfirmasi</option>}
            </select>
          </div>
        </article>)}
      </div>}
    </section>
  </main>;
}
