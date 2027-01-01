"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, MessageCircle, RefreshCw, PackageCheck } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import styles from "./orders-manager.module.css";
import { AdminToast } from "./admin-toast";

type Item = { id:string; product_name:string; category:string; delivery_type:string; quantity:number; unit_price:number; delivery_status:string };
type Order = { id:string; order_code:string; user_id:string; product_name:string; customer_name:string; customer_phone:string; amount:number; subtotal_amount?:number; discount_amount?:number; voucher_code?:string|null; status:string; created_at:string; order_items:Item[] };
const statuses=["WAITING_PAYMENT","PAYMENT_REVIEW","PAID","PROCESSING","COMPLETED","CANCELLED"];
const labels:Record<string,string>={PENDING_CONFIRMATION:"Konfirmasi",WAITING_PAYMENT:"Menunggu pembayaran",PAYMENT_REVIEW:"Review pembayaran",PAID:"Lunas",PROCESSING:"Diproses",COMPLETED:"Selesai",CANCELLED:"Dibatalkan"};
const deliveryLabels:Record<string,string>={PENDING:"Belum diverifikasi",PDF_SENT:"PDF dikirim via WhatsApp",ACCESS_CODE_SENT:"Kode akses dikirim via WhatsApp",ACCESS_ACTIVE:"Akses website aktif",REDEEMED:"Sudah diredeem",COMPLETED:"Selesai"};
const money=(value:number)=>new Intl.NumberFormat("id-ID",{style:"currency",currency:"IDR",maximumFractionDigits:0}).format(value);

export function AdminOrdersManager({email}:{email:string}){
  const [orders,setOrders]=useState<Order[]>([]);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState("");
  const [saving,setSaving]=useState<string|null>(null);
  const [toastKind,setToastKind]=useState<"success"|"error">("success");
  const [filter,setFilter]=useState<"ALL"|"PENDING"|"SENT">("ALL");
  const [accessCodes,setAccessCodes]=useState<Record<string,{code:string;email:string}>>({});
  const [whatsappLinks,setWhatsappLinks]=useState<Record<string,string>>({});
  async function load(){
    setLoading(true);setError("");
    const supabase=createClient();
    const [{data,error:loadError},{data:codeRows}]=await Promise.all([
      supabase.from("orders").select("id,order_code,user_id,product_name,customer_name,customer_phone,amount,subtotal_amount,discount_amount,voucher_code,status,created_at,order_items(id,product_name,category,delivery_type,quantity,unit_price,delivery_status)").order("created_at",{ascending:false}),
      supabase.from("access_codes").select("order_item_id,code,email")
    ]);
    if(loadError){setToastKind("error");setError("Gagal memuat pesanan: "+loadError.message);}
    else setOrders((data??[]) as Order[]);
    setAccessCodes(Object.fromEntries((codeRows??[]).map((row:any)=>[row.order_item_id,{code:row.code,email:row.email}])));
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
  async function issueAccessCode(order:Order,item:Item){
    setSaving(item.id);setError("");
    const {data,error:issueError}=await createClient().rpc("admin_issue_access_code",{p_order_item_id:item.id});
    if(issueError||!data){setToastKind("error");setError("Kode akses gagal dibuat: "+(issueError?.message??"Respons kosong"));setSaving(null);return;}
    const result=data as {code:string;email:string;product_name:string};
    setAccessCodes(current=>({...current,[item.id]:{code:result.code,email:result.email}}));
    const text=["Halo "+order.customer_name+"!","Kode akses NAGALA untuk produk *"+result.product_name+"* sudah tersedia.","","Kode redeem: *"+result.code+"*","Email akun: "+result.email,"","Silakan login dengan email tersebut, lalu buka "+window.location.origin+"/redeem untuk mengaktifkan akses. Masa aktif 1 tahun dihitung sejak kode berhasil diredeem.","Simpan kode ini dan jangan bagikan kepada orang lain."].join("\n");
    setWhatsappLinks(current=>({...current,[item.id]:"https://wa.me/"+order.customer_phone.replace(/\D/g,"")+"?text="+encodeURIComponent(text)}));
    setToastKind("success");setError("Kode berhasil dibuat. Klik tautan WhatsApp untuk mengirimkannya, lalu ubah status produk menjadi Kode akses dikirim.");
    setSaving(null);
  }
  function downloadAccessCard(order:Order,item:Item){
    const access=accessCodes[item.id];if(!access)return;
    const canvas=document.createElement("canvas");canvas.width=1600;canvas.height=1000;
    const ctx=canvas.getContext("2d");if(!ctx)return;
    const bg=ctx.createLinearGradient(0,0,1600,1000);bg.addColorStop(0,"#fffaf0");bg.addColorStop(1,"#f1e5cf");ctx.fillStyle=bg;ctx.fillRect(0,0,1600,1000);
    ctx.fillStyle="#93372a";ctx.beginPath();ctx.roundRect(45,45,1510,910,42);ctx.fill();
    ctx.fillStyle="#f7f1e3";ctx.beginPath();ctx.roundRect(65,65,1470,870,30);ctx.fill();
    ctx.fillStyle="#93372a";ctx.beginPath();ctx.roundRect(65,65,1470,310,[30,30,0,0]);ctx.fill();
    ctx.fillStyle="#d8b66a";ctx.beginPath();ctx.arc(1370,200,135,0,Math.PI*2);ctx.fill();
    ctx.fillStyle="#fff";ctx.font="800 46px Arial";ctx.fillText("NAGALA EDUCATION",120,155);
    ctx.font="600 22px Arial";ctx.fillText("DIGITAL LEARNING PASS",120,205);
    ctx.font="700 25px Arial";ctx.fillText("KARTU AKSES RESMI",120,290);
    ctx.fillStyle="#292522";ctx.font="700 22px Arial";ctx.fillText("NAMA SISWA",120,445);
    ctx.font="700 36px Arial";ctx.fillText(order.customer_name,120,500,1250);
    ctx.font="700 22px Arial";ctx.fillText("PRODUK",120,575);
    ctx.font="700 32px Arial";ctx.fillText(item.product_name,120,625,1250);
    ctx.fillStyle="#887a69";ctx.font="700 20px Arial";ctx.fillText("KODE REDEEM",120,710);
    ctx.fillStyle="#93372a";ctx.font="900 58px Arial";ctx.fillText(access.code,120,785);
    ctx.fillStyle="#292522";ctx.font="600 21px Arial";ctx.fillText("Email pemilik: "+access.email,120,855,1250);
    ctx.fillStyle="#766d63";ctx.font="500 18px Arial";ctx.fillText("Masa aktif 1 tahun dimulai sejak kode berhasil diredeem.",120,900);
    const link=document.createElement("a");link.download="Kartu-Akses-"+access.code+".png";link.href=canvas.toDataURL("image/png");link.click();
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
    if(order.voucher_code){ctx.fillText("Voucher: "+order.voucher_code+" · Potongan: "+money(order.discount_amount??0),70,382);}
    let y=order.voucher_code?445:415;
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
    if(delivery_status==="ACCESS_CODE_SENT"&&!accessCodes[itemId]){setToastKind("error");setError("Buat kode akses terlebih dahulu sebelum menandai sudah dikirim.");setSaving(null);return;}
    const {error:updateError}=await supabase.from("order_items").update({delivery_status,updated_at:new Date().toISOString()}).eq("id",itemId);
    if(updateError){setToastKind("error");setError("Gagal memperbarui status produk: "+updateError.message);}
    else{setOrders(items=>items.map(order=>order.id!==orderId?order:{...order,order_items:order.order_items.map(item=>item.id===itemId?{...item,delivery_status}:item)}));setToastKind("success");setError("Status pemenuhan produk berhasil diperbarui.");void load();}
    setSaving(null);
  }
  const filteredOrders=orders.filter(order=>filter==="ALL"||(filter==="PENDING"?(order.order_items??[]).some(item=>item.delivery_status==="PENDING"):(order.order_items??[]).length>0&&(order.order_items??[]).every(item=>item.delivery_status!=="PENDING")));
  return <main className="site-shell admin-shell">
    <header className="admin-topbar"><Link href="/admin" className="brand"><img className="brand-logo" src="https://imgur.com/y9vt6v8.png" alt="NAGALA"/><span className="brand-name">NAGALA<span>.</span><small>ADMIN</small></span></Link><div className="admin-user"><span className="admin-avatar">{email.slice(0,1).toUpperCase()}</span><span><strong>Administrator</strong><small>{email}</small></span><form action="/auth/sign-out" method="post"><button className="admin-logout" type="submit">Keluar</button></form></div></header>
    <div className="admin-breadcrumb"><Link href="/admin"><ArrowLeft size={15}/> Dashboard</Link><span>/</span><strong>Pesanan</strong></div>
    <section className="admin-page-heading"><div><div className="eyebrow">ORDER MANAGEMENT</div><h1>Pesanan pelanggan.</h1><p>Verifikasi pembayaran dan tandai pengiriman untuk setiap produk secara terpisah.</p></div><button className="button button-outline" onClick={()=>void load()}><RefreshCw size={16}/> Muat ulang</button></section>
    <div className="admin-demo-alert"><strong>ALUR PENGIRIMAN</strong><span>PDF: kirim file melalui WhatsApp lalu tandai PDF terkirim. Website: buat kode akses, kirim melalui WhatsApp, lalu tandai kode telah dikirim. Invoice otomatis menjadi lunas setelah semua produk terkirim.</span></div>
    <AdminToast message={error} kind={toastKind} onClose={()=>setError("")}/>
    <section className="admin-table-panel"><div className="admin-table-heading"><div><h2>Daftar pesanan</h2><p>{filteredOrders.length} dari {orders.length} pesanan</p></div><div className={styles.filters}><button className={filter==="ALL"?styles.filterActive:""} onClick={()=>setFilter("ALL")}>Semua</button><button className={filter==="PENDING"?styles.filterActive:""} onClick={()=>setFilter("PENDING")}>Belum diverifikasi</button><button className={filter==="SENT"?styles.filterActive:""} onClick={()=>setFilter("SENT")}>Telah dikirim WA</button></div></div>
      {loading?<div className="admin-no-results">Memuat pesanan...</div>:filteredOrders.length===0?<div className="admin-no-results">{orders.length===0?"Belum ada pesanan masuk.":"Tidak ada pesanan pada filter ini."}</div>:<div className="admin-order-list">
        {filteredOrders.map(order=><article className="admin-order-card" key={order.id}>
          <div className="admin-order-top"><strong>{order.customer_name}</strong><span>{new Date(order.created_at).toLocaleString("id-ID",{dateStyle:"medium",timeStyle:"short"})}</span></div>
          <div className={styles.customerLine}><span>{order.customer_phone}</span><strong>{money(order.amount)}</strong></div>
          <div className={styles.orderId}><code>{order.order_code}</code><div className={styles.actions}><button type="button" onClick={()=>downloadInvoice(order)}>Unduh invoice PNG</button><a className="admin-order-wa" href={"https://wa.me/"+order.customer_phone.replace(/\D/g,"")} target="_blank" rel="noreferrer"><MessageCircle size={15}/> Hubungi pelanggan</a></div></div>
          <div className={styles.itemsHeading}><PackageCheck size={15}/> {order.order_items?.length??0} produk dalam pesanan</div>
          {(order.order_items??[]).map(item=><div className={styles.item} key={item.id}>
            <div className={styles.itemInfo}><strong>{item.product_name}</strong><small>{item.category} · {item.quantity} × {money(item.unit_price)}</small></div>
            <div className={styles.itemControls}>{item.delivery_type==="PDF"?<select value={item.delivery_status} disabled={saving===item.id} onChange={event=>void updateDelivery(order.id,item.id,event.target.value)} aria-label={"Status pengiriman "+item.product_name}>{["PENDING","PDF_SENT","COMPLETED"].map(status=><option key={status} value={status}>{deliveryLabels[status]}</option>)}</select>:<><button type="button" className={styles.issueButton} disabled={saving===item.id} onClick={()=>void issueAccessCode(order,item)}>{saving===item.id?"Menyiapkan...":accessCodes[item.id]?"Kirim ulang kode via WA":"Buat kode & kirim WA"}</button>{accessCodes[item.id]&&<span className={styles.codePreview}>Kode: <b>{accessCodes[item.id].code}</b></span>}{item.delivery_status==="ACCESS_CODE_SENT"&&accessCodes[item.id]&&<button type="button" className={styles.cardDownload} onClick={()=>downloadAccessCard(order,item)}>Unduh kartu akses PNG</button>}{whatsappLinks[item.id]&&<a className={styles.waLink} href={whatsappLinks[item.id]} target="_blank" rel="noreferrer"><MessageCircle size={14}/> Buka WhatsApp untuk kirim</a>}<select value={item.delivery_status} disabled={saving===item.id} onChange={event=>void updateDelivery(order.id,item.id,event.target.value)} aria-label={"Status pengiriman "+item.product_name}>{["PENDING","ACCESS_CODE_SENT","ACCESS_ACTIVE","REDEEMED","COMPLETED"].map(status=><option key={status} value={status}>{deliveryLabels[status]}</option>)}</select></>}</div>
          </div>)}
          <div className={styles.paymentRow}><span>Status pembayaran</span><select value={order.status} disabled={saving===order.id||order.status==="PAID"} onChange={event=>void updateStatus(order.id,event.target.value)} aria-label="Status pembayaran">{order.status==="PAID"&&<option value="PAID">Lunas (otomatis)</option>}{statuses.filter(status=>status!=="PAID").map(status=><option key={status} value={status}>{labels[status]}</option>)}</select></div>
        </article>)}
      </div>}
    </section>
  </main>;
}
