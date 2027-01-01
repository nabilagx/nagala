"use client";
import {useState} from "react";
import Link from "next/link";
import {ArrowLeft,CheckCircle2,KeyRound,LoaderCircle,ShieldCheck} from "lucide-react";
import {createClient} from "@/lib/supabase/client";
import styles from "./redeem-form.module.css";
export function RedeemForm({email}:{email:string}){
 const [code,setCode]=useState(""),[busy,setBusy]=useState(false),[error,setError]=useState(""),[success,setSuccess]=useState<{product_name:string;expires_at:string}|null>(null);
 async function submit(e:React.FormEvent){e.preventDefault();setError("");setSuccess(null);setBusy(true);const {data,error:rpcError}=await createClient().rpc("redeem_access_code",{p_code:code.trim()});setBusy(false);if(rpcError){setError(rpcError.message);return;}setSuccess(data as {product_name:string;expires_at:string});}
 return <main className={styles.page}><Link href="/dashboard" className={styles.back}><ArrowLeft size={16}/> Kembali ke dashboard</Link><section className={styles.panel}><div className={styles.icon}><KeyRound size={25}/></div><span className={styles.kicker}>NAGALA DIGITAL ACCESS</span><h1>Redeem kode akses.</h1><p>Masukkan kode yang dikirim admin melalui WhatsApp. Kode hanya dapat digunakan oleh email pembeli.</p><div className={styles.email}><ShieldCheck size={16}/> Login sebagai <strong>{email}</strong></div>
 {success?<div className={styles.success}><CheckCircle2 size={25}/><h2>Akses berhasil diaktifkan!</h2><p>{success.product_name}</p><strong>Berlaku sampai {new Date(success.expires_at).toLocaleDateString("id-ID",{dateStyle:"long"})}</strong><Link href="/dashboard">Lihat dashboard</Link></div>:<form onSubmit={submit}><label>Kode redeem<input value={code} onChange={e=>setCode(e.target.value.toUpperCase())} placeholder="NGL-XXXXXXXXXXXX" required minLength={8} maxLength={40}/></label>{error&&<div className={styles.error}>{error}</div>}<button disabled={busy||!code.trim()}>{busy?<><LoaderCircle className={styles.spin} size={17}/> Memverifikasi...</>:<>Aktifkan akses <KeyRound size={17}/></>}</button></form>}
 <small className={styles.note}>Masa aktif akses adalah 1 tahun sejak redeem berhasil, bukan sejak kode dibuat.</small></section></main>;
}
