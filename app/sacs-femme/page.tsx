import ProductCatalog from "@/components/ProductCatalog";

export default function SacsFemme() {
  return (
    <main className="min-h-screen bg-[#090909] text-white">
      <header className="border-b border-[#D4AF37]/30 px-6 py-6">
        <a href="/" className="text-sm tracking-widest text-[#D4AF37]">← RETOUR À L'ACCUEIL</a>
        <h1 className="mt-8 font-serif text-4xl text-[#D4AF37]">Sacs Femme</h1>
        <p className="mt-3 text-gray-400">Découvrez notre collection de sacs élégants pour femme.</p>
      </header>
      <ProductCatalog category="Femme" />
    </main>
  );
}
