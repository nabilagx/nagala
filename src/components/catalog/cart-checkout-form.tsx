"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Minus, Plus, ShoppingBag, Trash2, MessageCircle, ShieldCheck, LoaderCircle } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { CatalogProduct } from "@/lib/catalog/demo-products";
import styles from "./cart-checkout.module.css";

const CART_KEY = "nagala-cart-v1";
type Cart = Record<string, number>;
type PaymentMethod = {id:string;name:string;account_number:string;account_name:string;icon_class:string;instructions:string};
function rupiah(value: number) { return new Intl.NumberFormat("id-ID",{style:"currency",currency:"IDR",maximumFractionDigits:0}).format(value); }

export function CartCheckoutForm({ userId, email, defaultName, whatsappNumber, initialProductId, paymentMethods }: {
  userId:string; email:string; defaultName:string; whatsappNumber:string; initialProductId?:string; paymentMethods:PaymentMethod[];
}) {
  const [cart,setCart] = useState<Cart>({});
  const [products,setProducts] = useState<CatalogProduct[]>([]);
  const [name,setName] = useState(defaultName);
  const [phone,setPhone] = useState("");
  const [selectedPayment,setSelectedPayment] = useState("");
  const [voucherCode,setVoucherCode] = useState("");
  const [voucherPreview,setVoucherPreview] = useState<{code:string;discount:number;total:number;eligible_subtotal:number;eligible_item_count:number;min_items:number}|null>(null);
  const [voucherMessage,setVoucherMessage] = useState("");
  const [applyingVoucher,setApplyingVoucher] = useState(false);
  const [loading,setLoading] = useState(false);
  const [loadingProducts,setLoadingProducts] = useState(true);
  const [error,setError] = useState("");

  useEffect(()=>{
    let saved:Cart={};
    try { saved=JSON.parse(localStorage.getItem(CART_KEY)||"{}") as Cart; } catch { saved={}; }
    if(initialProductId) saved[initialProductId]=Math.max(1,saved[initialProductId]??1);
    setCart(saved);
    localStorage.setItem(CART_KEY,JSON.stringify(saved));
    const ids=Object.keys(saved).filter(id=>saved[id]>0);
    if(ids.length===0){setLoadingProducts(false);return;}
    const supabase=createClient();
    void supabase.from("catalog_products").select("*").in("id",ids).eq("active",true).then(({data,error:fetchError})=>{
      if(fetchError) setError("Keranjang belum dapat dimuat. Coba muat ulang halaman.");
      setProducts((data??[]) as CatalogProduct[]);
      setLoadingProducts(false);
    });
  },[initialProductId]);

  useEffect(()=>{localStorage.setItem(CART_KEY,JSON.stringify(cart));},[cart]);
  const validCart=useMemo(()=>products.filter(p=>(cart[p.id]??0)>0),[products,cart]);
  const total=validCart.reduce((sum,p)=>sum+p.price*(cart[p.id]??0),0);
  const activePayment=paymentMethods.find(method=>method.id===selectedPayment) ?? paymentMethods[0];
  const count=validCart.reduce((sum,p)=>sum+(cart[p.id]??0),0);
  function change(id:string,delta:number){setCart(current=>({...current,[id]:Math.max(0,Math.min(20,(current[id]??0)+delta))}));setVoucherPreview(null);setVoucherMessage("");}
  function remove(id:string){setCart(current=>{const next={...current};delete next[id];return next;});setVoucherPreview(null);setVoucherMessage("");}
  async function applyVoucher(){if(!voucherCode.trim()){setVoucherMessage("Masukkan kode voucher terlebih dahulu.");return;}setApplyingVoucher(true);setVoucherMessage("");const {data,error:previewError}=await createClient().rpc("preview_voucher_discount",{p_code:voucherCode.trim(),p_items:validCart.map(product=>({product_id:product.id,quantity:cart[product.id]}))});setApplyingVoucher(false);if(previewError){setVoucherPreview(null);setVoucherMessage(previewError.message);}else{setVoucherPreview(data as {code:string;discount:number;total:number;eligible_subtotal:number;eligible_item_count:number;min_items:number});setVoucherMessage("Voucher berhasil diterapkan untuk produk yang memenuhi syarat.");}}

  async function submit(event:React.FormEvent<HTMLFormElement>){
    event.preventDefault();setError("");
    if(validCart.length===0){setError("Keranjangmu masih kosong.");return;}
    const digits=phone.replace(/\D/g,"");
    if(digits.length<9||digits.length>15){setError("Masukkan nomor WhatsApp aktif dengan format yang benar.");return;}
    if(!whatsappNumber){setError("Kontak WhatsApp admin belum dikonfigurasi.");return;}
    setLoading(true);
    const supabase=createClient();
    const {data:orderResult,error:orderError}=await supabase.rpc("create_order_with_voucher",{
      p_customer_name:name.trim(),
      p_customer_phone:digits,
      p_items:validCart.map(product=>({product_id:product.id,quantity:cart[product.id]})),
      p_voucher_code:voucherCode.trim()||null
    });
    if(orderError||!orderResult){setError(orderError?.message??"Pesanan belum berhasil dibuat. Coba lagi.");setLoading(false);return;}
    const order=orderResult as {id:string;order_code:string;subtotal:number;discount:number;total:number;voucher_code:string|null};
    const message=[
      "👋 Halo Admin NAGALA! Saya ingin melanjutkan pesanan.",
      "",
      "*RINCIAN PESANAN*",
      "Nomor Pesanan: "+order.order_code,
      "Nama: "+name.trim(),
      "Email akun: "+email,
      "WhatsApp: "+digits,
      "",
      ...validCart.map((product,index)=>(index+1)+". "+product.name+" × "+cart[product.id]+" — "+rupiah(product.price*cart[product.id])),
      "",
      "Subtotal: "+rupiah(order.subtotal),
      ...(order.voucher_code?["Voucher: "+order.voucher_code,"Potongan: -"+rupiah(order.discount)]:[]),
      "*TOTAL: "+rupiah(order.total)+"*",
      "",
      ...(activePayment?["Metode pembayaran: "+activePayment.name,"Nomor tujuan: "+activePayment.account_number,"Atas nama: "+activePayment.account_name]:[]),
      "Mohon konfirmasi jika pembayaran sudah diterima. Saya akan mengirimkan bukti pembayaran melalui chat ini (screenshot/foto/file diperbolehkan)."
    ].join("\n");
    localStorage.removeItem(CART_KEY);
    window.location.assign("https://wa.me/"+whatsappNumber.replace(/\D/g,"")+"?text="+encodeURIComponent(message));
  }

  if(loadingProducts)return <div className={styles.loading}><LoaderCircle className={styles.spin}/> Memuat keranjang...</div>;
  return <div className={styles.layout}>
    <section className={styles.itemsPanel}>
      <div className={styles.panelTitle}><ShoppingBag size={19}/><div><h2>Keranjang belanja</h2><p>{count} item dipilih</p></div></div>
      {validCart.length===0?<div className={styles.empty}><ShoppingBag size={30}/><strong>Keranjang masih kosong</strong><span>Yuk, pilih produk belajar yang kamu butuhkan.</span><Link href="/catalog">Jelajahi katalog <ArrowRight size={15}/></Link></div>:
      validCart.map(product=><article className={styles.item} key={product.id}>
        <div className={styles.itemInfo}><span>{product.category}</span><strong>{product.name}</strong><small>{rupiah(product.price)} / item</small></div>
        <div className={styles.itemActions}><div className={styles.qty}><button type="button" onClick={()=>change(product.id,-1)} aria-label="Kurangi"><Minus size={14}/></button><b>{cart[product.id]}</b><button type="button" onClick={()=>change(product.id,1)} aria-label="Tambah"><Plus size={14}/></button></div><strong>{rupiah(product.price*cart[product.id])}</strong><button className={styles.remove} type="button" onClick={()=>remove(product.id)}><Trash2 size={14}/> Hapus</button></div>
      </article>)}
      <Link className={styles.back} href="/catalog"><ArrowLeft size={15}/> Tambah produk lainnya</Link>
    </section>
    <section className={styles.summaryPanel}>
      <div className={styles.panelTitle}><ShieldCheck size={19}/><div><h2>Ringkasan checkout</h2><p>Akun: {email}</p></div></div>
      <form className={styles.form} onSubmit={submit}>
        <section className={styles.paymentMethods}><div className={styles.paymentHeading}><strong>Metode pembayaran</strong><small>Pilih salah satu metode berikut</small></div>{paymentMethods.length===0?<p className={styles.noPayment}>Informasi pembayaran akan diberikan admin melalui WhatsApp.</p>:paymentMethods.map(method=><label className={styles.paymentOption} key={method.id}><input type="radio" name="payment-method" checked={(selectedPayment||paymentMethods[0]?.id)===method.id} onChange={()=>setSelectedPayment(method.id)}/><span className={styles.paymentIcon}><i className={method.icon_class} aria-hidden="true"/></span><span className={styles.paymentInfo}><strong>{method.name}</strong><b>{method.account_number}</b><small>a.n. {method.account_name}{method.instructions?" · "+method.instructions:""}</small></span></label>)}</section>
        <label>Nama lengkap<input value={name} onChange={e=>setName(e.target.value)} required minLength={2} maxLength={120} placeholder="Nama lengkap"/></label>
        <label>Nomor WhatsApp aktif<input value={phone} onChange={e=>setPhone(e.target.value)} required inputMode="tel" placeholder="08xxxxxxxxxx"/><small>Admin akan menghubungi nomor ini bila diperlukan.</small></label>
        <div className={styles.voucherField}><label>Kode voucher <span className={styles.optional}>Opsional</span><input value={voucherCode} onChange={e=>{setVoucherCode(e.target.value.toUpperCase());setVoucherPreview(null);setVoucherMessage("");}} maxLength={40} placeholder="Masukkan kode voucher jika ada"/></label><button type="button" onClick={()=>void applyVoucher()} disabled={applyingVoucher||!voucherCode.trim()}>{applyingVoucher?"Memeriksa...":"Gunakan voucher"}</button></div>
        {voucherMessage&&<p className={voucherPreview?styles.voucherSuccess:styles.voucherHint}>{voucherMessage}</p>}
        <div className={styles.totalBreakdown}><div><span>Subtotal</span><strong>{rupiah(total)}</strong></div>{voucherPreview&&<><div><span>Subtotal produk yang memenuhi syarat</span><strong>{rupiah(voucherPreview.eligible_subtotal)}</strong></div><div><span>Potongan ({voucherPreview.code})</span><strong>-{rupiah(voucherPreview.discount)}</strong></div></>}<div className={styles.grandTotal}><span>Total pembayaran</span><strong>{rupiah(voucherPreview?.total??total)}</strong></div></div>
        {error&&<p className={styles.error} role="alert">{error}</p>}
        <button type="submit" disabled={loading||validCart.length===0}>{loading?"Membuat pesanan...":<>Buat pesanan & WhatsApp <MessageCircle size={17}/></>}</button>
        <p className={styles.note}><ShieldCheck size={15}/> Pesanan tercatat di akunmu. Pembayaran diverifikasi manual oleh admin.</p>
      </form>
    </section>
  </div>;
}
