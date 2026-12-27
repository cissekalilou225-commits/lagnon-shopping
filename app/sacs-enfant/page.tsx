import ProductCatalog from "@/components/ProductCatalog";

export default function SacsEnfant() {
  return (
    <main className="min-h-screen bg-[#090909] text-white">
      <header className="border-b border-[#D4AF37]/30 bg-black px-6 py-5">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
          <a href="/" className="font-serif text-lg tracking-[0.2em] text-[#D4AF37]">LAGNON SHOPPING</a>
          <a href="/" className="text-xs tracking-widest text-gray-300 transition hover:text-[#D4AF37]">← ACCUEIL</a>
        </div>
      </header>
      <section className="border-b border-white/10 bg-gradient-to-b from-[#211a0c] to-[#090909] px-6 py-16 text-center">
        <p className="text-[10px] tracking-[0.4em] text-[#D4AF37]">LE CHIC DANS CHAQUE DÉTAIL</p>
        <h1 className="mt-4 font-serif text-4xl md:text-5xl">Sacs <span className="text-[#D4AF37]">Enfant</span></h1>
        <p className="mx-auto mt-4 max-w-xl text-sm leading-6 text-gray-400">Des sacs pratiques et pleins de personnalité pour accompagner les petites aventures.</p>
      </section>
      <ProductCatalog category="Enfant" />
      <footer className="border-t border-[#D4AF37]/30 px-6 py-9 text-center">
        <p className="font-serif tracking-[0.2em] text-[#D4AF37]">LAGNON SHOPPING</p>
        <p className="mt-2 text-xs text-gray-500">Le chic dans chaque détail.</p>
      </footer>
    </main>
  );
}
