"use client";
import {Download} from "lucide-react";
import styles from "./student-invoice-download.module.css";
type Item={product_name:string;category:string;quantity:number;unit_price:number};
export function StudentInvoiceDownload({order}:{order:{order_code:string;customer_name:string;amount:number;subtotal_amount?:number;discount_amount?:number;voucher_code?:string|null;status:string;created_at:string;order_items:Item[]}}){
 function download(){const width=1200;const height=590+order.order_items.length*92;const canvas=document.createElement("canvas");canvas.width=width;canvas.height=height;const ctx=canvas.getContext("2d");if(!ctx)return;
 ctx.fillStyle="#f7f1e3";ctx.fillRect(0,0,width,height);ctx.fillStyle="#93372a";ctx.fillRect(0,0,width,185);
 ctx.fillStyle="#fff";ctx.font="800 34px Arial";ctx.fillText("NAGALA EDUCATION",65,68);ctx.font="500 18px Arial";ctx.fillText("INVOICE PEMBELIAN DIGITAL",65,108);ctx.font="700 24px Arial";ctx.fillText(order.order_code,65,153);
 ctx.fillStyle=order.status==="PAID"?"#dff2e4":"#fff1d6";ctx.beginPath();ctx.roundRect(930,55,205,48,22);ctx.fill();ctx.fillStyle=order.status==="PAID"?"#267344":"#98631e";ctx.font="800 17px Arial";ctx.fillText(order.status==="PAID"?"LUNAS":"MENUNGGU",965,86);
 ctx.fillStyle="#292522";ctx.font="700 21px Arial";ctx.fillText("Informasi pembeli",65,245);ctx.font="500 18px Arial";ctx.fillText("Nama: "+order.customer_name,65,285);ctx.fillText("Tanggal: "+new Date(order.created_at).toLocaleString("id-ID"),65,317);
 let y=390;ctx.font="700 20px Arial";ctx.fillText("Rincian produk",65,y);y+=35;
 order.order_items.forEach((item,index)=>{ctx.fillStyle="#fff";ctx.fillRect(55,y-23,1090,72);ctx.fillStyle="#292522";ctx.font="700 18px Arial";ctx.fillText((index+1)+". "+item.product_name,78,y+3,700);ctx.fillStyle="#766d63";ctx.font="500 15px Arial";ctx.fillText(item.category+" · "+item.quantity+" × "+new Intl.NumberFormat("id-ID").format(item.unit_price),78,y+29,700);ctx.fillStyle="#292522";ctx.textAlign="right";ctx.font="700 18px Arial";ctx.fillText(new Intl.NumberFormat("id-ID",{style:"currency",currency:"IDR",maximumFractionDigits:0}).format(item.quantity*item.unit_price),1115,y+8);ctx.textAlign="left";y+=92;});
 const fmt=(n:number)=>new Intl.NumberFormat("id-ID",{style:"currency",currency:"IDR",maximumFractionDigits:0}).format(n);
 ctx.fillStyle="#fff";ctx.fillRect(55,y-18,1090,order.voucher_code?138:90);ctx.fillStyle="#766d63";ctx.font="500 17px Arial";ctx.fillText("Subtotal",80,y+13);ctx.textAlign="right";ctx.fillStyle="#292522";ctx.font="700 18px Arial";ctx.fillText(fmt(order.subtotal_amount??order.amount),1115,y+13);y+=38;
 if(order.voucher_code){ctx.textAlign="left";ctx.fillStyle="#267344";ctx.font="500 16px Arial";ctx.fillText("Voucher "+order.voucher_code,80,y+13);ctx.textAlign="right";ctx.font="700 17px Arial";ctx.fillText("-"+fmt(order.discount_amount??0),1115,y+13);y+=42;}
 ctx.fillStyle="#93372a";ctx.fillRect(55,y+4,1090,72);ctx.textAlign="left";ctx.fillStyle="#fff";ctx.font="700 19px Arial";ctx.fillText("TOTAL PEMBAYARAN",80,y+48);ctx.textAlign="right";ctx.font="800 27px Arial";ctx.fillText(fmt(order.amount),1115,y+49);ctx.textAlign="left";
 const a=document.createElement("a");a.download="Invoice-"+order.order_code+".png";a.href=canvas.toDataURL("image/png");a.click();}
 return <button type="button" className={styles.button} onClick={download}><Download size={15}/> Unduh invoice PNG</button>;
}
