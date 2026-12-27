"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import SiteHeader from "@/components/SiteHeader";

type Product={id:string;nom:string;categorie:string;stock:number;actif:boolean;image_url:string|null};
export default function AdminStockPage(){
  const [items,setItems]=useState<Product[]>([]);
  const [quantities,setQuantities]=useState<Record<string,string>>({});
  const [loading,setLoading]=useState(true);
  const [allowed,setAllowed]=useState(false);
  const [message,setMessage]=useState("");
  const [saving,setSaving]=useState<string|null>(null);
  const [filter,setFilter]=useState("all");
  useEffect(()=>{void load();},[]);
  async function load(){
    const {data:auth}=await supabase.auth.getSession();
    if(!auth.session){setAllowed(false);setLoading(false);return;}
    const {data:admin}=await supabase.rpc("is_lagnon_admin");
    if(!admin){setAllowed(false);setLoading(false);return;}
    setAllowed(true);
    const {data,error}=await supabase.from("produits").select("id,nom,categorie,stock,actif,image_url").order("nom");
    if(error)setMessage("Erreur : "+error.message);
    else {const rows=(data as Product[])??[];setItems(rows);setQuantities(Object.fromEntries(rows.map(p=>[p.id,String(p.stock)])));}
    setLoading(false);
  }
  async function save(p:Product){
    const value=Number(quantities[p.id]);
    if(!Number.isInteger(value)||value<0){setMessage("Entre une quantité entière égale ou supérieure à zéro.");return;}
    setSaving(p.id);setMessage("");
    const {error}=await supabase.from("produits").update({stock:value}).eq("id",p.id);
    if(error)setMessage("Mise à jour impossible : "+error.message);
    else {setItems(prev=>prev.map(x=>x.id===p.id?{...x,stock:value}:x));setMessage("Stock de « "+p.nom+" » mis à jour.");}
    setSaving(null);
  }
  if(loading)return <main className="min-h-screen bg-[#090909] p-10 text-white">Chargement…</main>;
  if(!allowed)return <main className="min-h-screen bg-[#090909] p-10 text-white"><h1 className="text-2xl">Accès réservé aux administrateurs</h1><Link href="/admin" className="mt-4 inline-block text-[#D4AF37] underline">Retour à l’administration</Link></main>;
  const shown=items.filter(p=>filter==="all"||(filter==="low"&&p.stock>0&&p.stock<=5)||(filter==="empty"&&p.stock===0)||(filter==="hidden"&&!p.actif));
  return <main className="min-h-screen bg-[#090909] text-white"><SiteHeader/><div className="mx-auto max-w-6xl px-5 py-10">
    <Link href="/admin" className="text-xs tracking-widest text-[#D4AF37]">← ESPACE ADMIN</Link>
    <h1 className="mt-4 font-serif text-3xl">Gestion du stock</h1><p className="mt-2 text-sm text-gray-400">Mets à jour les quantités disponibles pour chaque produit.</p>
    <div className="mt-6 grid gap-3 sm:grid-cols-3"><div className="border border-[#D4AF37]/30 bg-black p-4"><p className="text-xs text-gray-400">Références produits</p><p className="mt-2 text-2xl text-[#D4AF37]">{items.length}</p></div><div className="border border-amber-500/30 bg-black p-4"><p className="text-xs text-gray-400">Stock faible (1 à 5)</p><p className="mt-2 text-2xl text-amber-300">{items.filter(p=>p.stock>0&&p.stock<=5).length}</p></div><div className="border border-red-500/30 bg-black p-4"><p className="text-xs text-gray-400">Épuisés</p><p className="mt-2 text-2xl text-red-400">{items.filter(p=>p.stock===0).length}</p></div></div>
    <div className="mt-7 flex flex-wrap gap-2">{[["all","Tous"],["low","Stock faible"],["empty","Épuisés"],["hidden","Produits masqués"]].map(([v,l])=><button key={v} onClick={()=>setFilter(v)} className={filter===v?"bg-[#D4AF37] px-4 py-2 text-xs font-bold text-black":"border border-gray-700 px-4 py-2 text-xs text-gray-300"}>{l}</button>)}</div>
    {message&&<p className="mt-4 text-sm text-[#D4AF37]">{message}</p>}
    <div className="mt-5 space-y-3">{shown.length===0?<p className="border border-white/10 p-6 text-sm text-gray-500">Aucun produit dans cette catégorie.</p>:shown.map(p=><article key={p.id} className="flex flex-wrap items-center gap-4 border border-white/10 bg-black p-4">
      {p.image_url?<img src={p.image_url} alt="" className="h-16 w-16 object-cover"/>:<div className="h-16 w-16 bg-[#171717]"/>}
      <div className="min-w-[150px] flex-1"><h2 className="font-medium">{p.nom}</h2><p className="mt-1 text-xs text-gray-500">{p.categorie} · {p.actif?"Visible":"Masqué"}</p><p className={"mt-1 text-xs "+(p.stock===0?"text-red-400":p.stock<=5?"text-amber-300":"text-emerald-400")}>{p.stock===0?"Rupture de stock":p.stock<=5?"Stock faible":"En stock"}</p></div>
      <label className="text-xs text-gray-400">Quantité<input type="number" min="0" step="1" value={quantities[p.id]??String(p.stock)} onChange={e=>setQuantities(prev=>({...prev,[p.id]:e.target.value}))} className="mt-1 block w-24 border border-gray-700 bg-[#111] p-2 text-sm text-white"/></label>
      <button disabled={saving===p.id||Number(quantities[p.id])===p.stock} onClick={()=>void save(p)} className="bg-[#D4AF37] px-4 py-3 text-xs font-bold text-black disabled:opacity-40">{saving===p.id?"…":"ENREGISTRER"}</button>
    </article>)}</div>
    <Link href="/admin" className="mt-8 inline-block border border-[#D4AF37] px-5 py-3 text-xs text-[#D4AF37]">RETOUR À LA GESTION DES PRODUITS</Link>
  </div></main>;
}
