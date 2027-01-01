"use client";
import { useEffect } from "react";
import { CheckCircle2, AlertCircle, X } from "lucide-react";
import styles from "./admin-toast.module.css";
export function AdminToast({message,onClose,kind="success"}:{message:string;onClose:()=>void;kind?:"success"|"error"}) {
  useEffect(()=>{if(!message)return;const timer=window.setTimeout(onClose,3600);return()=>window.clearTimeout(timer);},[message,onClose]);
  if(!message)return null;
  const Icon=kind==="error"?AlertCircle:CheckCircle2;
  return <div className={styles.toast} role={kind==="error"?"alert":"status"}><span className={kind==="error"?styles.errorIcon:styles.successIcon}><Icon size={19}/></span><span className={styles.copy}><strong>{kind==="error"?"Belum berhasil":"Berhasil"}</strong><span>{message}</span></span><button type="button" onClick={onClose} aria-label="Tutup notifikasi"><X size={17}/></button></div>;
}
