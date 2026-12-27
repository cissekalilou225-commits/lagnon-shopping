"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

type Order = {
  id: string;
  order_number: string;
  customer_name: string;
  customer_phone: string;
  delivery_address: string;
  total: number;
  status: string;
  created_at: string;
  order_items: { product_name: string; quantity: number; unit_price: number }[];
};

const labels: Record<string,string> = {
  pending: "En attente", confirmed: "Confirmée", preparing: "En préparation",
  shipped: "Expédiée", delivered: "Livrée", cancelled: "Annulée"
};
const money = (n:number) => new Intl.NumberFormat("fr-FR").format(n) + " FCFA";

export default function AdminOrdersPage() {
  const [orders,setOrders] = useState<Order[]>([]);
  const [loading,setLoading] = useState(true);
  const [message,setMessage] = useState("");
  const [allowed,setAllowed] = useState(false);

  async function load() {
    const { data: auth } = await supabase.auth.getSession();
    if (!auth.session) { setAllowed(false); setLoading(false); return; }
    const { data: admin } = await supabase.rpc("is_lagnon_admin");
    if (!admin) { setAllowed(false); setLoading(false); return; }
    setAllowed(true);
    const { data,error } = await supabase.from("orders")
      .select("id,order_number,customer_name,customer_phone,delivery_address,total,status,created_at,order_items(product_name,quantity,unit_price)")
      .order("created_at",{ascending:false});
    if (error) setMessage("Erreur : " + error.message);
    else setOrders((data as Order[]) ?? []);
    setLoading(false);
  }

  useEffect(() => { void load(); }, []);

  async function updateStatus(orderId:string,status:string) {
    setMessage("Mise à jour…");
    const { error } = await supabase.from("orders").update({status,updated_at:new Date().toISOString()}).eq("id",orderId);
    if (error) setMessage("Modification impossible : " + error.message);
    else { setMessage("Statut mis à jour."); await load(); }
  }

  if (loading) return <main className="min-h-screen bg-[#090909] p-10 text-white">Chargement…</main>;
  if (!allowed) return <main className="min-h-screen bg-[#090909] p-10 text-white"><div className="mx-auto max-w-xl border border-red-500/30 bg-black p-8"><h1 className="font-serif text-2xl">Accès réservé aux administrateurs</h1><p className="mt-3 text-sm text-gray-400">Connecte-toi avec un compte administrateur autorisé.</p><Link href="/admin" className="mt-5 inline-block text-[#D4AF37] underline">Aller à l’administration</Link></div></main>;

  return <main className="min-h-screen bg-[#090909] px-5 py-10 text-white"><div className="mx-auto max-w-6xl">
    <Link href="/admin" className="text-xs tracking-widest text-[#D4AF37]">← ESPACE ADMIN</Link>
    <h1 className="mt-5 font-serif text-3xl">Gestion des commandes</h1>
    <p className="mt-2 text-sm text-gray-400">Commandes clients enregistrées sur la boutique.</p>
    {message && <p className="mt-4 text-sm text-[#D4AF37]">{message}</p>}
    {orders.length === 0 ? <p className="mt-8 border border-white/10 p-6 text-sm text-gray-400">Aucune commande enregistrée.</p> :
      <div className="mt-8 space-y-5">{orders.map(order => <article key={order.id} className="border border-[#D4AF37]/25 bg-black p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div><p className="text-xs text-[#D4AF37]">{order.order_number}</p><h2 className="mt-1 text-lg">{order.customer_name}</h2><p className="mt-1 text-xs text-gray-500">{new Date(order.created_at).toLocaleString("fr-FR")}</p></div>
          <div className="text-right"><p className="font-semibold text-[#D4AF37]">{money(Number(order.total))}</p><select value={order.status} onChange={e=>void updateStatus(order.id,e.target.value)} className="mt-2 border border-gray-700 bg-[#111] p-2 text-xs">{Object.entries(labels).map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></div>
        </div>
        <div className="mt-4 grid gap-2 border-t border-white/10 pt-4 text-sm text-gray-300 md:grid-cols-2"><p>Téléphone : {order.customer_phone}</p><p>Livraison : {order.delivery_address}</p></div>
        <div className="mt-4 space-y-1 text-sm text-gray-400">{(order.order_items??[]).map((item,i)=><p key={i}>{item.product_name} × {item.quantity} — {money(item.unit_price*item.quantity)}</p>)}</div>
      </article>)}</div>}
  </div></main>;
}
