import ProductCatalog from "@/components/ProductCatalog";

export default function Promotions() {
  return (
    <main className="min-h-screen bg-[#090909] text-white">
      <header className="border-b border-[#D4AF37]/30 px-6 py-6">
        <a href="/" className="text-sm tracking-widest text-[#D4AF37]">← RETOUR À L'ACCUEIL</a>
        <div className="py-12 text-center">
          <p className="text-xs tracking-[0.4em] text-[#D4AF37]">OFFRES EXCEPTIONNELLES</p>
          <h1 className="mt-4 font-serif text-5xl">NOS <span className="text-[#D4AF37]">PROMOTIONS</span></h1>
          <p className="mt-5 text-sm text-gray-400">Retrouvez les produits actuellement en promotion.</p>
        </div>
      </header>
      <ProductCatalog promotionsOnly />
      <footer className="border-t border-[#D4AF37]/30 px-6 py-10 text-center">
        <p className="font-serif tracking-[0.2em] text-[#D4AF37]">LAGNON SHOPPING</p>
        <p className="mt-3 text-xs text-gray-400">Le chic dans chaque détail.</p>
      </footer>
    </main>
  );
}
