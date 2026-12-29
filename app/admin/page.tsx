// Espace administrateur : gestion des produits uniquement. La liste des administrateurs reste masquée.
"use client";

import { FormEvent, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import SiteHeader from "@/components/SiteHeader";

type Product = { id: string; nom: string; description: string | null; prix: number; ancien_prix: number | null; prix_achat: number; categorie: string; image_url: string | null; stock: number; actif: boolean };
const emptyForm = { nom: "", description: "", prix: "", ancien_prix: "", prix_achat: "", categorie: "Femme", stock: "1", actif: true };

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
  const [forgotMode, setForgotMode] = useState(false);
  const [resetMode, setResetMode] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [connectedNewPassword, setConnectedNewPassword] = useState("");
  const [connectedConfirmPassword, setConnectedConfirmPassword] = useState("");
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState("");

  async function loadAdminAccess() {
    const { data: allowed, error: allowedError } = await supabase.rpc("is_lagnon_admin");
    if (allowedError || !allowed) { setIsAdmin(false); setProducts([]); setMessage("Ce compte n’est pas autorisé à accéder à l’administration."); setAdminChecking(false); return; }
    setIsAdmin(true);
    setAdminChecking(false);
  }

  async function loadProducts() {
    const { data, error } = await supabase.from("produits").select("*").order("created_at", { ascending: false });
    if (error) setMessage("Erreur de chargement : " + error.message);
    else setProducts((data as Product[]) ?? []);
  }

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("mode") === "reset") setResetMode(true);
    supabase.auth.getSession().then(({ data }) => { setSession(data.session); setChecking(false); if (data.session) { loadAdminAccess(); loadProducts(); } });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, next) => {
      setSession(next);
      if (next) { setAdminChecking(true); loadAdminAccess(); loadProducts(); } else { setProducts([]); setIsAdmin(false); setAdminChecking(false); }
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  async function signIn(e: FormEvent) {
    e.preventDefault(); setMessage("Connexion en cours…");
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      setMessage("Connexion impossible : vérifie ton adresse et ton mot de passe.");
      return;
    }
    const { data: allowed, error: accessError } = await supabase.rpc("is_lagnon_admin");
    if (accessError || !allowed) {
      await supabase.auth.signOut();
      setMessage("Ce compte n’est pas autorisé à accéder à l’administration.");
      return;
    }
    window.location.href = "/admin/tableau-de-bord";
  }

  async function requestPasswordReset(e: FormEvent) {
    e.preventDefault();
    setMessage("Envoi du lien en cours…");
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: window.location.origin + "/admin?mode=reset",
    });
    setMessage(error ? "Envoi impossible : " + error.message : "Si cette adresse correspond à un compte administrateur, un lien de réinitialisation vient d’être envoyé.");
  }

  async function saveNewPassword(e: FormEvent) {
    e.preventDefault();
    if (newPassword.length < 8) { setMessage("Le mot de passe doit contenir au moins 8 caractères."); return; }
    if (newPassword !== confirmPassword) { setMessage("Les deux mots de passe ne correspondent pas."); return; }
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) setMessage("Modification impossible : " + error.message);
    else {
      setMessage("Mot de passe modifié avec succès. Tu peux te connecter.");
      setResetMode(false);
      await supabase.auth.signOut();
      window.history.replaceState({}, "", "/admin");
    }
  }

  async function changeConnectedPassword(e: FormEvent) {
    e.preventDefault();
    setPasswordMessage("");
    if (!session?.user?.email) { setPasswordMessage("Session administrateur introuvable."); return; }
    if (connectedNewPassword.length < 8) { setPasswordMessage("Le nouveau mot de passe doit contenir au moins 8 caractères."); return; }
    if (connectedNewPassword !== connectedConfirmPassword) { setPasswordMessage("Les deux nouveaux mots de passe ne correspondent pas."); return; }
    setPasswordSaving(true);
    const { error: verifyError } = await supabase.auth.signInWithPassword({ email: session.user.email, password: currentPassword });
    if (verifyError) {
      setPasswordMessage("Le mot de passe actuel est incorrect.");
      setPasswordSaving(false);
      return;
    }
    const { error } = await supabase.auth.updateUser({ password: connectedNewPassword });
    setPasswordSaving(false);
    if (error) setPasswordMessage("Modification impossible : " + error.message);
    else {
      setPasswordMessage("Ton mot de passe a bien été modifié.");
      setCurrentPassword("");
      setConnectedNewPassword("");
      setConnectedConfirmPassword("");
    }
  }

  async function signOut() { await supabase.auth.signOut(); setMessage("Déconnexion effectuée."); }

  function edit(product: Product) {
    setEditingId(product.id);
    setForm({ nom: product.nom, description: product.description ?? "", prix: String(product.prix), ancien_prix: product.ancien_prix ? String(product.ancien_prix) : "", prix_achat: String(product.prix_achat ?? 0), categorie: product.categorie, stock: String(product.stock), actif: product.actif });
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
      const payload = { nom: form.nom.trim(), description: form.description.trim() || null, prix: Number(form.prix), ancien_prix: form.ancien_prix ? Number(form.ancien_prix) : null, prix_achat: Number(form.prix_achat), categorie: form.categorie, stock: Number(form.stock), actif: form.actif, image_url };
      if (!payload.nom || !Number.isFinite(payload.prix) || payload.prix <= 0 || !Number.isFinite(payload.prix_achat) || payload.prix_achat < 0 || !Number.isInteger(payload.stock) || payload.stock < 0) throw new Error("Vérifie le nom, le prix et le stock.");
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

  if (resetMode) return (
    <main className="flex min-h-screen items-center justify-center bg-[#090909] px-5 text-white">
      <form onSubmit={saveNewPassword} className="w-full max-w-md border border-[#D4AF37]/40 bg-black p-8">
        <p className="text-xs tracking-[0.3em] text-[#D4AF37]">LAGNON SHOPPING</p>
        <h1 className="mt-3 font-serif text-3xl">Nouveau mot de passe</h1>
        <label className="mt-7 block text-sm">Nouveau mot de passe</label>
        <input type="password" minLength={8} required value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="mt-2 w-full border border-gray-700 bg-[#111] p-3 text-white" />
        <label className="mt-5 block text-sm">Confirmer le mot de passe</label>
        <input type="password" minLength={8} required value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="mt-2 w-full border border-gray-700 bg-[#111] p-3 text-white" />
        <button className="mt-7 w-full bg-[#D4AF37] p-3 text-sm font-bold text-black">ENREGISTRER LE NOUVEAU MOT DE PASSE</button>
        {message && <p className="mt-4 text-sm text-[#D4AF37]">{message}</p>}
      </form>
    </main>
  );

  if (!session) return (
    <main className="flex min-h-screen items-center justify-center bg-[#090909] px-5 text-white">
      <form onSubmit={forgotMode ? requestPasswordReset : signIn} className="w-full max-w-md border border-[#D4AF37]/40 bg-black p-8">
        <a href="/" className="text-xs tracking-widest text-[#D4AF37]">← RETOUR À LA BOUTIQUE</a>
        <p className="mt-8 text-xs tracking-[0.3em] text-[#D4AF37]">LAGNON SHOPPING</p>
        <h1 className="mt-3 font-serif text-3xl">Espace administrateur</h1>
        <p className="mt-3 text-sm text-gray-400">Connecte-toi avec ton compte administrateur.</p>
        <label className="mt-7 block text-sm">Adresse e-mail</label>
        <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="mt-2 w-full border border-gray-700 bg-[#111] p-3 text-white outline-none focus:border-[#D4AF37]" />
        {!forgotMode && <>
          <label className="mt-5 block text-sm">Mot de passe</label>
          <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="mt-2 w-full border border-gray-700 bg-[#111] p-3 text-white outline-none focus:border-[#D4AF37]" />
        </>}
        <button className="mt-7 w-full bg-[#D4AF37] p-3 text-sm font-bold text-black">{forgotMode ? "ENVOYER LE LIEN" : "SE CONNECTER"}</button>
        <button type="button" onClick={() => { setForgotMode(!forgotMode); setMessage(""); }} className="mt-4 w-full text-sm text-[#D4AF37] underline">{forgotMode ? "Retour à la connexion" : "Mot de passe oublié ?"}</button>
        {message && <p className="mt-4 text-sm text-[#D4AF37]">{message}</p>}
      </form>
    </main>
  );

  return (
    <main className="min-h-screen bg-[#090909] text-white">
      <SiteHeader />
      <div className="px-5 py-10">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#D4AF37]/30 pb-6">
          <div><a href="/" className="text-xs tracking-widest text-[#D4AF37]">← BOUTIQUE</a><h1 className="mt-3 font-serif text-3xl">Espace administrateur</h1><div className="mt-3 flex flex-wrap gap-4 text-xs"><a href="/admin/tableau-de-bord" className="text-[#D4AF37] underline">Tableau de bord</a><a href="/admin/stock" className="text-[#D4AF37] underline">Gestion du stock</a><a href="/admin/commandes" className="text-[#D4AF37] underline">Gérer les commandes</a><a href="/admin/clients" className="text-[#D4AF37] underline">Gestion des clients</a><a href="/compte" className="text-[#D4AF37] underline">Espace client</a></div><p className="mt-2 text-sm text-gray-400">{session.user.email}</p></div>
          <button onClick={signOut} className="border border-[#D4AF37] px-5 py-3 text-xs tracking-widest text-[#D4AF37]">DÉCONNEXION</button>
        </div>
        <form onSubmit={changeConnectedPassword} className="mt-8 grid gap-4 border border-[#D4AF37]/30 bg-black p-6 md:grid-cols-2">
          <h2 className="font-serif text-2xl text-[#D4AF37] md:col-span-2">Modifier mon mot de passe</h2>
          <label className="text-sm">Mot de passe actuel<input type="password" required autoComplete="current-password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} className="mt-2 w-full border border-gray-700 bg-[#111] p-3" /></label>
          <label className="text-sm">Nouveau mot de passe<input type="password" required minLength={8} autoComplete="new-password" value={connectedNewPassword} onChange={(e) => setConnectedNewPassword(e.target.value)} className="mt-2 w-full border border-gray-700 bg-[#111] p-3" /></label>
          <label className="text-sm md:col-span-2">Confirmer le nouveau mot de passe<input type="password" required minLength={8} autoComplete="new-password" value={connectedConfirmPassword} onChange={(e) => setConnectedConfirmPassword(e.target.value)} className="mt-2 w-full border border-gray-700 bg-[#111] p-3" /></label>
          <div className="md:col-span-2"><button disabled={passwordSaving} className="bg-[#D4AF37] px-7 py-3 text-sm font-bold text-black disabled:opacity-50">{passwordSaving ? "MODIFICATION…" : "MODIFIER MON MOT DE PASSE"}</button>{passwordMessage && <p role="status" className="mt-3 text-sm text-[#D4AF37]">{passwordMessage}</p>}</div>
        </form>
        <form onSubmit={saveProduct} className="mt-8 grid gap-4 border border-[#D4AF37]/30 bg-black p-6 md:grid-cols-2">
          <h2 className="font-serif text-2xl text-[#D4AF37] md:col-span-2">{editingId ? "Modifier le produit" : "Ajouter un produit"}</h2>
          <label className="text-sm">Nom du produit<input required value={form.nom} onChange={(e) => setForm({ ...form, nom: e.target.value })} className="mt-2 w-full border border-gray-700 bg-[#111] p-3" /></label>
          <label className="text-sm">Catégorie<select value={form.categorie} onChange={(e) => setForm({ ...form, categorie: e.target.value })} className="mt-2 w-full border border-gray-700 bg-[#111] p-3"><option>Femme</option><option>Homme</option><option>Enfant</option></select></label>
          <label className="text-sm">Prix (FCFA)<input required type="number" min="1" value={form.prix} onChange={(e) => setForm({ ...form, prix: e.target.value })} className="mt-2 w-full border border-gray-700 bg-[#111] p-3" /></label>
          <label className="text-sm">Ancien prix / promotion (facultatif)<input type="number" min="1" value={form.ancien_prix} onChange={(e) => setForm({ ...form, ancien_prix: e.target.value })} className="mt-2 w-full border border-gray-700 bg-[#111] p-3" /></label>
          <label className="text-sm">Prix d’achat (FCFA)<input required type="number" min="0" step="1" value={form.prix_achat} onChange={(e) => setForm({ ...form, prix_achat: e.target.value })} className="mt-2 w-full border border-gray-700 bg-[#111] p-3" /><span className="mt-1 block text-xs text-gray-500">Coût payé pour acheter ce produit.</span></label>
          <label className="text-sm">Stock<input required type="number" min="0" step="1" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} className="mt-2 w-full border border-gray-700 bg-[#111] p-3" /></label>
          <label className="text-sm">Photo du produit<input type="file" accept="image/*" onChange={(e) => setPhoto(e.target.files?.[0] ?? null)} className="mt-2 block w-full text-sm text-gray-300" /></label>
          <label className="text-sm md:col-span-2">Description<textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} className="mt-2 w-full border border-gray-700 bg-[#111] p-3" /></label>
          <label className="flex items-center gap-3 text-sm md:col-span-2"><input type="checkbox" checked={form.actif} onChange={(e) => setForm({ ...form, actif: e.target.checked })} /> Produit visible dans la boutique</label>
          <div className="flex flex-wrap gap-3 md:col-span-2"><button disabled={saving} className="bg-[#D4AF37] px-7 py-3 text-sm font-bold text-black disabled:opacity-50">{saving ? "ENREGISTREMENT…" : editingId ? "ENREGISTRER LES MODIFICATIONS" : "AJOUTER LE PRODUIT"}</button>{editingId && <button type="button" onClick={resetForm} className="border border-gray-600 px-6 py-3 text-sm">ANNULER</button>}</div>
          {message && <p className="text-sm text-[#D4AF37] md:col-span-2">{message}</p>}
        </form>
        <section className="mt-12"><h2 className="font-serif text-2xl">Produits enregistrés ({products.length})</h2><div className="mt-5 grid gap-4 md:grid-cols-2">{products.map((p) => <article key={p.id} className="flex gap-4 border border-gray-800 p-4">{p.image_url ? <img src={p.image_url} alt="" className="h-28 w-24 object-cover" /> : <div className="flex h-28 w-24 items-center justify-center bg-[#171717] text-xs text-gray-500">Sans photo</div>}<div className="min-w-0 flex-1"><h3 className="font-semibold">{p.nom}</h3><p className="mt-1 text-sm text-[#D4AF37]">{new Intl.NumberFormat("fr-FR").format(p.prix)} FCFA</p><p className="text-xs text-gray-400">{p.categorie} · Stock : {p.stock} · Achat : {new Intl.NumberFormat("fr-FR").format(Number(p.prix_achat ?? 0))} FCFA · {p.actif ? "Visible" : "Masqué"}</p><div className="mt-3 flex gap-4 text-xs"><button onClick={() => edit(p)} className="text-[#D4AF37] underline">Modifier</button><button onClick={() => removeProduct(p)} className="text-red-400 underline">Supprimer</button></div></div></article>)}</div></section>
      </div>
      </div>
    </main>
  );
}
