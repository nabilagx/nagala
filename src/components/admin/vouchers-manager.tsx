"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Plus, Tag, Trash2, Pencil, RefreshCw, X, Copy } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { AdminToast } from "./admin-toast";
import styles from "./vouchers-manager.module.css";

type Voucher={id:string;code:string;description:string;discount_type:"PERCENT"|"FIXED";discount_value:number;min_purchase:number;max_discount:number|null;usage_limit:number|null;usage_count:number;starts_at:string;expires_at:string|null;active:boolean};
const money=(n:number)=>new Intl.NumberFormat("id-ID",{style:"currency",currency:"IDR",maximumFractionDigits:0}).format(n);
const dateValue=(v:string|null)=>v?new Date(v).toLocaleString("id-ID",{dateStyle:"medium",timeStyle:"short"}):"Tanpa batas";
export function AdminVouchersManager({email}:{email:string}){
 const [items,setItems]=useState<Voucher[]>([]),[loading,setLoading]=useState(true),[saving,setSaving]=useState(false);
 const [message,setMessage]=useState(""),[kind,setKind]=useState<"success"|"error">("success");
 const [modal,setModal]=useState(false),[editing,setEditing]=useState<string|null>(null);
 const [code,setCode]=useState(""),[description,setDescription]=useState(""),[type,setType]=useState<"PERCENT"|"FIXED">("PERCENT");
 const [value,setValue]=useState("10"),[minimum,setMinimum]=useState("0"),[maximum,setMaximum]=useState(""),[limit,setLimit]=useState(""),[expires,setExpires]=useState("");
 async function load(){setLoading(true);const {data,error}=await createClient().from("vouchers").select("*").order("created_at",{ascending:false});if(error){setKind("error");setMessage("Gagal memuat voucher: "+error.message);}else setItems((data??[]) as Voucher[]);setLoading(false);}
 useEffect(()=>{void load();},[]);
 function reset(){setEditing(null);setCode("");setDescription("");setType("PERCENT");setValue("10");setMinimum("0");setMaximum("");setLimit("");setExpires("");}
 function openEdit(v:Voucher){setEditing(v.id);setCode(v.code);setDescription(v.description);setType(v.discount_type);setValue(String(v.discount_value));setMinimum(String(v.min_purchase));setMaximum(v.max_discount===null?"":String(v.max_discount));setLimit(v.usage_limit===null?"":String(v.usage_limit));setExpires(v.expires_at?new Date(v.expires_at).toISOString().slice(0,16):"");setModal(true);}
 async function save(e:React.FormEvent){e.preventDefault();setSaving(true);const payload={code:code.trim().toUpperCase(),description:description.trim(),discount_type:type,discount_value:Number(value),min_purchase:Number(minimum||0),max_discount:type==="PERCENT"&&maximum?Number(maximum):null,usage_limit:limit?Number(limit):null,expires_at:expires?new Date(expires).toISOString():null};
 const db=createClient();const result=editing?await db.from("vouchers").update(payload).eq("id",editing):await db.from("vouchers").insert(payload);
 setSaving(false);if(result.error){setKind("error");setMessage("Voucher gagal disimpan: "+result.error.message);return;}setModal(false);setKind("success");setMessage(editing?"Voucher berhasil diperbarui.":"Voucher berhasil dibuat.");await load();}
 async function toggle(v:Voucher){const {error}=await createClient().from("vouchers").update({active:!v.active,updated_at:new Date().toISOString()}).eq("id",v.id);if(error){setKind("error");setMessage("Gagal mengubah voucher: "+error.message);}else{setKind("success");setMessage(v.active?"Voucher dinonaktifkan.":"Voucher diaktifkan.");await load();}}
 async function remove(v:Voucher){if(!window.confirm("Hapus voucher "+v.code+"?"))return;const {error}=await createClient().from("vouchers").delete().eq("id",v.id);if(error){setKind("error");setMessage("Voucher gagal dihapus: "+error.message);}else{setKind("success");setMessage("Voucher berhasil dihapus.");await load();}}
 function copy(v:string){void navigator.clipboard.writeText(v);setKind("success");setMessage("Kode voucher disalin.");}
 return <main className="site-shell admin-shell">
  <header className="admin-topbar"><Link href="/admin" className="brand"><img className="brand-logo" src="https://imgur.com/y9vt6v8.png" alt="NAGALA"/><span className="brand-name">NAGALA<span>.</span><small>ADMIN</small></span></Link><div className="admin-user"><span className="admin-avatar">{email.slice(0,1).toUpperCase()}</span><span><strong>Administrator</strong><small>{email}</small></span><form action="/auth/sign-out" method="post"><button className="admin-logout" type="submit">Keluar</button></form></div></header>
  <div className="admin-breadcrumb"><Link href="/admin"><ArrowLeft size={15}/> Dashboard</Link><span>/</span><strong>Voucher</strong></div>
  <section className="admin-page-heading"><div><div className="eyebrow">PROMOTION MANAGEMENT</div><h1>Voucher diskon.</h1><p>Buat kode promo persentase atau potongan nominal untuk checkout siswa.</p></div><button className="button button-primary" onClick={()=>{reset();setModal(true);}}><Plus size={17}/> Buat voucher</button></section>
  <AdminToast message={message} kind={kind} onClose={()=>setMessage("")}/>
  <section className={styles.summary}><article><span>Total voucher</span><strong>{items.length}</strong></article><article><span>Voucher aktif</span><strong>{items.filter(v=>v.active).length}</strong></article><article><span>Total penggunaan</span><strong>{items.reduce((n,v)=>n+v.usage_count,0)}</strong></article></section>
  <section className="admin-table-panel"><div className="admin-table-heading"><div><h2>Daftar voucher</h2><p>Voucher yang aktif dapat digunakan saat checkout.</p></div><button className="button button-outline" onClick={()=>void load()}><RefreshCw size={15}/> Muat ulang</button></div>
   {loading?<div className="admin-no-results">Memuat voucher...</div>:items.length===0?<div className="admin-no-results">Belum ada voucher. Buat kode promo pertamamu.</div>:<div className={styles.list}>{items.map(v=><article className={styles.card} key={v.id}>
    <div className={styles.code}><Tag size={18}/><div><strong>{v.code}</strong><small>{v.description||"Voucher NAGALA"}</small></div><button type="button" title="Salin kode" onClick={()=>copy(v.code)}><Copy size={15}/></button></div>
    <div className={styles.discount}><strong>{v.discount_type==="PERCENT"?v.discount_value+"%":money(v.discount_value)}</strong><span>Potongan {v.discount_type==="PERCENT"?"persentase":"nominal"}</span></div>
    <div className={styles.meta}><span>Min. belanja <b>{money(v.min_purchase)}</b></span>{v.max_discount!==null&&<span>Maks. diskon <b>{money(v.max_discount)}</b></span>}<span>Penggunaan <b>{v.usage_count}{v.usage_limit===null?"":"/"+v.usage_limit}</b></span><span>Berlaku sampai <b>{dateValue(v.expires_at)}</b></span></div>
    <div className={styles.actions}><span className={v.active?"status-pill status-active":"status-pill status-hidden"}>{v.active?"Aktif":"Nonaktif"}</span><button onClick={()=>openEdit(v)}><Pencil size={14}/> Edit</button><button onClick={()=>void toggle(v)}>{v.active?"Nonaktifkan":"Aktifkan"}</button><button className={styles.delete} onClick={()=>void remove(v)}><Trash2 size={14}/> Hapus</button></div>
   </article>)}</div>}
  </section>
  {modal&&<div className="admin-modal-backdrop" role="presentation" onMouseDown={e=>{if(e.target===e.currentTarget)setModal(false);}}><section className="admin-modal" role="dialog" aria-modal="true" aria-labelledby="voucher-title"><div className="admin-modal-heading"><div><span className="eyebrow">PROMOTION</span><h2 id="voucher-title">{editing?"Edit voucher":"Buat voucher baru"}</h2></div><button className="modal-close" onClick={()=>setModal(false)}><X size={19}/></button></div>
   <form className="admin-product-form" onSubmit={save}><label>Kode voucher<input value={code} onChange={e=>setCode(e.target.value.toUpperCase().replace(/\\s/g,""))} required minLength={3} maxLength={40} placeholder="CONTOH: NAGALA20"/></label><label>Deskripsi<input value={description} onChange={e=>setDescription(e.target.value)} maxLength={160} placeholder="Promo tahun baru"/></label>
    <div className="admin-form-two"><label>Jenis potongan<select value={type} onChange={e=>setType(e.target.value as "PERCENT"|"FIXED")}><option value="PERCENT">Persentase (%)</option><option value="FIXED">Nominal (Rp)</option></select></label><label>Nilai potongan<input type="number" min="1" max={type==="PERCENT"?100:undefined} value={value} onChange={e=>setValue(e.target.value)} required/></label></div>
    <label>Minimum belanja (Rp)<input type="number" min="0" value={minimum} onChange={e=>setMinimum(e.target.value)}/></label>{type==="PERCENT"&&<label>Maksimum potongan (Rp) <span className={styles.optional}>Opsional</span><input type="number" min="1" value={maximum} onChange={e=>setMaximum(e.target.value)} placeholder="Tidak dibatasi"/></label>}
    <div className="admin-form-two"><label>Batas penggunaan<input type="number" min="1" value={limit} onChange={e=>setLimit(e.target.value)} placeholder="Tidak dibatasi"/></label><label>Kedaluwarsa<input type="datetime-local" value={expires} onChange={e=>setExpires(e.target.value)}/></label></div>
    <div className="admin-form-actions"><button type="button" className="button button-outline" onClick={()=>setModal(false)}>Batal</button><button type="submit" className="button button-primary" disabled={saving}>{saving?"Menyimpan...":editing?"Simpan perubahan":"Buat voucher"}</button></div>
   </form></section></div>}
 </main>;
}
