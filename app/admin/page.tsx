"use client";

import { FormEvent, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import SiteHeader from "@/components/SiteHeader";

type Product = { id: string; nom: string; description: string | null; prix: number; ancien_prix: number | null; categorie: string; image_url: string | null; stock: number; actif: boolean };
const emptyForm = { nom: "", description: "", prix: "", ancien_prix: "", categorie: "Femme", stock: "1", actif: true };

export default function AdminPage() {
  const [session, setSession] = useState<any>(null);
  const [checking, setChecking] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [products, setProducts] = useState<Product[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [photo, setPhoto] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminChecking, setAdminChecking] = useState(true);
  const [adminEmails, setAdminEmails] = useState<string[]>([]);
  const [newAdminEmail, setNewAdminEmail] = useState("");
  const [adminMessage, setAdminMessage] = useState("");

  async function loadAdminAccess() {
    const { data: allowed, error: allowedError } = await supabase.rpc("is_lagnon_admin");
    if (allowedError || !allowed) { setIsAdmin(false); setProducts([]); setMessage("Ce compte n’est pas autorisé à accéder à l’administration."); setAdminChecking(false); return; }
    setIsAdmin(true);
    setAdminChecking(false);
    const { data, error } = await supabase.rpc("list_lagnon_admins");
    if (error) setAdminMessage("Chargement des administrateurs impossible : " + error.message);
    else setAdminEmails((data ?? []).map((row: { email: string }) => row.email));
  }

  async function loadProducts() {
    const { data, error } = await supabase.from("produits").select("*").order("created_at", { ascending: false });
    if (error) setMessage("Erreur de chargement : " + error.message);
    else setProducts((data as Product[]) ?? []);
  }

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => { setSession(data.session); setChecking(false); if (data.session) { loadAdminAccess(); loadProducts(); } });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, next) => {
      setSession(next);
      if (next) { setAdminChecking(true); loadAdminAccess(); loadProducts(); } else { setProducts([]); setIsAdmin(false); setAdminEmails([]); setAdminChecking(false); }
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  async function signIn(e: FormEvent) {
    e.preventDefault(); setMessage("Connexion en cours…");
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setMessage(error ? "Connexion impossible : vérifie ton adresse et ton mot de passe." : "Connexion réussie.");
  }

  async function signOut() { await supabase.auth.signOut(); setMessage("Déconnexion effectuée."); }

  async function addAdmin(e: FormEvent) {
    e.preventDefault(); setAdminMessage("Ajout en cours…");
    const { error } = await supabase.rpc("add_lagnon_admin", { p_email: newAdminEmail.trim() });
    if (error) setAdminMessage(error.message);
    else { setAdminMessage("Administrateur ajouté."); setNewAdminEmail(""); await loadAdminAccess(); }
  }

  async function removeAdmin(targetEmail: string) {
    if (!window.confirm("Retirer les droits administrateur de " + targetEmail + " ?")) return;
    const { error } = await supabase.rpc("remove_lagnon_admin", { p_email: targetEmail });
    if (error) setAdminMessage(error.message);
    else { setAdminMessage("Accès administrateur retiré."); await loadAdminAccess(); }
  }

  function edit(product: Product) {
    setEditingId(product.id);
    setForm({ nom: product.nom, description: product.description ?? "", prix: String(product.prix), ancien_prix: product.ancien_prix ? String(product.ancien_prix) : "", categorie: product.categorie, stock: String(product.stock), actif: product.actif });
    setPhoto(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function resetForm() { setEditingId(null); setForm(emptyForm); setPhoto(null); }

  async function saveProduct(e: FormEvent) {
    e.preventDefault(); setSaving(true); setMessage("");
    try {
      let image_url: string | null = null;
      if (editingId) image_url = products.find((p) => p.id === editingId)?.image_url ?? null;
      if (photo) {
        const ext = photo.name.split(".").pop()?.toLowerCase() || "jpg";
        const path = Date.now() + "-" + Math.random().toString(36).slice(2) + "." + ext;
        const { error: uploadError } = await supabase.storage.from("produits").upload(path, photo, { upsert: false });
        if (uploadError) throw uploadError;
        const { data } = supabase.storage.from("produits").getPublicUrl(path);
        image_url = data.publicUrl;
      }
      const payload = { nom: form.nom.trim(), description: form.description.trim() || null, prix: Number(form.prix), ancien_prix: form.ancien_prix ? Number(form.ancien_prix) : null, categorie: form.categorie, stock: Number(form.stock), actif: form.actif, image_url };
      if (!payload.nom || !Number.isFinite(payload.prix) || payload.prix <= 0 || !Number.isInteger(payload.stock) || payload.stock < 0) throw new Error("Vérifie le nom, le prix et le stock.");
      const result = editingId ? await supabase.from("produits").update(payload).eq("id", editingId) : await supabase.from("produits").insert(payload);
      if (result.error) throw result.error;
      setMessage(editingId ? "Produit modifié avec succès." : "Produit ajouté avec succès.");
      resetForm(); await loadProducts();
    } catch (error: any) { setMessage(error.message || "Une erreur est survenue."); }
    finally { setSaving(false); }
  }

  async function removeProduct(product: Product) {
    if (!window.confirm("Supprimer « " + product.nom + " » ?")) return;
    const { error } = await supabase.from("produits").delete().eq("id", product.id);
    if (error) setMessage("Suppression impossible : " + error.message);
    else { setMessage("Produit supprimé."); await loadProducts(); }
  }

  if (checking) return <main className="min-h-screen bg-[#090909] p-10 text-white">Chargement…</main>;

  if (!session) return (
    <main className="flex min-h-screen items-center justify-center bg-[#090909] px-5 text-white">
      <form onSubmit={signIn} className="w-full max-w-md border border-[#D4AF37]/40 bg-black p-8">
        <a href="/" className="text-xs tracking-widest text-[#D4AF37]">← RETOUR À LA BOUTIQUE</a>
        <p className="mt-8 text-xs tracking-[0.3em] text-[#D4AF37]">LAGNON SHOPPING</p>
        <h1 className="mt-3 font-serif text-3xl">Espace administrateur</h1>
        <p className="mt-3 text-sm text-gray-400">Connecte-toi avec ton compte administrateur.</p>
        <label className="mt-7 block text-sm">Adresse e-mail</label>
        <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="mt-2 w-full border border-gray-700 bg-[#111] p-3 text-white outline-none focus:border-[#D4AF37]" />
        <label className="mt-5 block text-sm">Mot de passe</label>
        <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="mt-2 w-full border border-gray-700 bg-[#111] p-3 text-white outline-none focus:border-[#D4AF37]" />
        <button className="mt-7 w-full bg-[#D4AF37] p-3 text-sm font-bold text-black">SE CONNECTER</button>
        {message && <p className="mt-4 text-sm text-[#D4AF37]">{message}</p>}
      </form>
    </main>
  );

  return (
    <main className="min-h-screen bg-[#090909] text-white">\n      <SiteHeader />\n      <div className="px-5 py-10">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#D4AF37]/30 pb-6">
          <div><a href="/" className="text-xs tracking-widest text-[#D4AF37]">← BOUTIQUE</a><h1 className="mt-3 font-serif text-3xl">Espace administrateur</h1><div className="mt-3 flex flex-wrap gap-4 text-xs"><a href="/admin/commandes" className="text-[#D4AF37] underline">Gérer les commandes</a><a href="/compte" className="text-[#D4AF37] underline">Espace client</a></div><p className="mt-2 text-sm text-gray-400">{session.user.email}</p></div>
          <button onClick={signOut} className="border border-[#D4AF37] px-5 py-3 text-xs tracking-widest text-[#D4AF37]">DÉCONNEXION</button>
        </div>
        <section className="mt-8 border border-[#D4AF37]/30 bg-black p-6">
          <h2 className="font-serif text-2xl text-[#D4AF37]">Gestion des administrateurs</h2>
          <p className="mt-2 text-sm text-gray-400">Seuls les administrateurs autorisés peuvent gérer les accès.</p>
          <form onSubmit={addAdmin} className="mt-5 flex flex-wrap gap-3">
            <input type="email" required value={newAdminEmail} onChange={(e) => setNewAdminEmail(e.target.value)} placeholder="Adresse e-mail du compte existant" className="min-w-0 flex-1 border border-gray-700 bg-[#111] p-3 text-sm" />
            <button className="bg-[#D4AF37] px-5 py-3 text-xs font-bold text-black">AJOUTER</button>
          </form>
          {adminMessage && <p className="mt-3 text-sm text-[#D4AF37]">{adminMessage}</p>}
          <div className="mt-5 space-y-3">{adminEmails.map((admin) => <div key={admin} className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3"><span className="text-sm">{admin}</span><button onClick={() => removeAdmin(admin)} className="text-xs text-red-400 underline">Retirer l’accès</button></div>)}</div>
        </section>
        <form onSubmit={saveProduct} className="mt-8 grid gap-4 border border-[#D4AF37]/30 bg-black p-6 md:grid-cols-2">
          <h2 className="font-serif text-2xl text-[#D4AF37] md:col-span-2">{editingId ? "Modifier le produit" : "Ajouter un produit"}</h2>
          <label className="text-sm">Nom du produit<input required value={form.nom} onChange={(e) => setForm({ ...form, nom: e.target.value })} className="mt-2 w-full border border-gray-700 bg-[#111] p-3" /></label>
          <label className="text-sm">Catégorie<select value={form.categorie} onChange={(e) => setForm({ ...form, categorie: e.target.value })} className="mt-2 w-full border border-gray-700 bg-[#111] p-3"><option>Femme</option><option>Homme</option><option>Enfant</option></select></label>
          <label className="text-sm">Prix (FCFA)<input required type="number" min="1" value={form.prix} onChange={(e) => setForm({ ...form, prix: e.target.value })} className="mt-2 w-full border border-gray-700 bg-[#111] p-3" /></label>
          <label className="text-sm">Ancien prix / promotion (facultatif)<input type="number" min="1" value={form.ancien_prix} onChange={(e) => setForm({ ...form, ancien_prix: e.target.value })} className="mt-2 w-full border border-gray-700 bg-[#111] p-3" /></label>
          <label className="text-sm">Stock<input required type="number" min="0" step="1" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} className="mt-2 w-full border border-gray-700 bg-[#111] p-3" /></label>
          <label className="text-sm">Photo du produit<input type="file" accept="image/*" onChange={(e) => setPhoto(e.target.files?.[0] ?? null)} className="mt-2 block w-full text-sm text-gray-300" /></label>
          <label className="text-sm md:col-span-2">Description<textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} className="mt-2 w-full border border-gray-700 bg-[#111] p-3" /></label>
          <label className="flex items-center gap-3 text-sm md:col-span-2"><input type="checkbox" checked={form.actif} onChange={(e) => setForm({ ...form, actif: e.target.checked })} /> Produit visible dans la boutique</label>
          <div className="flex flex-wrap gap-3 md:col-span-2"><button disabled={saving} className="bg-[#D4AF37] px-7 py-3 text-sm font-bold text-black disabled:opacity-50">{saving ? "ENREGISTREMENT…" : editingId ? "ENREGISTRER LES MODIFICATIONS" : "AJOUTER LE PRODUIT"}</button>{editingId && <button type="button" onClick={resetForm} className="border border-gray-600 px-6 py-3 text-sm">ANNULER</button>}</div>
          {message && <p className="text-sm text-[#D4AF37] md:col-span-2">{message}</p>}
        </form>
        <section className="mt-12"><h2 className="font-serif text-2xl">Produits enregistrés ({products.length})</h2><div className="mt-5 grid gap-4 md:grid-cols-2">{products.map((p) => <article key={p.id} className="flex gap-4 border border-gray-800 p-4">{p.image_url ? <img src={p.image_url} alt="" className="h-28 w-24 object-cover" /> : <div className="flex h-28 w-24 items-center justify-center bg-[#171717] text-xs text-gray-500">Sans photo</div>}<div className="min-w-0 flex-1"><h3 className="font-semibold">{p.nom}</h3><p className="mt-1 text-sm text-[#D4AF37]">{new Intl.NumberFormat("fr-FR").format(p.prix)} FCFA</p><p className="text-xs text-gray-400">{p.categorie} · Stock : {p.stock} · {p.actif ? "Visible" : "Masqué"}</p><div className="mt-3 flex gap-4 text-xs"><button onClick={() => edit(p)} className="text-[#D4AF37] underline">Modifier</button><button onClick={() => removeProduct(p)} className="text-red-400 underline">Supprimer</button></div></div></article>)}</div></section>
      </div>
    </main>
  );
}
