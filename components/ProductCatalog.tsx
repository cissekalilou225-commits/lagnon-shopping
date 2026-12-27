"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type Product = {
  id: string;
  nom: string;
  description: string | null;
  prix: number;
  ancien_prix: number | null;
  categorie: string;
  image_url: string | null;
  stock: number;
};

const money = (value: number) => new Intl.NumberFormat("fr-FR").format(value) + " FCFA";

export default function ProductCatalog({ category, promotionsOnly = false }: { category?: string; promotionsOnly?: boolean }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    async function load() {
      let query = supabase.from("produits").select("id,nom,description,prix,ancien_prix,categorie,image_url,stock").eq("actif", true).gt("stock", 0).order("created_at", { ascending: false });
      if (category) query = query.ilike("categorie", category);
      if (promotionsOnly) query = query.not("ancien_prix", "is", null);
      const { data, error } = await query;
      if (alive) {
        if (error) console.error("Chargement des produits impossible :", error.message);
        setProducts((data as Product[] | null) ?? []);
        setLoading(false);
      }
    }
    load();
    return () => { alive = false; };
  }, [category, promotionsOnly]);

  if (loading) return <p className="py-16 text-center text-gray-400">Chargement de la collection…</p>;

  return (
    <div className="mx-auto grid max-w-7xl gap-8 px-6 py-12 sm:grid-cols-2 md:grid-cols-3">
      {products.map((product) => (
        <article key={product.id} className="group">
          <div className="relative h-80 overflow-hidden bg-[#171717]">
            {product.image_url ? <img src={product.image_url} alt={product.nom} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" /> : <div className="flex h-full items-center justify-center text-sm text-gray-500">Photo bientôt disponible</div>}
            {product.ancien_prix && product.ancien_prix > product.prix && <span className="absolute left-4 top-4 bg-[#D4AF37] px-3 py-2 text-xs font-bold text-black">PROMO</span>}
          </div>
          <div className="border-b border-[#D4AF37]/30 py-5">
            <h2 className="font-serif text-xl">{product.nom}</h2>
            {product.description && <p className="mt-2 text-sm text-gray-400">{product.description}</p>}
            {product.ancien_prix && product.ancien_prix > product.prix && <p className="mt-3 text-sm text-gray-500 line-through">{money(product.ancien_prix)}</p>}
            <p className="mt-1 text-lg font-bold text-[#D4AF37]">{money(product.prix)}</p>
            <p className="mt-2 text-xs text-gray-500">{product.stock} disponible(s)</p>
          </div>
        </article>
      ))}
      {products.length === 0 && <p className="col-span-full py-16 text-center text-gray-400">Aucun produit disponible pour le moment. Revenez bientôt découvrir notre collection.</p>}
    </div>
  );
}
