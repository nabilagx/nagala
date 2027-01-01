"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, MessageCircle, RefreshCw, PackageCheck } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import styles from "./orders-manager.module.css";

type Item = { id:string; product_name:string; category:string; quantity:number; unit_price:number; delivery_status:string };
type Order = { id:string; user_id:string; product_name:string; customer_name:string; customer_phone:string; amount:number; status:string; created_at:string; order_items:Item[] };
const statuses=["WAITING_PAYMENT","PAYMENT_REVIEW","PAID","PROCESSING","COMPLETED","CANCELLED"];
const labels:Record<string,string>={PENDING_CONFIRMATION:"Konfirmasi",WAITING_PAYMENT:"Menunggu pembayaran",PAYMENT_REVIEW:"Review pembayaran",PAID:"Lunas",PROCESSING:"Diproses",COMPLETED:"Selesai",CANCELLED:"Dibatalkan"};
const deliveryStatuses=["PENDING","PDF_SENT","ACCESS_ACTIVE","COMPLETED"];
const deliveryLabels:Record<string,string>={PENDING:"Belum dikirim",PDF_SENT:"PDF terkirim via WhatsApp",ACCESS_ACTIVE:"Akses website aktif",COMPLETED:"Selesai dipenuhi"};
const money=(value:number)=>new Intl.NumberFormat("id-ID",{style:"currency",currency:"IDR",maximumFractionDigits:0}).format(value);

export function AdminOrdersManager({email}:{email:string}){
  const [orders,setOrders]=useState<Order[]>([]);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState("");
  const [saving,setSaving]=useState<string|null>(null);
  async function load(){
    setLoading(true);setError("");
    const supabase=createClient();
    const {data,error:loadError}=await supabase.from("orders").select("id,user_id,product_name,customer_name,customer_phone,amount,status,created_at,order_items(id,product_name,category,quantity,unit_price,delivery_status)").order("created_at",{ascending:false});
    if(loadError)setError("Pesanan belum dapat dimuat. Pastikan akun ini sudah terdaftar sebagai admin.");
    else setOrders((data??[]) as Order[]);
    setLoading(false);
  }
  useEffect(()=>{void load();},[]);
  async function updateStatus(id:string,status:string){
    setSaving(id);setError("");
    const supabase=createClient();
    const {error:updateError}=await supabase.from("orders").update({status}).eq("id",id);
    if(updateError)setError("Status pembayaran belum berhasil diperbarui.");
    else setOrders(items=>items.map(item=>item.id===id?{...item,status}:item));
    setSaving(null);
  }
  async function updateDelivery(orderId:string,itemId:string,delivery_status:string){
    setSaving(itemId);setError("");
    const supabase=createClient();
    const {error:updateError}=await supabase.from("order_items").update({delivery_status,updated_at:new Date().toISOString()}).eq("id",itemId);
    if(updateError)setError("Status pengiriman produk belum berhasil diperbarui.");
    else setOrders(items=>items.map(order=>order.id!==orderId?order:{...order,order_items:order.order_items.map(item=>item.id===itemId?{...item,delivery_status}:item)}));
    setSaving(null);
  }
  return <main className="site-shell admin-shell">
    <header className="admin-topbar"><Link href="/admin" className="brand"><img className="brand-logo" src="https://imgur.com/y9vt6v8.png" alt="NAGALA"/><span className="brand-name">NAGALA<span>.</span><small>ADMIN</small></span></Link><div className="admin-user"><span className="admin-avatar">{email.slice(0,1).toUpperCase()}</span><span><strong>Administrator</strong><small>{email}</small></span><form action="/auth/sign-out" method="post"><button className="admin-logout" type="submit">Keluar</button></form></div></header>
    <div className="admin-breadcrumb"><Link href="/admin"><ArrowLeft size={15}/> Dashboard</Link><span>/</span><strong>Pesanan</strong></div>
    <section className="admin-page-heading"><div><div className="eyebrow">ORDER MANAGEMENT</div><h1>Pesanan pelanggan.</h1><p>Verifikasi pembayaran dan tandai pengiriman untuk setiap produk secara terpisah.</p></div><button className="button button-outline" onClick={()=>void load()}><RefreshCw size={16}/> Muat ulang</button></section>
    <div className="admin-demo-alert"><strong>ALUR MANUAL</strong><span>Periksa bukti pembayaran yang dikirim pelanggan melalui WhatsApp. Setelah valid, ubah status pembayaran. Tandai PDF atau akses website setelah benar-benar dikirim/diaktifkan.</span></div>
    {error&&<p className="auth-error" role="alert">{error}</p>}
    <section className="admin-table-panel"><div className="admin-table-heading"><div><h2>Daftar pesanan</h2><p>{orders.length} pesanan tercatat</p></div></div>
      {loading?<div className="admin-no-results">Memuat pesanan...</div>:orders.length===0?<div className="admin-no-results">Belum ada pesanan masuk.</div>:<div className="admin-order-list">
        {orders.map(order=><article className="admin-order-card" key={order.id}>
          <div className="admin-order-top"><strong>{order.customer_name}</strong><span>{new Date(order.created_at).toLocaleString("id-ID",{dateStyle:"medium",timeStyle:"short"})}</span></div>
          <div className={styles.customerLine}><span>{order.customer_phone}</span><strong>{money(order.amount)}</strong></div>
          <div className={styles.orderId}><code>{order.id}</code><a className="admin-order-wa" href={"https://wa.me/"+order.customer_phone.replace(/\\D/g,"")} target="_blank" rel="noreferrer"><MessageCircle size={15}/> Hubungi pelanggan</a></div>
          <div className={styles.itemsHeading}><PackageCheck size={15}/> {order.order_items?.length??0} produk dalam pesanan</div>
          {(order.order_items??[]).map(item=><div className={styles.item} key={item.id}>
            <div className={styles.itemInfo}><strong>{item.product_name}</strong><small>{item.category} · {item.quantity} × {money(item.unit_price)}</small></div>
            <select value={item.delivery_status} disabled={saving===item.id} onChange={event=>void updateDelivery(order.id,item.id,event.target.value)} aria-label={"Status pengiriman "+item.product_name}>{deliveryStatuses.map(status=><option key={status} value={status}>{deliveryLabels[status]}</option>)}</select>
          </div>)}
          <div className={styles.paymentRow}><span>Status pembayaran</span><select value={order.status} disabled={saving===order.id} onChange={event=>void updateStatus(order.id,event.target.value)} aria-label="Status pembayaran">{statuses.map(status=><option key={status} value={status}>{labels[status]}</option>)}</select></div>
        </article>)}
      </div>}
    </section>
  </main>;
}
