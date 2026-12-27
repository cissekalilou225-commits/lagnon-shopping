
const produits = [
  {
    nom: "Sac Élégance",
    prix: "25 000 FCFA",
    image: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=700",
  },
  {
    nom: "Sac Chic",
    prix: "30 000 FCFA",
    image: "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=700",
  },
  {
    nom: "Sac Collection",
    prix: "22 000 FCFA",
    image: "https://images.unsplash.com/photo-1566150905458-1bf1fc113f0d?w=700",
  },
];

export default function SacsFemme() {
  return (
    <main className="min-h-screen bg-[#090909] text-white">
      <header className="border-b border-[#D4AF37]/30 px-6 py-6">
        <a href="/" className="text-sm tracking-widest text-[#D4AF37]">
          ← RETOUR À L'ACCUEIL
        </a>
        <h1 className="mt-8 font-serif text-4xl text-[#D4AF37]">
          Sacs Femme
        </h1>
        <p className="mt-3 text-gray-400">
          Découvrez notre collection de sacs élégants pour femme.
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
