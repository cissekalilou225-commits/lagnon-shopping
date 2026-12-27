
"use client";

import { useState } from "react";

const categories = [
  {
    name: "SACS FEMME",
    description: "Élégance et raffinement",
    image:
      "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=900",
  },
  {
    name: "SACS HOMME",
    description: "Le style au quotidien",
    image:
      "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=900",
  },
  {
    name: "SACS ENFANT",
    description: "Des modèles pleins de charme",
    image:
      "https://images.unsplash.com/photo-1577733966973-d680bffd2e80?w=900",
  },
];

const products = [
  {
    name: "Sac Élégance",
    category: "Collection Femme",
    price: "25 000 FCFA",
    image:
      "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=700",
  },
  {
    name: "Sac Urban",
    category: "Collection Homme",
    price: "20 000 FCFA",
    image:
      "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=700",
  },
  {
    name: "Sac Chic",
    category: "Collection Femme",
    price: "30 000 FCFA",
    image:
      "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=700",
  },
];

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <main className="min-h-screen bg-[#090909] text-white">
      <header className="border-b border-[#D4AF37]/30 bg-black">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <a href="#" className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center border border-[#D4AF37] text-2xl text-[#D4AF37]">
              ♛
            </div>
            <div>
              <p className="text-xl font-serif tracking-[0.2em] text-[#D4AF37]">
                LAGNON
              </p>
              <p className="text-[10px] tracking-[0.35em] text-white">
                SHOPPING
              </p>
            </div>
          </a>

          <nav className="hidden items-center gap-9 text-xs tracking-[0.2em] md:flex">
            <a href="#" className="hover:text-[#D4AF37]">ACCUEIL</a>
            <a href="#collections" className="hover:text-[#D4AF37]">COLLECTIONS</a>
            <a href="#produits" className="hover:text-[#D4AF37]">BOUTIQUE</a>
            <a href="#contact" className="hover:text-[#D4AF37]">CONTACT</a>
          </nav>

          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="text-2xl text-[#D4AF37] md:hidden"
            aria-label="Ouvrir le menu"
          >
            ☰
          </button>
        </div>

        {menuOpen && (
          <nav className="flex flex-col gap-5 border-t border-[#D4AF37]/30 px-6 py-5 text-sm md:hidden">
            <a href="#" onClick={() => setMenuOpen(false)}>Accueil</a>
            <a href="#collections" onClick={() => setMenuOpen(false)}>Collections</a>
            <a href="#produits" onClick={() => setMenuOpen(false)}>Boutique</a>
            <a href="#contact" onClick={() => setMenuOpen(false)}>Contact</a>
          </nav>
        )}
      </header>

      <section className="relative flex min-h-[620px] items-center overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-50"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1483985988355-763728e1935b?w=1800')",
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black via-black/80 to-black/20" />

        <div className="relative mx-auto w-full max-w-7xl px-6 py-28">
          <p className="mb-6 text-xs tracking-[0.5em] text-[#D4AF37]">
            L'UNIVERS DU STYLE ET DE L'ÉLÉGANCE
          </p>
          <h1 className="max-w-3xl font-serif text-5xl leading-tight md:text-7xl">
            LE CHIC DANS
            <br />
            CHAQUE <span className="text-[#D4AF37]">DÉTAIL.</span>
          </h1>
          <p className="mt-7 max-w-lg text-sm leading-7 text-gray-300 md:text-base">
            Découvrez une sélection de sacs élégants pour femme, homme et
            enfant. Affirmez votre style avec Lagnon Shopping.
          </p>
          <a
            href="#collections"
            className="mt-10 inline-block border border-[#D4AF37] bg-[#D4AF37] px-9 py-4 text-xs font-bold tracking-[0.2em] text-black transition hover:bg-transparent hover:text-[#D4AF37]"
          >
            DÉCOUVRIR NOS COLLECTIONS
          </a>
        </div>
      </section>

      <section id="collections" className="mx-auto max-w-7xl px-6 py-24">
        <div className="mb-12 text-center">
          <p className="text-xs tracking-[0.4em] text-[#D4AF37]">
            NOS UNIVERS
          </p>
          <h2 className="mt-4 font-serif text-4xl">Nos collections</h2>
          <div className="mx-auto mt-5 h-px w-20 bg-[#D4AF37]" />
        </div>

        <div className="grid gap-7 md:grid-cols-3">
          {categories.map((category) => (
            <a
              href="#produits"
              key={category.name}
              className="group relative h-[420px] overflow-hidden"
            >
              <img
                src={category.image}
                alt={category.name}
                className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent" />
              <div className="absolute bottom-8 left-7">
                <h3 className="font-serif text-2xl text-[#D4AF37]">
                  {category.name}
                </h3>
                <p className="mt-2 text-sm text-gray-200">
                  {category.description}
                </p>
                <p className="mt-5 text-xs tracking-[0.2em]">
                  DÉCOUVRIR →
                </p>
              </div>
            </a>
          ))}
        </div>
      </section>

      <section id="produits" className="bg-[#111] px-6 py-24">
        <div className="mx-auto max-w-7xl">
          <div className="mb-12 text-center">
            <p className="text-xs tracking-[0.4em] text-[#D4AF37]">
              SÉLECTION LAGNON
            </p>
            <h2 className="mt-4 font-serif text-4xl">Nos pièces du moment</h2>
          </div>

          <div className="grid gap-8 sm:grid-cols-2 md:grid-cols-3">
            {products.map((product) => (
              <article key={product.name} className="group">
                <div className="h-[340px] overflow-hidden bg-black">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                  />
                </div>
                <div className="border-b border-[#D4AF37]/30 py-6">
                  <p className="text-xs tracking-widest text-[#D4AF37]">
                    {product.category}
                  </p>
                  <h3 className="mt-3 font-serif text-xl">{product.name}</h3>
                  <p className="mt-3 text-sm text-gray-300">{product.price}</p>
                </div>
              </article>
            ))}
          </div>
          <p className="mt-8 text-center text-xs text-gray-500">
            Présentation provisoire : les produits et prix seront remplacés
            par ceux de votre boutique.
          </p>
        </div>
      </section>

      <section className="px-6 py-24 text-center">
        <p className="text-xs tracking-[0.4em] text-[#D4AF37]">
          LAGNON SHOPPING
        </p>
        <h2 className="mx-auto mt-5 max-w-2xl font-serif text-3xl leading-relaxed md:text-5xl">
          Le chic dans chaque détail.
        </h2>
        <div className="mx-auto mt-7 h-px w-20 bg-[#D4AF37]" />
        <p className="mx-auto mt-7 max-w-xl text-sm leading-7 text-gray-400">
          Votre style mérite ce qu'il y a de plus élégant.
          Bienvenue dans l'univers Lagnon Shopping.
        </p>
      </section>

      <footer id="contact" className="border-t border-[#D4AF37]/30 bg-black px-6 py-10">
        <div className="mx-auto max-w-7xl text-center">
          <p className="font-serif text-xl tracking-[0.25em] text-[#D4AF37]">
            LAGNON SHOPPING
          </p>
          <p className="mt-3 text-xs text-gray-400">
            Le chic dans chaque détail.
          </p>
          <p className="mt-8 text-[10px] tracking-widest text-gray-600">
            © 2026 LAGNON SHOPPING — TOUS DROITS RÉSERVÉS
          </p>
        </div>
      </footer>
    </main>
  );
}
