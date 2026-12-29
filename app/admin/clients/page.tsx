"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import SiteHeader from "@/components/SiteHeader";

type Order = { id:string; order_number:string; customer_name:string; customer_phone:string|null; delivery_address:string|null; total:number; status:string; created_at:string };
type Customer = { key:string; name:string; phone:string; address:string; orders:Order[]; total:number; lastOrder:string };
const money=(n:number)=>new Intl.NumberFormat("fr-FR").format(n)+" FCFA";
const statusLabel:Record<string,string>={pending:"En attente",confirmed:"Confirmée",preparing:"En préparation",shipped:"Expédiée",delivered:"Livrée",cancelled:"Annulée"};

export default function AdminCustomersPage(){
  const [orders,setOrders]=useState<Order[]>([]);
  const [loading,setLoading]=useState(true);
  const [allowed,setAllowed]=useState(false);
  const [message,setMessage]=useState("");
  const [search,setSearch]=useState("");
  const [selected,setSelected]=useState<string|null>(null);

  async function load(){
    setLoading(true);
    const {data:auth}=await supabase.auth.getSession();
    if(!auth.session){setAllowed(false);setLoading(false);return;}
    const {data:admin,error:adminError}=await supabase.rpc("is_lagnon_admin");
    if(adminError||!admin){setAllowed(false);setLoading(false);return;}
    setAllowed(true);
    const {data,error}=await supabase.from("orders").select("id,order_number,customer_name,customer_phone,delivery_address,total,status,created_at").order("created_at",{ascending:false});
    if(error)setMessage("Erreur de chargement : "+error.message);
    else setOrders((data as Order[])??[]);
    setLoading(false);
  }
  useEffect(()=>{void load();},[]);

  const customers=useMemo(()=>{
    const groups=new Map<string,Customer>();
    for(const order of orders){
      const phone=(order.customer_phone??"").trim();
      const key=phone.replace(/[^+0-9]/g,"")||order.customer_name.trim().toLocaleLowerCase("fr");
      const existing=groups.get(key);
      if(existing){existing.orders.push(order);if(order.status!=="cancelled")existing.total+=Number(order.total||0);}
      else groups.set(key,{key,name:order.customer_name,phone,address:order.delivery_address??"",orders:[order],total:order.status==="cancelled"?0:Number(order.total||0),lastOrder:order.created_at});
    }
    return [...groups.values()].sort((a,b)=>b.lastOrder.localeCompare(a.lastOrder));
  },[orders]);
  const filtered=customers.filter(c=>(c.name+" "+c.phone).toLocaleLowerCase("fr").includes(search.toLocaleLowerCase("fr")));
  const activeOrders=orders.filter(o=>o.status!=="cancelled");
  const totalCustomers=customers.length;
  const totalSales=activeOrders.reduce((sum,o)=>sum+Number(o.total||0),0);
  const current=customers.find(c=>c.key===selected);

  if(loading)return <main className="min-h-screen bg-[#090909] p-10 text-white">Chargement…</main>;
  if(!allowed)return <main className="min-h-screen bg-[#090909] p-10 text-white"><h1 className="text-2xl">Accès réservé aux administrateurs</h1><Link className="mt-4 inline-block text-[#D4AF37] underline" href="/admin">Retour à l’administration</Link></main>;

  return <main className="min-h-screen bg-[#090909] text-white"><SiteHeader/><div className="mx-auto max-w-6xl px-5 py-10">
    <Link href="/admin/tableau-de-bord" className="text-xs tracking-widest text-[#D4AF37]">← TABLEAU DE BORD</Link>
    <p className="mt-5 text-xs tracking-[0.3em] text-[#D4AF37]">LAGNON SHOPPING</p><h1 className="mt-2 font-serif text-3xl">Gestion des clients</h1>
    <p className="mt-2 text-sm text-gray-400">Retrouve tes clients et consulte leurs achats et commandes.</p>
    {message&&<p className="mt-4 text-sm text-amber-300">{message}</p>}
    <div className="mt-7 grid gap-4 sm:grid-cols-3">
      <div className="border border-[#D4AF37]/30 bg-black p-5"><p className="text-xs text-gray-400">Clients enregistrés</p><p className="mt-2 font-serif text-2xl text-[#D4AF37]">{totalCustomers}</p></div>
      <div className="border border-[#D4AF37]/30 bg-black p-5"><p className="text-xs text-gray-400">Commandes non annulées</p><p className="mt-2 font-serif text-2xl text-[#D4AF37]">{activeOrders.length}</p></div>
      <div className="border border-[#D4AF37]/30 bg-black p-5"><p className="text-xs text-gray-400">Total des achats</p><p className="mt-2 font-serif text-2xl text-[#D4AF37]">{money(totalSales)}</p></div>
    </div>
    <div className="mt-8"><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Rechercher par nom ou téléphone…" className="w-full border border-gray-700 bg-[#111] p-3 text-sm outline-none focus:border-[#D4AF37]"/></div>
    {filtered.length===0?<p className="mt-6 border border-white/10 bg-black p-6 text-sm text-gray-400">{orders.length===0?"Aucun client pour le moment. Les clients apparaîtront après leur première commande.":"Aucun client ne correspond à cette recherche."}</p>:
      <div className="mt-5 space-y-3">{filtered.map(c=><article key={c.key} className="border border-white/10 bg-black p-5">
        <div className="flex flex-wrap items-center justify-between gap-4"><div><h2 className="font-medium">{c.name}</h2><p className="mt-1 text-xs text-gray-400">Téléphone : {c.phone||"Non renseigné"} · {c.orders.length} commande(s)</p><p className="mt-1 text-xs text-gray-500">Dernière commande : {new Date(c.lastOrder).toLocaleDateString("fr-FR")}</p></div><div className="text-right"><p className="text-sm text-[#D4AF37]">{money(c.total)}</p><button onClick={()=>setSelected(selected===c.key?null:c.key)} className="mt-2 text-xs text-[#D4AF37] underline">{selected===c.key?"Masquer l’historique":"Voir l’historique"}</button></div></div>
        {selected===c.key&&<div className="mt-5 border-t border-white/10 pt-4"><p className="mb-3 text-xs text-gray-400">Adresse de livraison récente : {c.address||"Non renseignée"}</p><div className="space-y-3">{c.orders.map(o=><div key={o.id} className="flex flex-wrap items-center justify-between gap-3 text-sm"><div><p>{o.order_number||"Commande"}</p><p className="text-xs text-gray-500">{new Date(o.created_at).toLocaleString("fr-FR")} · {statusLabel[o.status]??o.status}</p></div><p className={o.status==="cancelled"?"text-gray-500":"text-[#D4AF37]"}>{money(Number(o.total||0))}{o.status==="cancelled"?" · annulée":""}</p></div>)}</div></div>}
      </article>)}</div>}
    <button onClick={()=>{void load();}} className="mt-7 border border-[#D4AF37] px-5 py-3 text-xs text-[#D4AF37]">ACTUALISER</button>
  </div></main>;
}
