"use client";

import { useCallback, useEffect, useState } from "react";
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

const money = (value: number) =>
  new Intl.NumberFormat("fr-FR").format(value) + " FCFA";

export default function ProductCatalog({
  category,
  promotionsOnly = false,
}: {
  category?: string;
  promotionsOnly?: boolean;
}) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    setError(false);

    let query = supabase
      .from("produits")
      .select("id,nom,description,prix,ancien_prix,categorie,image_url,stock")
      .eq("actif", true)
      .gt("stock", 0)
      .order("created_at", { ascending: false });

    if (category) query = query.ilike("categorie", category);
    if (promotionsOnly) query = query.not("ancien_prix", "is", null);

    const { data, error: queryError } = await query;

    if (queryError) {
      console.error("Chargement des produits impossible :", queryError.message);
      setError(true);
      setProducts([]);
    } else {
      setProducts((data as Product[] | null) ?? []);
    }
    setLoading(false);
  }, [category, promotionsOnly]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  if (loading) {
    return (
      <div className="mx-auto grid max-w-7xl gap-8 px-6 py-12 sm:grid-cols-2 md:grid-cols-3">
        {[1, 2, 3].map((item) => (
          <div key={item} className="animate-pulse">
            <div className="h-80 bg-white/5" />
            <div className="mt-5 h-5 w-2/3 bg-white/10" />
            <div className="mt-3 h-4 w-1/3 bg-white/5" />
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="px-6 py-20 text-center">
        <p className="text-lg">La collection ne peut pas être chargée pour le moment.</p>
        <p className="mt-2 text-sm text-gray-400">Vérifiez votre connexion puis réessayez.</p>
        <button
          type="button"
          onClick={loadProducts}
          className="mt-6 border border-[#D4AF37] px-7 py-3 text-xs font-bold tracking-widest text-[#D4AF37] transition hover:bg-[#D4AF37] hover:text-black"
        >
          RÉESSAYER
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto grid max-w-7xl gap-8 px-6 py-12 sm:grid-cols-2 md:grid-cols-3">
      {products.map((product) => {
        const onSale =
          product.ancien_prix !== null && product.ancien_prix > product.prix;
        const discount = onSale
          ? Math.round((1 - product.prix / product.ancien_prix!) * 100)
          : 0;

        return (
          <article
            key={product.id}
            className="group overflow-hidden border border-white/10 bg-[#111] transition duration-300 hover:-translate-y-1 hover:border-[#D4AF37]/60"
          >
            <div className="relative h-80 overflow-hidden bg-[#171717]">
              {product.image_url ? (
                <img
                  src={product.image_url}
                  alt={product.nom}
                  loading="lazy"
                  className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                />
              ) : (
                <div className="flex h-full flex-col items-center justify-center gap-2 text-sm text-gray-500">
                  <span className="text-3xl text-[#D4AF37]">♛</span>
                  Photo bientôt disponible
                </div>
              )}
              {onSale && (
                <span className="absolute left-4 top-4 bg-[#D4AF37] px-3 py-2 text-xs font-bold tracking-wider text-black">
                  -{discount}%
                </span>
              )}
            </div>

            <div className="p-5">
              <p className="text-[10px] tracking-[0.25em] text-[#D4AF37]">
                {product.categorie || "COLLECTION LAGNON"}
              </p>
              <h2 className="mt-2 font-serif text-xl">{product.nom}</h2>
              {product.description && (
                <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-5 text-gray-400">
                  {product.description}
                </p>
              )}
              <div className="mt-5 flex flex-wrap items-baseline gap-3">
                <p className="text-lg font-bold text-[#D4AF37]">
                  {money(product.prix)}
                </p>
                {onSale && (
                  <p className="text-sm text-gray-500 line-through">
                    {money(product.ancien_prix!)}
                  </p>
                )}
              </div>
              <p className="mt-3 text-[11px] text-gray-500">
                {product.stock <= 3
                  ? `Plus que ${product.stock} en stock`
                  : "Disponible en stock"}
              </p>
            </div>
          </article>
        );
      })}
      {products.length === 0 && (
        <div className="col-span-full py-20 text-center">
          <p className="font-serif text-2xl">Bientôt de nouveaux modèles</p>
          <p className="mt-3 text-sm text-gray-400">
            Aucun produit disponible pour le moment. Revenez bientôt découvrir notre collection.
          </p>
          <a
            href="/"
            className="mt-7 inline-block border border-[#D4AF37] px-7 py-3 text-xs font-bold tracking-widest text-[#D4AF37] transition hover:bg-[#D4AF37] hover:text-black"
          >
            RETOUR À L'ACCUEIL
          </a>
        </div>
      )}
    </div>
  );
}
