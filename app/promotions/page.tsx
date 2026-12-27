
const promotions = [
  {
    nom: "Sac Élégance Femme",
    categorie: "FEMME",
    ancienPrix: "30 000 FCFA",
    prix: "22 000 FCFA",
    image: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=700",
  },
  {
    nom: "Sac Urban Homme",
    categorie: "HOMME",
    ancienPrix: "28 000 FCFA",
    prix: "20 000 FCFA",
    image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=700",
  },
  {
    nom: "Sac Mini Enfant",
    categorie: "ENFANT",
    ancienPrix: "18 000 FCFA",
    prix: "12 000 FCFA",
    image: "https://images.unsplash.com/photo-1577733966973-d680bffd2e80?w=700",
  },
];

export default function Promotions() {
  return (
    <main className="min-h-screen bg-[#090909] text-white">
      <header className="border-b border-[#D4AF37]/30 px-6 py-6">
        <a href="/" className="text-sm tracking-widest text-[#D4AF37]">
          ← RETOUR À L'ACCUEIL
        </a>
        <div className="py-12 text-center">
          <p className="text-xs tracking-[0.4em] text-[#D4AF37]">
            OFFRES EXCEPTIONNELLES
          </p>
          <h1 className="mt-4 font-serif text-5xl">
            NOS <span className="text-[#D4AF37]">PROMOTIONS</span>
          </h1>
          <p className="mt-5 text-sm text-gray-400">
            Profitez de nos offres sur les collections femme, homme et enfant.
          </p>
        </div>
      </header>

      <section className="mx-auto grid max-w-7xl gap-8 px-6 py-14 sm:grid-cols-2 md:grid-cols-3">
        {promotions.map((produit) => (
          <article key={produit.nom} className="group">
            <div className="relative h-80 overflow-hidden">
              <img
                src={produit.image}
                alt={produit.nom}
                className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
              />
              <span className="absolute left-4 top-4 bg-[#D4AF37] px-4 py-2 text-xs font-bold tracking-widest text-black">
                PROMO
              </span>
            </div>

            <div className="border-b border-[#D4AF37]/30 py-6">
              <p className="text-xs tracking-widest text-[#D4AF37]">
                COLLECTION {produit.categorie}
              </p>
              <h2 className="mt-3 font-serif text-xl">{produit.nom}</h2>
              <p className="mt-4 text-sm text-gray-500 line-through">
                {produit.ancienPrix}
              </p>
              <p className="mt-1 text-xl font-bold text-[#D4AF37]">
                {produit.prix}
              </p>
            </div>
          </article>
        ))}
      </section>

      <footer className="border-t border-[#D4AF37]/30 px-6 py-10 text-center">
        <p className="font-serif tracking-[0.2em] text-[#D4AF37]">
          LAGNON SHOPPING
        </p>
        <p className="mt-3 text-xs text-gray-400">
          Le chic dans chaque détail.
        </p>
      </footer>
    </main>
  );
}
