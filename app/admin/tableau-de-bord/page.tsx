"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import SiteHeader from "@/components/SiteHeader";

type OrderItem = { quantity:number; unit_price:number; purchase_price:number | null };
type Order = { id:string; order_number:string; customer_name:string; total:number; status:string; created_at:string; order_items:OrderItem[] };
type Product = { id:string; nom:string; stock:number; actif:boolean };
type Expense = { id:string; libelle:string; montant:number; date_depense:string };
const money=(n:number)=>new Intl.NumberFormat("fr-FR").format(n)+" FCFA";

export default function AdminDashboardPage(){
  const [loading,setLoading]=useState(true);
  const [allowed,setAllowed]=useState(false);
  const [orders,setOrders]=useState<Order[]>([]);
  const [products,setProducts]=useState<Product[]>([]);
  const [expenses,setExpenses]=useState<Expense[]>([]);
  const [message,setMessage]=useState("");

  useEffect(()=>{ void load(); },[]);
  async function load(){
    const {data:auth}=await supabase.auth.getSession();
    if(!auth.session){setAllowed(false);setLoading(false);return;}
    const {data:admin}=await supabase.rpc("is_lagnon_admin");
    if(!admin){setAllowed(false);setLoading(false);return;}
    setAllowed(true);
    const [o,p,e]=await Promise.all([
      supabase.from("orders").select("id,order_number,customer_name,total,status,created_at,order_items(quantity,unit_price,purchase_price)").order("created_at",{ascending:false}),
      supabase.from("produits").select("id,nom,stock,actif"),
      supabase.from("depenses").select("id,libelle,montant,date_depense")
    ]);
    if(o.error)setMessage("Commandes : "+o.error.message);
    else setOrders((o.data as Order[])??[]);
    if(p.error)setMessage("Produits : "+p.error.message);
    else setProducts((p.data as Product[])??[]);
    if(e.error)setMessage("Dépenses : "+e.error.message);
    else setExpenses((e.data as Expense[])??[]);
    setLoading(false);
  }
  if(loading)return <main className="min-h-screen bg-[#090909] p-10 text-white">Chargement…</main>;
  if(!allowed)return <main className="min-h-screen bg-[#090909] p-10 text-white"><h1 className="text-2xl">Accès réservé aux administrateurs</h1><Link className="mt-4 inline-block text-[#D4AF37] underline" href="/admin">Retour à l’administration</Link></main>;
  const pending=orders.filter(o=>["pending","confirmed","preparing"].includes(o.status)).length;
  const revenue=orders.filter(o=>o.status!=="cancelled").reduce((s,o)=>s+Number(o.total||0),0);
  const low=products.filter(p=>p.actif&&Number(p.stock)<=5);
  const now=new Date();
  const todayStart=new Date(now.getFullYear(),now.getMonth(),now.getDate());
  const weekStart=new Date(todayStart);
  weekStart.setDate(todayStart.getDate()-((todayStart.getDay()+6)%7));
  const monthStart=new Date(now.getFullYear(),now.getMonth(),1);
  const monthEnd=new Date(now.getFullYear(),now.getMonth()+1,1);
  const previousMonthStart=new Date(now.getFullYear(),now.getMonth()-1,1);
  const statsFor=(start:Date,end:Date)=>{
    const periodOrders=orders.filter(o=>o.status!=="cancelled"&&new Date(o.created_at)>=start&&new Date(o.created_at)<end);
    const items=periodOrders.flatMap(o=>o.order_items??[]);
    const knownItems=items.filter(i=>i.purchase_price!==null&&i.purchase_price!==undefined);
    return {
      revenue:periodOrders.reduce((s,o)=>s+Number(o.total||0),0),
      cost:knownItems.reduce((s,i)=>s+Number(i.purchase_price)*Number(i.quantity),0),
      profit:knownItems.reduce((s,i)=>s+(Number(i.unit_price)-Number(i.purchase_price))*Number(i.quantity),0),
      count:periodOrders.length,
      missing:items.length-knownItems.length
    };
  };
  const expensesFor=(start:Date,end:Date)=>expenses.filter(e=>{const d=new Date(e.date_depense+"T12:00:00");return d>=start&&d<end;}).reduce((sum,e)=>sum+Number(e.montant||0),0);
  const currentMonth=statsFor(monthStart,monthEnd);
  const previousMonth=statsFor(previousMonthStart,monthStart);
  const reportRows=[
    ["Chiffre d’affaires",money(currentMonth.revenue),money(previousMonth.revenue)],
    ["Coût d’achat connu",money(currentMonth.cost),money(previousMonth.cost)],
    ["Bénéfice brut estimé",money(currentMonth.profit),money(previousMonth.profit)],
    ["Dépenses",money(expensesFor(monthStart,monthEnd)),money(expensesFor(previousMonthStart,monthStart))],
    ["Bénéfice net estimé",money(currentMonth.profit-expensesFor(monthStart,monthEnd)),money(previousMonth.profit-expensesFor(previousMonthStart,monthStart))],
    ["Nombre de commandes",String(currentMonth.count),String(previousMonth.count)]
  ];
  const monthlyHistory=Array.from({length:12},(_,index)=>{
    const start=new Date(now.getFullYear(),now.getMonth()-11+index,1);
    const end=new Date(now.getFullYear(),now.getMonth()-10+index,1);
    const stats=statsFor(start,end);
    const expenseTotal=expensesFor(start,end);
    return {label:start.toLocaleDateString("fr-FR",{month:"short"}),fullLabel:start.toLocaleDateString("fr-FR",{month:"long",year:"numeric"}),revenue:stats.revenue,expenses:expenseTotal,profit:stats.profit-expenseTotal};
  });
  const chartMax=Math.max(1,...monthlyHistory.flatMap(m=>[m.revenue,m.expenses,Math.max(0,m.profit)]));
  const revenueSince=(start:Date)=>orders
    .filter(o=>o.status!=="cancelled"&&new Date(o.created_at)>=start)
    .reduce((sum,o)=>sum+Number(o.total||0),0);
  const periodRevenue=[
    ["Aujourd’hui",money(revenueSince(todayStart))],
    ["Cette semaine",money(revenueSince(weekStart))],
    ["Ce mois-ci",money(revenueSince(monthStart))]
  ];
  const profitFor=(start?:Date)=>orders
    .filter(o=>o.status!=="cancelled"&&(!start||new Date(o.created_at)>=start))
    .reduce((sum,o)=>sum+(o.order_items??[]).reduce((itemSum,item)=>{
      if(item.purchase_price===null||item.purchase_price===undefined)return itemSum;
      return itemSum+(Number(item.unit_price)-Number(item.purchase_price))*Number(item.quantity);
    },0),0);
  const knownCostItems=orders.filter(o=>o.status!=="cancelled").flatMap(o=>o.order_items??[]).filter(item=>item.purchase_price!==null&&item.purchase_price!==undefined).length;
  const totalItems=orders.filter(o=>o.status!=="cancelled").flatMap(o=>o.order_items??[]).length;
  const periodProfits=[
    ["Aujourd’hui",money(profitFor(todayStart))],
    ["Cette semaine",money(profitFor(weekStart))],
    ["Ce mois-ci",money(profitFor(monthStart))],
    ["Total",money(profitFor())]
  ];
  const cards=[["Chiffre d’affaires",money(revenue)],["Commandes",String(orders.length)],["À traiter",String(pending)],["Produits en stock faible",String(low.length)]];
  return <main className="min-h-screen bg-[#090909] text-white"><SiteHeader/><div className="mx-auto max-w-6xl px-5 py-10">
    <Link href="/admin" className="text-xs tracking-widest text-[#D4AF37]">← ESPACE ADMIN</Link>
    <div className="mt-4 flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs tracking-[0.3em] text-[#D4AF37]">LAGNON SHOPPING</p><h1 className="mt-2 font-serif text-3xl">Tableau de bord</h1><p className="mt-2 text-sm text-gray-400">Vue générale de l’activité de la boutique.</p></div><button onClick={()=>{setLoading(true);void load();}} className="border border-[#D4AF37] px-4 py-2 text-xs text-[#D4AF37]">ACTUALISER</button></div>
    {message&&<p className="mt-4 text-sm text-amber-300">{message}</p>}
    <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{cards.map(([label,value])=><div key={label} className="border border-[#D4AF37]/30 bg-black p-5"><p className="text-xs text-gray-400">{label}</p><p className="mt-3 font-serif text-2xl text-[#D4AF37]">{value}</p></div>)}</div>
    <section className="mt-8">
      <h2 className="mb-4 font-serif text-xl">Détail du chiffre d’affaires</h2>
      <div className="grid gap-4 sm:grid-cols-3">{periodRevenue.map(([label,value])=><div key={label} className="border border-[#D4AF37]/30 bg-black p-5"><p className="text-xs text-gray-400">{label}</p><p className="mt-3 font-serif text-2xl text-[#D4AF37]">{value}</p></div>)}</div>
    </section>
    <section className="mt-8">
      <h2 className="mb-2 font-serif text-xl">Rapport financier mensuel</h2>
      <p className="mb-4 text-xs text-gray-500">Comparaison du mois en cours avec le mois précédent. Les commandes annulées sont exclues.</p>
      <div className="overflow-x-auto border border-[#D4AF37]/30 bg-black">
        <table className="w-full min-w-[560px] text-left text-sm">
          <thead className="border-b border-white/10 text-xs text-gray-500"><tr><th className="p-4">Indicateur</th><th className="p-4 text-right">{now.toLocaleDateString("fr-FR",{month:"long",year:"numeric"})}</th><th className="p-4 text-right">{previousMonthStart.toLocaleDateString("fr-FR",{month:"long",year:"numeric"})}</th></tr></thead>
          <tbody>{reportRows.map(([label,current,previous])=><tr key={label} className="border-b border-white/10 last:border-0"><td className="p-4 text-gray-300">{label}</td><td className="p-4 text-right text-[#D4AF37]">{current}</td><td className="p-4 text-right text-gray-300">{previous}</td></tr>)}</tbody>
        </table>
      </div>
      {currentMonth.missing>0&&<p className="mt-3 text-xs text-amber-300">{currentMonth.missing} ligne(s) du mois en cours sans prix d’achat : le coût et le bénéfice sont partiels.</p>}
      <p className="mt-2 text-xs text-gray-500">Le bénéfice net estimé déduit les dépenses que tu as enregistrées. Pense à saisir toutes les charges pour obtenir un résultat fiable.</p>
    </section>
    <section className="mt-8">
    <section className="mt-8 border border-[#D4AF37]/30 bg-black p-5">
      <h2 className="font-serif text-xl">Évolution financière sur 12 mois</h2>
      <p className="mt-2 text-xs text-gray-500">Chiffre d’affaires, dépenses et bénéfice net estimé, mois par mois.</p>
      <div className="mt-6 flex flex-wrap gap-4 text-xs text-gray-300"><span className="flex items-center gap-2"><i className="h-2.5 w-2.5 bg-[#D4AF37]"/>Chiffre d’affaires</span><span className="flex items-center gap-2"><i className="h-2.5 w-2.5 bg-[#6688B8]"/>Dépenses</span><span className="flex items-center gap-2"><i className="h-2.5 w-2.5 bg-[#5E9B72]"/>Bénéfice net</span></div>
      <div className="mt-5 grid grid-cols-12 items-end gap-2 border-b border-white/10 pb-2" style={{height:"220px"}}>{monthlyHistory.map(m=><div key={m.fullLabel} className="flex h-full min-w-0 flex-col justify-end gap-1"><div className="flex h-full items-end justify-center gap-[2px]">{[[m.revenue,"#D4AF37"],[m.expenses,"#6688B8"],[Math.max(0,m.profit),"#5E9B72"]].map(([value,color],i)=><div key={i} title={i===0?"Chiffre d’affaires":i===1?"Dépenses":"Bénéfice net"} className="w-full rounded-t-sm" style={{height:`${Math.max(2,Number(value)/chartMax*100)}%`,backgroundColor:String(color)}}/>)}</div><span className="truncate text-center text-[9px] text-gray-500">{m.label}</span></div>)}</div>
      <div className="mt-5 overflow-x-auto"><table className="w-full min-w-[560px] text-left text-xs"><thead className="text-gray-500"><tr><th className="py-2">Mois</th><th className="py-2 text-right">Chiffre d’affaires</th><th className="py-2 text-right">Dépenses</th><th className="py-2 text-right">Bénéfice net estimé</th></tr></thead><tbody>{monthlyHistory.map(m=><tr key={m.fullLabel} className="border-t border-white/10"><td className="py-3 capitalize text-gray-300">{m.fullLabel}</td><td className="py-3 text-right text-[#D4AF37]">{money(m.revenue)}</td><td className="py-3 text-right text-[#8CAAD3]">{money(m.expenses)}</td><td className="py-3 text-right text-[#7FB58E]">{money(m.profit)}</td></tr>)}</tbody></table></div>
      <p className="mt-3 text-[11px] text-gray-500">Le bénéfice net est estimé à partir des prix d’achat connus et des dépenses saisies. Les lignes sans prix d’achat sont exclues du bénéfice brut.</p>
    </section>
      <h2 className="mb-2 font-serif text-xl">Bénéfices bruts estimés</h2>
      <p className="mb-4 text-xs text-gray-500">Calculés sur les commandes non annulées, à partir des prix d’achat enregistrés.</p>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{periodProfits.map(([label,value])=><div key={label} className="border border-[#D4AF37]/30 bg-black p-5"><p className="text-xs text-gray-400">{label}</p><p className="mt-3 font-serif text-2xl text-[#D4AF37]">{value}</p></div>)}</div>
      {totalItems>knownCostItems&&<p className="mt-3 text-xs text-amber-300">{totalItems-knownCostItems} ligne(s) de commande ancienne(s) sans prix d’achat enregistré ne sont pas incluses dans le calcul.</p>}
    </section>
    <div className="mt-10 grid gap-6 lg:grid-cols-2">
      <section className="border border-white/10 bg-black p-5"><div className="flex items-center justify-between gap-3"><h2 className="font-serif text-xl">Commandes récentes</h2><Link href="/admin/commandes" className="text-xs text-[#D4AF37] underline">Voir tout</Link></div>
      {orders.length===0?<p className="mt-5 text-sm text-gray-500">Aucune commande pour le moment.</p>:<div className="mt-4 space-y-3">{orders.slice(0,5).map(o=><div key={o.id} className="flex justify-between gap-3 border-t border-white/10 pt-3 text-sm"><div><p>{o.order_number||"Commande"}</p><p className="text-xs text-gray-500">{o.customer_name} · {new Date(o.created_at).toLocaleDateString("fr-FR")}</p></div><p className="whitespace-nowrap text-[#D4AF37]">{money(Number(o.total))}</p></div>)}</div>}</section>
      <section className="border border-white/10 bg-black p-5"><div className="flex items-center justify-between gap-3"><h2 className="font-serif text-xl">Alertes de stock</h2><Link href="/admin/stock" className="text-xs text-[#D4AF37] underline">Gérer le stock</Link></div>
      {low.length===0?<p className="mt-5 text-sm text-gray-500">Aucune alerte. Tous les produits ont plus de 5 unités.</p>:<div className="mt-4 space-y-3">{low.slice(0,8).map(p=><div key={p.id} className="flex justify-between border-t border-white/10 pt-3 text-sm"><span>{p.nom}</span><span className={p.stock===0?"text-red-400":"text-amber-300"}>{p.stock} unité(s)</span></div>)}</div>}</section>
    </div>
    <div className="mt-8 flex flex-wrap gap-3"><Link href="/admin" className="bg-[#D4AF37] px-5 py-3 text-xs font-bold text-black">AJOUTER UN PRODUIT</Link><Link href="/admin/stock" className="border border-[#D4AF37] px-5 py-3 text-xs text-[#D4AF37]">GESTION DU STOCK</Link><Link href="/admin/commandes" className="border border-[#D4AF37] px-5 py-3 text-xs text-[#D4AF37]">COMMANDES</Link><Link href="/admin/historique-benefices" className="border border-[#D4AF37] px-5 py-3 text-xs text-[#D4AF37]">HISTORIQUE DES BÉNÉFICES</Link><Link href="/admin/depenses" className="border border-[#D4AF37] px-5 py-3 text-xs text-[#D4AF37]">GESTION DES DÉPENSES</Link><Link href="/admin/clients" className="border border-[#D4AF37] px-5 py-3 text-xs text-[#D4AF37]">GESTION DES CLIENTS</Link></div>
  </div></main>;
}
