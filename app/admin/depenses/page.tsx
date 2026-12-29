"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import SiteHeader from "@/components/SiteHeader";

type Expense = { id:string; libelle:string; categorie:string; montant:number; date_depense:string; note:string|null };
const money=(n:number)=>new Intl.NumberFormat("fr-FR").format(n)+" FCFA";
const localDate=()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-");};

export default function AdminExpensesPage(){
  const [loading,setLoading]=useState(true);
  const [allowed,setAllowed]=useState(false);
  const [expenses,setExpenses]=useState<Expense[]>([]);
  const [libelle,setLibelle]=useState("");
  const [categorie,setCategorie]=useState("Livraison");
  const [montant,setMontant]=useState("");
  const [dateDepense,setDateDepense]=useState("");
  const [note,setNote]=useState("");
  const [message,setMessage]=useState("");
  const [saving,setSaving]=useState(false);

  useEffect(()=>{setDateDepense(localDate());void load();},[]);
  async function load(){
    const {data:auth}=await supabase.auth.getSession();
    if(!auth.session){setAllowed(false);setLoading(false);return;}
    const {data:admin,error:adminError}=await supabase.rpc("is_lagnon_admin");
    if(adminError||!admin){setAllowed(false);setLoading(false);return;}
    setAllowed(true);
    const {data,error}=await supabase.from("depenses").select("id,libelle,categorie,montant,date_depense,note").order("date_depense",{ascending:false}).order("created_at",{ascending:false});
    if(error)setMessage("Erreur de chargement : "+error.message);
    else setExpenses((data as Expense[])??[]);
    setLoading(false);
  }
  async function addExpense(e:FormEvent){
    e.preventDefault();setSaving(true);setMessage("");
    const amount=Number(montant);
    if(!libelle.trim()||!Number.isFinite(amount)||amount<=0){setMessage("Renseigne un libellé et un montant valide.");setSaving(false);return;}
    const {error}=await supabase.from("depenses").insert({libelle:libelle.trim(),categorie,montant:amount,date_depense:dateDepense,note:note.trim()||null});
    if(error)setMessage("Enregistrement impossible : "+error.message);
    else{setMessage("Dépense enregistrée.");setLibelle("");setMontant("");setNote("");setDateDepense(localDate());await load();}
    setSaving(false);
  }
  async function removeExpense(expense:Expense){
    if(!window.confirm("Supprimer cette dépense : "+expense.libelle+" ?"))return;
    const {error}=await supabase.from("depenses").delete().eq("id",expense.id);
    if(error)setMessage("Suppression impossible : "+error.message);
    else{setMessage("Dépense supprimée.");await load();}
  }
  const total=expenses.reduce((sum,e)=>sum+Number(e.montant||0),0);
  if(loading)return <main className="min-h-screen bg-[#090909] p-10 text-white">Chargement…</main>;
  if(!allowed)return <main className="min-h-screen bg-[#090909] p-10 text-white"><h1 className="text-2xl">Accès réservé aux administrateurs</h1><Link className="mt-4 inline-block text-[#D4AF37] underline" href="/admin">Retour à l’administration</Link></main>;
  return <main className="min-h-screen bg-[#090909] text-white"><SiteHeader/><div className="mx-auto max-w-5xl px-5 py-10">
    <Link href="/admin/tableau-de-bord" className="text-xs tracking-widest text-[#D4AF37]">← TABLEAU DE BORD</Link>
    <p className="mt-5 text-xs tracking-[0.3em] text-[#D4AF37]">LAGNON SHOPPING</p><h1 className="mt-2 font-serif text-3xl">Gestion des dépenses</h1>
    <p className="mt-2 text-sm text-gray-400">Enregistre les frais de la boutique pour calculer le bénéfice net estimé.</p>
    <div className="mt-7 border border-[#D4AF37]/30 bg-black p-5"><p className="text-sm text-gray-400">Total des dépenses enregistrées</p><p className="mt-2 font-serif text-3xl text-[#D4AF37]">{money(total)}</p></div>
    <form onSubmit={addExpense} className="mt-7 grid gap-4 border border-white/10 bg-black p-6 sm:grid-cols-2">
      <h2 className="font-serif text-xl sm:col-span-2">Ajouter une dépense</h2>
      <label className="text-sm">Libellé<input required value={libelle} onChange={e=>setLibelle(e.target.value)} placeholder="Ex. Livraison commande" className="mt-2 w-full border border-gray-700 bg-[#111] p-3"/></label>
      <label className="text-sm">Catégorie<select value={categorie} onChange={e=>setCategorie(e.target.value)} className="mt-2 w-full border border-gray-700 bg-[#111] p-3"><option>Livraison</option><option>Publicité</option><option>Emballage</option><option>Achat de marchandises</option><option>Transport</option><option>Autre</option></select></label>
      <label className="text-sm">Montant (FCFA)<input required type="number" min="1" step="1" value={montant} onChange={e=>setMontant(e.target.value)} className="mt-2 w-full border border-gray-700 bg-[#111] p-3"/></label>
      <label className="text-sm">Date de la dépense<input required type="date" value={dateDepense} onChange={e=>setDateDepense(e.target.value)} className="mt-2 w-full border border-gray-700 bg-[#111] p-3"/></label>
      <label className="text-sm sm:col-span-2">Note (facultatif)<textarea rows={2} value={note} onChange={e=>setNote(e.target.value)} className="mt-2 w-full border border-gray-700 bg-[#111] p-3"/></label>
      <button disabled={saving} className="bg-[#D4AF37] px-6 py-3 text-sm font-bold text-black disabled:opacity-50 sm:col-span-2">{saving?"ENREGISTREMENT…":"ENREGISTRER LA DÉPENSE"}</button>
      {message&&<p className="text-sm text-[#D4AF37] sm:col-span-2">{message}</p>}
    </form>
    <section className="mt-10"><div className="flex items-center justify-between gap-3"><h2 className="font-serif text-xl">Historique des dépenses</h2><button onClick={()=>{setLoading(true);void load();}} className="border border-[#D4AF37] px-4 py-2 text-xs text-[#D4AF37]">ACTUALISER</button></div>
      {expenses.length===0?<p className="mt-5 text-sm text-gray-500">Aucune dépense enregistrée.</p>:<div className="mt-4 space-y-3">{expenses.map(e=><article key={e.id} className="flex flex-wrap items-center justify-between gap-3 border border-white/10 bg-black p-4"><div><p className="font-medium">{e.libelle}</p><p className="mt-1 text-xs text-gray-500">{e.categorie} · {new Date(e.date_depense+"T12:00:00").toLocaleDateString("fr-FR")}{e.note?" · "+e.note:""}</p></div><div className="flex items-center gap-4"><p className="text-sm text-[#D4AF37]">{money(Number(e.montant))}</p><button onClick={()=>void removeExpense(e)} className="text-xs text-red-400 underline">Supprimer</button></div></article>)}</div>}
    </section>
  </div></main>;
}
