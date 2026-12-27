
const produits = [
  {
    nom: "Sac Petit Aventurier",
    prix: "12 000 FCFA",
    image: "https://images.unsplash.com/photo-1577733966973-d680bffd2e80?w=700",
  },
  {
    nom: "Sac Coloré",
    prix: "10 000 FCFA",
    image: "https://images.unsplash.com/photo-1588072432836-e10032774350?w=700",
  },
  {
    nom: "Sac Mini Chic",
    prix: "15 000 FCFA",
    image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=700",
  },
];

export default function SacsEnfant() {
  return (
    <main className="min-h-screen bg-[#090909] text-white">
      <header className="border-b border-[#D4AF37]/30 px-6 py-6">
        <a href="/" className="text-sm tracking-widest text-[#D4AF37]">
          ← RETOUR À L'ACCUEIL
        </a>
        <h1 className="mt-8 font-serif text-4xl text-[#D4AF37]">
          Sacs Enfant
        </h1>
        <p className="mt-3 text-gray-400">
          Découvrez notre collection de sacs pour enfants.
        </p>
      </header>

      <section className="mx-auto grid max-w-7xl gap-8 px-6 py-12 sm:grid-cols-2 md:grid-cols-3">
        {produits.map((produit) => (
          <article key={produit.nom}>
            <img
              src={produit.image}
              alt={produit.nom}
              className="h-80 w-full object-cover"
            />
            <h2 className="mt-5 font-serif text-xl">{produit.nom}</h2>
            <p className="mt-2 text-[#D4AF37]">{produit.prix}</p>
          </article>
        ))}
      </section>
    </main>
  );
}
