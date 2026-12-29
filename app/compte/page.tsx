"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import SiteHeader from "@/components/SiteHeader";

type Order = {
  id: string;
  order_number: string;
  total: number;
  status: string;
  created_at: string;
  order_items: { product_name: string; quantity: number; unit_price: number }[];
};

const statusLabels: Record<string, string> = {
  pending: "En attente de confirmation",
  confirmed: "Confirmée",
  preparing: "En préparation",
  shipped: "Expédiée",
  delivered: "Livrée",
  cancelled: "Annulée",
};
const money = (n: number) => new Intl.NumberFormat("fr-FR").format(n) + " FCFA";

export default function AccountPage() {
  const [session, setSession] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [orders, setOrders] = useState<Order[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordMessage, setPasswordMessage] = useState("");
  const [passwordSaving, setPasswordSaving] = useState(false);

  async function loadOrders() {
    setOrdersLoading(true);
    const { data, error } = await supabase
      .from("orders")
      .select("id, order_number, total, status, created_at, order_items(product_name, quantity, unit_price)")
      .order("created_at", { ascending: false });
    if (error) setMessage("Impossible de charger les commandes : " + error.message);
    else setOrders((data as Order[]) ?? []);
    setOrdersLoading(false);
  }

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setLoading(false);
      if (data.session) void loadOrders();
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, next) => {
      setSession(next);
      if (next) void loadOrders();
      else setOrders([]);
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setMessage(mode === "login" ? "Connexion…" : "Création du compte…");
    const digits = phone.replace(/\D/g, "");
    const normalizedPhone = digits.startsWith("225") ? "+" + digits : "+225" + digits;
    if (!/^\+225\d{10}$/.test(normalizedPhone)) {
      setMessage("Entre un numéro ivoirien valide : +225 suivi de 10 chiffres.");
      return;
    }
    // Use a private deterministic email alias so customers can use phone + password
    // without enabling Supabase SMS/phone OTP.
    const phoneAlias = normalizedPhone.replace(/\D/g, "") + "@clients.lagnon.invalid";
    if (mode === "signup") {
      const { data, error } = await supabase.auth.signUp({
        email: phoneAlias,
        password,
        options: { data: { full_name: name.trim(), phone: normalizedPhone } },
      });
      if (error) setMessage("Création impossible : " + error.message);
      else if (!data.session) setMessage("La confirmation par e-mail est encore activée dans Supabase. Il faut la désactiver pour permettre une inscription immédiate sans message.");
      else setMessage("Compte créé avec succès. Tu peux maintenant te connecter avec ton numéro et ton mot de passe.");
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email: phoneAlias, password });
      setMessage(error ? "Connexion impossible : vérifie ton numéro et ton mot de passe." : "Connexion réussie.");
    }
  }

  async function changePassword(e: FormEvent) {
    e.preventDefault();
    setPasswordMessage("");
    if (newPassword.length < 8) {
      setPasswordMessage("Le nouveau mot de passe doit contenir au moins 8 caractères.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordMessage("Les deux nouveaux mots de passe ne correspondent pas.");
      return;
    }
    const email = session?.user?.email;
    if (!email) {
      setPasswordMessage("Impossible de vérifier ce compte. Reconnecte-toi puis réessaie.");
      return;
    }
    setPasswordSaving(true);
    const { error: verifyError } = await supabase.auth.signInWithPassword({ email, password: currentPassword });
    if (verifyError) {
      setPasswordMessage("Ton mot de passe actuel est incorrect.");
      setPasswordSaving(false);
      return;
    }
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) setPasswordMessage("Modification impossible : " + error.message);
    else {
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setPasswordMessage("Ton mot de passe a été modifié avec succès.");
    }
    setPasswordSaving(false);
  }

  async function signOut() {
    await supabase.auth.signOut();
    setSession(null);
    setOrders([]);
    setMessage("Tu es déconnecté.");
  }

  if (loading) return <main className="min-h-screen bg-[#090909] p-10 text-white">Chargement…</main>;

  return (
    <main className="min-h-screen bg-[#090909] text-white">
      <SiteHeader />
      <div className="px-5 py-12">
      <div className="mx-auto max-w-4xl">
        <Link href="/" className="text-xs tracking-widest text-[#D4AF37]">← RETOUR À LA BOUTIQUE</Link>
        <p className="mt-10 text-xs tracking-[0.3em] text-[#D4AF37]">LAGNON SHOPPING</p>
        <h1 className="mt-3 font-serif text-4xl">Mon compte</h1>
        {session ? (
          <>
            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border border-[#D4AF37]/30 bg-black p-5">
              <div><p className="text-sm text-gray-400">Connecté avec</p><p className="mt-1">{session.user.user_metadata?.phone ?? session.user.phone ?? "Compte client"}</p></div>
              <button onClick={signOut} className="border border-[#D4AF37] px-5 py-3 text-xs tracking-widest text-[#D4AF37]">DÉCONNEXION</button>
            </div>
            <section id="mot-de-passe" className="mt-8 max-w-xl scroll-mt-28 border border-[#D4AF37]/30 bg-black p-6">
              <h2 className="font-serif text-2xl text-[#D4AF37]">Modifier mon mot de passe</h2>
              <p className="mt-2 text-sm text-gray-400">Saisis ton mot de passe actuel, puis choisis-en un nouveau.</p>
              <form onSubmit={changePassword} className="mt-5 space-y-4">
                <label className="block text-sm">Mot de passe actuel
                  <input type="password" autoComplete="current-password" required value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} className="mt-2 w-full border border-gray-700 bg-[#111] p-3" />
                </label>
                <label className="block text-sm">Nouveau mot de passe
                  <input type="password" autoComplete="new-password" minLength={8} required value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="mt-2 w-full border border-gray-700 bg-[#111] p-3" />
                </label>
                <label className="block text-sm">Confirmer le nouveau mot de passe
                  <input type="password" autoComplete="new-password" minLength={8} required value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="mt-2 w-full border border-gray-700 bg-[#111] p-3" />
                </label>
                <button disabled={passwordSaving} className="w-full bg-[#D4AF37] p-3 text-sm font-bold text-black disabled:opacity-50">{passwordSaving ? "MODIFICATION…" : "MODIFIER LE MOT DE PASSE"}</button>
                {passwordMessage && <p role="status" className="text-sm text-[#D4AF37]">{passwordMessage}</p>}
              </form>
            </section>
            <section className="mt-10">
              <h2 className="font-serif text-2xl text-[#D4AF37]">Mes commandes</h2>
              {ordersLoading ? <p className="mt-5 text-gray-400">Chargement des commandes…</p> : orders.length === 0 ? (
                <p className="mt-5 border border-white/10 p-6 text-sm text-gray-400">Aucune commande enregistrée pour le moment.</p>
              ) : (
                <div className="mt-5 space-y-4">
                  {orders.map((order) => (
                    <article key={order.id} className="border border-white/10 bg-black p-5">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div><p className="text-xs text-[#D4AF37]">{order.order_number}</p><p className="mt-1 text-xs text-gray-500">{new Date(order.created_at).toLocaleDateString("fr-FR")}</p></div>
                        <span className="border border-[#D4AF37]/50 px-3 py-1 text-xs text-[#D4AF37]">{statusLabels[order.status] ?? order.status}</span>
                      </div>
                      <div className="mt-4 space-y-2 text-sm text-gray-300">
                        {(order.order_items ?? []).map((item, index) => <p key={index}>{item.product_name} × {item.quantity} — {money(item.unit_price * item.quantity)}</p>)}
                      </div>
                      <p className="mt-4 border-t border-white/10 pt-3 text-right font-semibold text-[#D4AF37]">Total : {money(Number(order.total))}</p>
                    </article>
                  ))}
                </div>
              )}
            </section>
          </>
        ) : (
          <form onSubmit={submit} className="mt-8 max-w-md border border-[#D4AF37]/30 bg-black p-7">
            <div className="mb-6 flex border-b border-white/10">
              <button type="button" onClick={() => { setMode("login"); setMessage(""); }} className={`flex-1 pb-3 text-sm ${mode === "login" ? "border-b-2 border-[#D4AF37] text-[#D4AF37]" : "text-gray-500"}`}>Connexion</button>
              <button type="button" onClick={() => { setMode("signup"); setMessage(""); }} className={`flex-1 pb-3 text-sm ${mode === "signup" ? "border-b-2 border-[#D4AF37] text-[#D4AF37]" : "text-gray-500"}`}>Créer un compte</button>
            </div>
            {mode === "signup" && <label className="mb-4 block text-sm">Nom complet<input required value={name} onChange={(e) => setName(e.target.value)} className="mt-2 w-full border border-gray-700 bg-[#111] p-3" /></label>}
            <label className="mb-4 block text-sm">Numéro de téléphone ivoirien
              <input type="tel" inputMode="tel" autoComplete="tel" required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+225 07 00 00 00 00" className="mt-2 w-full border border-gray-700 bg-[#111] p-3" />
              <span className="mt-1 block text-xs text-gray-500">Indicatif +225, suivi de 10 chiffres.</span>
            </label>
            <label className="block text-sm">Mot de passe<input type="password" minLength={6} required value={password} onChange={(e) => setPassword(e.target.value)} className="mt-2 w-full border border-gray-700 bg-[#111] p-3" /></label>
            <button className="mt-6 w-full bg-[#D4AF37] p-3 text-sm font-bold text-black">{mode === "login" ? "SE CONNECTER" : "CRÉER MON COMPTE"}</button>
            {message && <p className="mt-4 text-sm text-[#D4AF37]">{message}</p>}
          </form>
        )}
      </div>
      </div>
    </main>
  );
}
