"use client";

import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useCart } from "@/components/CartProvider";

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
  const [selectedImage, setSelectedImage] = useState<{ src: string; alt: string } | null>(null);
  const { addItem } = useCart();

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

  useEffect(() => {
    if (!selectedImage) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelectedImage(null);
    };
    document.addEventListener("keydown", closeOnEscape);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", closeOnEscape);
      document.body.style.overflow = "";
    };
  }, [selectedImage]);

  if (loading) {
    return (
      <div className="mx-auto grid max-w-7xl gap-6 px-5 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-3 lg:gap-8">
        {[1, 2, 3].map((item) => (
          <div key={item} className="overflow-hidden border border-[#D4AF37]/10 bg-[#101010]">
            <div className="aspect-[4/5] animate-pulse bg-white/[0.06]" />
            <div className="space-y-3 p-5">
              <div className="h-3 w-1/3 animate-pulse bg-white/10" />
              <div className="h-5 w-2/3 animate-pulse bg-white/[0.08]" />
              <div className="h-4 w-1/2 animate-pulse bg-white/[0.06]" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="px-6 py-20 text-center">
        <p className="font-serif text-xl">Notre collection est momentanément indisponible.</p>
        <p className="mt-2 text-sm text-gray-400">Vérifiez votre connexion puis réessayez.</p>
        <button
          type="button"
          onClick={loadProducts}
          className="mt-7 border border-[#D4AF37] px-7 py-3 text-xs font-bold tracking-[0.2em] text-[#D4AF37] transition hover:bg-[#D4AF37] hover:text-black"
        >
          RÉESSAYER
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-5 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-3 lg:gap-8">
      {products.map((product) => {
        const onSale =
          product.ancien_prix !== null && product.ancien_prix > product.prix;
        const discount = onSale
          ? Math.round((1 - product.prix / product.ancien_prix!) * 100)
          : 0;

        return (
          <article
            key={product.id}
            className="group relative overflow-hidden border border-[#D4AF37]/15 bg-[#0D0D0D] transition duration-500 hover:-translate-y-1 hover:border-[#D4AF37]/60 hover:shadow-[0_18px_50px_rgba(0,0,0,0.35)]"
          >
            <div className="relative aspect-[4/5] overflow-hidden bg-[#171717]">
              {product.image_url ? (
                <button
                  type="button"
                  onClick={() => setSelectedImage({ src: product.image_url!, alt: product.nom })}
                  aria-label={`Agrandir la photo de ${product.nom}`}
                  className="block h-full w-full cursor-zoom-in"
                >
                  <img
                    src={product.image_url}
                    alt={product.nom}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-700 ease-out group-hover:scale-[1.06]"
                  />
                  <span className="pointer-events-none absolute bottom-4 right-4 rounded-full border border-white/30 bg-black/70 px-3 py-2 text-[10px] tracking-wider text-white backdrop-blur-sm">
                    AGRANDIR ⤢
                  </span>
                </button>
              ) : (
                <div className="flex h-full flex-col items-center justify-center gap-3 bg-[radial-gradient(ellipse_at_center,_rgba(212,175,55,0.09),_transparent_65%)] text-sm text-gray-500">
                  <span className="font-serif text-5xl text-[#D4AF37]/70">L</span>
                  <span className="text-[10px] tracking-[0.25em]">LAGNON SHOPPING</span>
                  <span>Photo bientôt disponible</span>
                </div>
              )}

              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-black/10" />

              <span className="absolute left-4 top-4 border border-white/20 bg-black/75 px-3 py-2 text-[9px] font-semibold tracking-[0.2em] text-white backdrop-blur-sm">
                {product.categorie || "COLLECTION LAGNON"}
              </span>

              {onSale && (
                <span className="absolute right-4 top-4 bg-[#D4AF37] px-3 py-2 text-[10px] font-extrabold tracking-wider text-black shadow-lg">
                  -{discount}%
                </span>
              )}
            </div>

            <div className="relative p-5 sm:p-6">
              <div className="mb-4 h-px w-10 bg-[#D4AF37]/70 transition-all duration-500 group-hover:w-16" />
              <h2 className="font-serif text-xl leading-tight text-white sm:text-[22px]">
                {product.nom}
              </h2>

              {product.description ? (
                <p className="mt-3 line-clamp-2 min-h-10 text-[13px] leading-5 text-gray-400">
                  {product.description}
                </p>
              ) : (
                <p className="mt-3 min-h-10 text-[13px] leading-5 text-gray-500">
                  Une pièce sélectionnée avec soin par Lagnon Shopping.
                </p>
              )}

              <div className="mt-5 flex flex-wrap items-baseline gap-3 border-t border-white/10 pt-4">
                <p className="text-lg font-semibold tracking-wide text-[#D4AF37]">
                  {money(product.prix)}
                </p>
                {onSale && (
                  <p className="text-sm text-gray-500 line-through">
                    {money(product.ancien_prix!)}
                  </p>
                )}
              </div>

              <p className="mt-4 flex items-center gap-2 text-[10px] uppercase tracking-[0.16em] text-gray-500">
                <span className="h-1.5 w-1.5 rounded-full bg-[#D4AF37]" />
                {product.stock <= 3
                  ? `Plus que ${product.stock} en stock`
                  : "Disponible en stock"}
              </p>

              <button
                type="button"
                onClick={() =>
                  addItem({
                    id: product.id,
                    nom: product.nom,
                    prix: product.prix,
                    image_url: product.image_url,
                    stock: product.stock,
                  })
                }
                aria-label={`Ajouter ${product.nom} au panier`}
                className="mt-6 flex w-full items-center justify-center gap-3 bg-[#D4AF37] px-5 py-4 text-[10px] font-extrabold tracking-[0.18em] text-black transition hover:bg-[#E8CB79]"
              >
                <span>AJOUTER AU PANIER</span>
                <span aria-hidden="true">＋</span>
              </button>
            </div>
          </article>
        );
      })}

      {selectedImage && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Photo agrandie : ${selectedImage.alt}`}
          onClick={() => setSelectedImage(null)}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 p-4 backdrop-blur-sm sm:p-8"
        >
          <button
            type="button"
            onClick={() => setSelectedImage(null)}
            aria-label="Fermer la photo agrandie"
            className="absolute right-4 top-4 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-[#D4AF37]/60 bg-black text-2xl text-[#D4AF37] transition hover:bg-[#D4AF37] hover:text-black"
          >
            ×
          </button>
          <img
            src={selectedImage.src}
            alt={selectedImage.alt}
            onClick={(event) => event.stopPropagation()}
            className="max-h-[90vh] max-w-full object-contain shadow-2xl"
          />
          <p className="absolute bottom-4 left-4 right-4 text-center text-xs tracking-wider text-white/70">
            {selectedImage.alt}
          </p>
        </div>
      )}

      {products.length === 0 && (
        <div className="col-span-full py-20 text-center">
          <span className="font-serif text-5xl text-[#D4AF37]/70">L</span>
          <p className="mt-5 font-serif text-2xl">Bientôt de nouveaux modèles</p>
          <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-gray-400">
            Aucun produit disponible pour le moment. Revenez bientôt découvrir notre collection.
          </p>
          <a
            href="/"
            className="mt-7 inline-block border border-[#D4AF37] px-7 py-3 text-xs font-bold tracking-[0.2em] text-[#D4AF37] transition hover:bg-[#D4AF37] hover:text-black"
          >
            RETOUR À L'ACCUEIL
          </a>
        </div>
      )}
    </div>
  );
}
