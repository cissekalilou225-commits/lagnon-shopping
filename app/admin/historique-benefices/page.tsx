"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import SiteHeader from "@/components/SiteHeader";

type Item = { product_name:string; quantity:number; unit_price:number; purchase_price:number|null };
type Order = { id:string; order_number:string; customer_name:string; total:number; status:string; created_at:string; order_items:Item[] };
const money=(n:number)=>new Intl.NumberFormat("fr-FR").format(n)+" FCFA";
const statusLabel:Record<string,string>={pending:"En attente",confirmed:"Confirmée",preparing:"En préparation",shipped:"Expédiée",delivered:"Livrée",cancelled:"Annulée"};

export default function ProfitHistoryPage(){
  const [orders,setOrders]=useState<Order[]>([]);
  const [loading,setLoading]=useState(true);
  const [allowed,setAllowed]=useState(false);
  const [message,setMessage]=useState("");

  useEffect(()=>{void load();},[]);
  async function load(){
    setLoading(true);
    const {data:auth}=await supabase.auth.getSession();
    if(!auth.session){setAllowed(false);setLoading(false);return;}
    const {data:admin}=await supabase.rpc("is_lagnon_admin");
    if(!admin){setAllowed(false);setLoading(false);return;}
    setAllowed(true);
    const {data,error}=await supabase.from("orders")
      .select("id,order_number,customer_name,total,status,created_at,order_items(product_name,quantity,unit_price,purchase_price)")
      .order("created_at",{ascending:false});
    if(error)setMessage("Impossible de charger l’historique : "+error.message);
    else setOrders((data as Order[])??[]);
    setLoading(false);
  }

  if(loading)return <main className="min-h-screen bg-[#090909] p-10 text-white">Chargement…</main>;
  if(!allowed)return <main className="min-h-screen bg-[#090909] p-10 text-white"><h1 className="text-2xl">Accès réservé aux administrateurs</h1><Link className="mt-4 inline-block text-[#D4AF37] underline" href="/admin">Retour à l’administration</Link></main>;

  const active=orders.filter(o=>o.status!=="cancelled");
  const lines=active.flatMap(o=>o.order_items??[]);
  const known=lines.filter(i=>i.purchase_price!==null&&i.purchase_price!==undefined);
  const sales=active.reduce((s,o)=>s+Number(o.total||0),0);
  const cost=known.reduce((s,i)=>s+Number(i.purchase_price)*Number(i.quantity),0);
  const profit=known.reduce((s,i)=>s+(Number(i.unit_price)-Number(i.purchase_price))*Number(i.quantity),0);
  const missing=lines.length-known.length;

  return <main className="min-h-screen bg-[#090909] text-white"><SiteHeader/><div className="mx-auto max-w-6xl px-5 py-10">
    <Link href="/admin/tableau-de-bord" className="text-xs tracking-widest text-[#D4AF37]">← TABLEAU DE BORD</Link>
    <div className="mt-5 flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs tracking-[0.3em] text-[#D4AF37]">LAGNON SHOPPING</p><h1 className="mt-2 font-serif text-3xl">Historique des bénéfices</h1><p className="mt-2 text-sm text-gray-400">Détail des ventes et des coûts d’achat par commande.</p></div><button onClick={()=>void load()} className="border border-[#D4AF37] px-4 py-2 text-xs text-[#D4AF37]">ACTUALISER</button></div>
    {message&&<p className="mt-4 text-sm text-amber-300">{message}</p>}
    <div className="mt-8 grid gap-4 sm:grid-cols-3">
      <div className="border border-[#D4AF37]/30 bg-black p-5"><p className="text-xs text-gray-400">Chiffre d’affaires</p><p className="mt-3 font-serif text-2xl text-[#D4AF37]">{money(sales)}</p></div>
      <div className="border border-[#D4AF37]/30 bg-black p-5"><p className="text-xs text-gray-400">Coût d’achat connu</p><p className="mt-3 font-serif text-2xl text-[#D4AF37]">{money(cost)}</p></div>
      <div className="border border-[#D4AF37]/30 bg-black p-5"><p className="text-xs text-gray-400">Bénéfice brut estimé</p><p className="mt-3 font-serif text-2xl text-[#D4AF37]">{money(profit)}</p></div>
    </div>
    {missing>0&&<p className="mt-4 text-xs text-amber-300">{missing} ligne(s) n’ont pas de prix d’achat enregistré et sont exclues du calcul des coûts et bénéfices.</p>}
    <div className="mt-8 space-y-5">
      {orders.length===0?<p className="border border-white/10 p-6 text-sm text-gray-400">Aucune commande enregistrée.</p>:orders.map(order=>{
        const items=order.order_items??[];
        const orderCost=items.reduce((s,i)=>i.purchase_price===null||i.purchase_price===undefined?s:s+Number(i.purchase_price)*Number(i.quantity),0);
        const orderProfit=items.reduce((s,i)=>i.purchase_price===null||i.purchase_price===undefined?s:s+(Number(i.unit_price)-Number(i.purchase_price))*Number(i.quantity),0);
        const incomplete=items.some(i=>i.purchase_price===null||i.purchase_price===undefined);
        const cancelled=order.status==="cancelled";
        return <article key={order.id} className="border border-[#D4AF37]/25 bg-black p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs text-[#D4AF37]">{order.order_number||"Commande"}</p><h2 className="mt-1 text-lg">{order.customer_name}</h2><p className="mt-1 text-xs text-gray-500">{new Date(order.created_at).toLocaleString("fr-FR")}</p></div><div className="text-right"><p className="font-semibold text-[#D4AF37]">{money(Number(order.total))}</p><p className={cancelled?"mt-1 text-xs text-red-400":"mt-1 text-xs text-gray-400"}>{statusLabel[order.status]||order.status}</p></div></div>
          <div className="mt-4 overflow-x-auto"><table className="w-full min-w-[560px] text-left text-xs"><thead className="text-gray-500"><tr><th className="py-2 pr-3">Produit</th><th className="py-2 px-2 text-right">Qté</th><th className="py-2 px-2 text-right">Prix vente</th><th className="py-2 px-2 text-right">Coût achat</th><th className="py-2 pl-2 text-right">Marge brute</th></tr></thead><tbody>{items.map((item,index)=>{const unitCost=item.purchase_price===null||item.purchase_price===undefined?null:Number(item.purchase_price);const lineProfit=unitCost===null?null:(Number(item.unit_price)-unitCost)*Number(item.quantity);return <tr key={index} className="border-t border-white/10"><td className="py-3 pr-3 text-gray-200">{item.product_name}</td><td className="px-2 py-3 text-right">{item.quantity}</td><td className="px-2 py-3 text-right">{money(Number(item.unit_price)*Number(item.quantity))}</td><td className="px-2 py-3 text-right">{unitCost===null?"Non renseigné":money(unitCost*Number(item.quantity))}</td><td className="py-3 pl-2 text-right text-[#D4AF37]">{lineProfit===null?"—":money(lineProfit)}</td></tr>;})}</tbody></table></div>
          <div className="mt-4 flex flex-wrap justify-end gap-x-6 gap-y-2 border-t border-white/10 pt-4 text-xs"><span className="text-gray-400">Coût connu : <strong className="text-white">{money(orderCost)}</strong></span><span className="text-gray-400">Bénéfice brut : <strong className="text-[#D4AF37]">{cancelled?"Non comptabilisé":money(orderProfit)}</strong></span></div>
          {incomplete&&!cancelled&&<p className="mt-3 text-xs text-amber-300">Calcul partiel : renseigne les prix d’achat manquants pour compléter cette commande.</p>}
          {cancelled&&<p className="mt-3 text-xs text-red-400">Commande annulée : exclue des totaux.</p>}
        </article>;
      })}
    </div>
  </div></main>;
}
