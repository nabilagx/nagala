"use client";
import {useEffect,useState} from "react";
import {createClient} from "@/lib/supabase/client";
import {Download,KeyRound,ShieldCheck} from "lucide-react";
import styles from "./student-access-cards.module.css";
type AccessCard={id:string;code:string;email:string;issued_at:string;redeemed_at:string|null;expires_at:string|null;order_items:{product_name:string;delivery_status:string}|{product_name:string;delivery_status:string}[]|null};
export function StudentAccessCards(){
 const [cards,setCards]=useState<AccessCard[]>([]),[loading,setLoading]=useState(true);
 useEffect(()=>{let active=true;void createClient().from("access_codes").select("id,code,email,issued_at,redeemed_at,expires_at,order_items!inner(product_name,delivery_status)").order("issued_at",{ascending:false}).then(({data})=>{if(!active)return;setCards(((data??[]) as AccessCard[]).filter(c=>{const item=Array.isArray(c.order_items)?c.order_items[0]:c.order_items;return item?.delivery_status==="ACCESS_CODE_SENT"||item?.delivery_status==="REDEEMED"||item?.delivery_status==="COMPLETED";}));setLoading(false);});return()=>{active=false;};},[]);
 function download(card:AccessCard){const item=Array.isArray(card.order_items)?card.order_items[0]:card.order_items;const canvas=document.createElement("canvas");canvas.width=1600;canvas.height=1000;const ctx=canvas.getContext("2d");if(!ctx)return;
 const bg=ctx.createLinearGradient(0,0,1600,1000);bg.addColorStop(0,"#fffaf0");bg.addColorStop(1,"#f1e5cf");ctx.fillStyle=bg;ctx.fillRect(0,0,1600,1000);
 ctx.fillStyle="#93372a";ctx.beginPath();ctx.roundRect(45,45,1510,910,42);ctx.fill();
 ctx.fillStyle="#f7f1e3";ctx.beginPath();ctx.roundRect(65,65,1470,870,30);ctx.fill();
 ctx.fillStyle="#93372a";ctx.beginPath();ctx.roundRect(65,65,1470,310,{upperLeft:30,upperRight:30,lowerLeft:0,lowerRight:0});ctx.fill();
 ctx.fillStyle="#d8b66a";ctx.beginPath();ctx.arc(1370,200,135,0,Math.PI*2);ctx.fill();ctx.globalAlpha=.18;ctx.beginPath();ctx.arc(1370,200,190,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;
 ctx.fillStyle="#fff";ctx.font="800 42px Arial";ctx.fillText("NAGALA",120,155);ctx.font="600 19px Arial";ctx.fillText("EDUCATION  ·  DIGITAL LEARNING PASS",120,198);ctx.font="700 22px Arial";ctx.fillText("KARTU AKSES RESMI",120,290);
 ctx.fillStyle="#292522";ctx.font="700 22px Arial";ctx.fillText("PRODUK",120,455);ctx.font="700 38px Arial";ctx.fillText(item?.product_name??"Akses belajar NAGALA",120,510,1250);
 ctx.font="700 20px Arial";ctx.fillStyle="#766d62";ctx.fillText("KODE REDEEM",120,610);ctx.fillStyle="#93372a";ctx.font="900 62px Arial";ctx.fillText(card.code,120,690);
 ctx.fillStyle="#292522";ctx.font="600 21px Arial";ctx.fillText("Email pemilik",120,765);ctx.font="500 24px Arial";ctx.fillText(card.email,120,805,1250);
 ctx.fillStyle="#766d62";ctx.font="500 18px Arial";ctx.fillText(card.expires_at?"Aktif sampai "+new Date(card.expires_at).toLocaleDateString("id-ID"):"Belum diredeem · Aktif 1 tahun sejak redeem",120,875);
 ctx.textAlign="right";ctx.font="700 18px Arial";ctx.fillStyle="#93372a";ctx.fillText("NAGALA EDUCATION",1470,875);ctx.textAlign="left";
 const a=document.createElement("a");a.download="Kartu-Akses-NAGALA-"+card.code+".png";a.href=canvas.toDataURL("image/png");a.click();}
 return <section className={styles.section}><div className={styles.heading}><div><span>KARTU DIGITAL</span><h2>Akses belajarmu</h2><p>Kartu akses website yang telah dikirim admin melalui WhatsApp.</p></div><KeyRound size={24}/></div>
 {loading?<p className={styles.empty}>Memuat kartu akses...</p>:cards.length===0?<p className={styles.empty}>Belum ada kode akses yang dikirim admin. Kode akan muncul di sini setelah admin mengirimkannya melalui WhatsApp.</p>:<div className={styles.grid}>{cards.map(card=>{const item=Array.isArray(card.order_items)?card.order_items[0]:card.order_items;return <article className={styles.card} key={card.id}><div className={styles.cardTop}><span><ShieldCheck size={16}/> NAGALA DIGITAL PASS</span><b>{card.redeemed_at?"SUDAH DIREDEEM":"SIAP DIREDEEM"}</b></div><h3>{item?.product_name??"Produk NAGALA"}</h3><div className={styles.codeLabel}>KODE REDEEM</div><strong className={styles.code}>{card.code}</strong><p>{card.email}</p><small>{card.expires_at?"Berlaku sampai "+new Date(card.expires_at).toLocaleDateString("id-ID"):"Masa aktif 1 tahun dimulai saat redeem."}</small><button type="button" onClick={()=>download(card)}><Download size={16}/> Unduh kartu PNG</button></article>;})}</div>}
 </section>;
}
