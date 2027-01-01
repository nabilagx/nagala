"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, MessageCircle, RefreshCw, PackageCheck } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import styles from "./orders-manager.module.css";
import { AdminToast } from "./admin-toast";

type Item = { id:string; product_name:string; category:string; quantity:number; unit_price:number; delivery_status:string };
type Order = { id:string; order_code:string; user_id:string; product_name:string; customer_name:string; customer_phone:string; amount:number; status:string; created_at:string; order_items:Item[] };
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
  const [toastKind,setToastKind]=useState<"success"|"error">("success");
  async function load(){
    setLoading(true);setError("");
    const supabase=createClient();
    const {data,error:loadError}=await supabase.from("orders").select("id,order_code,user_id,product_name,customer_name,customer_phone,amount,status,created_at,order_items(id,product_name,category,quantity,unit_price,delivery_status)").order("created_at",{ascending:false});
    if(loadError){setToastKind("error");setError("Gagal memuat pesanan: "+loadError.message);}
    else setOrders((data??[]) as Order[]);
    setLoading(false);
  }
  useEffect(()=>{void load();},[]);
  async function updateStatus(id:string,status:string){
    setSaving(id);setError("");
    const supabase=createClient();
    const {error:updateError}=await supabase.from("orders").update({status}).eq("id",id);
    if(updateError){setToastKind("error");setError("Gagal memperbarui status pembayaran: "+updateError.message);}
    else{setOrders(items=>items.map(item=>item.id===id?{...item,status}:item));setToastKind("success");setError("Status pembayaran berhasil diperbarui.");}
    setSaving(null);
  }
  function downloadInvoice(order:Order){
    const canvas=document.createElement("canvas");
    canvas.width=1200;
    canvas.height=520+(order.order_items?.length??0)*92;
    const ctx=canvas.getContext("2d");
    if(!ctx)return;
    ctx.fillStyle="#f7f1e3";ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.fillStyle="#93372a";ctx.fillRect(0,0,canvas.width,190);
    ctx.fillStyle="#ffffff";ctx.font="800 30px Arial";ctx.fillText("NAGALA EDUCATION",70,70);
    ctx.font="500 18px Arial";ctx.fillText("RINGKASAN PESANAN",70,112);
    ctx.font="700 25px Arial";ctx.fillText(order.order_code,70,158);
    ctx.fillStyle="#292522";ctx.font="700 22px Arial";ctx.fillText("Informasi pelanggan",70,245);
    ctx.font="500 19px Arial";ctx.fillText("Nama: "+order.customer_name,70,285);
    ctx.fillText("WhatsApp: "+order.customer_phone,70,318);
    ctx.fillText("Tanggal: "+new Date(order.created_at).toLocaleString("id-ID"),70,351);
    let y=415;
    ctx.font="700 20px Arial";ctx.fillText("Rincian produk",70,y);y+=38;
    (order.order_items??[]).forEach((item,index)=>{
      ctx.fillStyle="#ffffff";ctx.fillRect(60,y-25,1080,72);
      ctx.fillStyle="#292522";ctx.font="700 18px Arial";
      ctx.fillText((index+1)+". "+item.product_name,82,y+2,690);
      ctx.font="500 16px Arial";ctx.fillStyle="#686563";
      ctx.fillText(item.category+" · "+item.quantity+" × "+money(item.unit_price),82,y+28,690);
      ctx.fillStyle="#292522";ctx.font="700 18px Arial";
      ctx.textAlign="right";ctx.fillText(money(item.quantity*item.unit_price),1110,y+8);ctx.textAlign="left";
      y+=92;
    });
    ctx.fillStyle="#93372a";ctx.fillRect(60,y+3,1080,78);
    ctx.fillStyle="#ffffff";ctx.font="700 20px Arial";ctx.fillText("TOTAL PEMBAYARAN",85,y+50);
    ctx.textAlign="right";ctx.font="800 28px Arial";ctx.fillText(money(order.amount),1110,y+52);ctx.textAlign="left";
    ctx.fillStyle="#686563";ctx.font="500 15px Arial";ctx.fillText("Terima kasih telah memilih NAGALA Education.",70,y+120);
    const link=document.createElement("a");link.download="Invoice-"+order.order_code+".png";link.href=canvas.toDataURL("image/png");link.click();
  }
  async function updateDelivery(orderId:string,itemId:string,delivery_status:string){
    setSaving(itemId);setError("");
    const supabase=createClient();
    const {error:updateError}=await supabase.from("order_items").update({delivery_status,updated_at:new Date().toISOString()}).eq("id",itemId);
    if(updateError){setToastKind("error");setError("Gagal memperbarui status produk: "+updateError.message);}
    else{setOrders(items=>items.map(order=>order.id!==orderId?order:{...order,order_items:order.order_items.map(item=>item.id===itemId?{...item,delivery_status}:item)}));setToastKind("success");setError("Status pemenuhan produk berhasil diperbarui.");}
    setSaving(null);
  }
  return <main className="site-shell admin-shell">
    <header className="admin-topbar"><Link href="/admin" className="brand"><img className="brand-logo" src="https://imgur.com/y9vt6v8.png" alt="NAGALA"/><span className="brand-name">NAGALA<span>.</span><small>ADMIN</small></span></Link><div className="admin-user"><span className="admin-avatar">{email.slice(0,1).toUpperCase()}</span><span><strong>Administrator</strong><small>{email}</small></span><form action="/auth/sign-out" method="post"><button className="admin-logout" type="submit">Keluar</button></form></div></header>
    <div className="admin-breadcrumb"><Link href="/admin"><ArrowLeft size={15}/> Dashboard</Link><span>/</span><strong>Pesanan</strong></div>
    <section className="admin-page-heading"><div><div className="eyebrow">ORDER MANAGEMENT</div><h1>Pesanan pelanggan.</h1><p>Verifikasi pembayaran dan tandai pengiriman untuk setiap produk secara terpisah.</p></div><button className="button button-outline" onClick={()=>void load()}><RefreshCw size={16}/> Muat ulang</button></section>
    <div className="admin-demo-alert"><strong>ALUR MANUAL</strong><span>Periksa bukti pembayaran yang dikirim pelanggan melalui WhatsApp. Setelah valid, ubah status pembayaran. Tandai PDF atau akses website setelah benar-benar dikirim/diaktifkan.</span></div>
    <AdminToast message={error} kind={toastKind} onClose={()=>setError("")}/>
    <section className="admin-table-panel"><div className="admin-table-heading"><div><h2>Daftar pesanan</h2><p>{orders.length} pesanan tercatat</p></div></div>
      {loading?<div className="admin-no-results">Memuat pesanan...</div>:orders.length===0?<div className="admin-no-results">Belum ada pesanan masuk.</div>:<div className="admin-order-list">
        {orders.map(order=><article className="admin-order-card" key={order.id}>
          <div className="admin-order-top"><strong>{order.customer_name}</strong><span>{new Date(order.created_at).toLocaleString("id-ID",{dateStyle:"medium",timeStyle:"short"})}</span></div>
          <div className={styles.customerLine}><span>{order.customer_phone}</span><strong>{money(order.amount)}</strong></div>
          <div className={styles.orderId}><code>{order.order_code}</code><div className={styles.actions}><button type="button" onClick={()=>downloadInvoice(order)}>Unduh invoice PNG</button><a className="admin-order-wa" href={"https://wa.me/"+order.customer_phone.replace(/\D/g,"")} target="_blank" rel="noreferrer"><MessageCircle size={15}/> Hubungi pelanggan</a></div></div>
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
