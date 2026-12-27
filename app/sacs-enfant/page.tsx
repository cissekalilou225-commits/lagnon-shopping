import ProductCatalog from "@/components/ProductCatalog";

export default function SacsEnfant() {
  return (
    <main className="min-h-screen bg-[#080808] text-white">
      <header className="sticky top-0 z-30 border-b border-[#C9A45C]/25 bg-[#080808]/95 px-6 py-3 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
          <a href="/" aria-label="Lagnon Shopping - Accueil" className="flex items-center gap-3">
            <img src="/logo-lagnon.svg" alt="Logo Lagnon Shopping" className="h-12 w-12 object-contain" />
            <span className="font-serif text-lg tracking-[0.2em] text-[#D8B66F]">LAGNON <span className="block text-[9px] tracking-[0.35em] text-stone-300">SHOPPING</span></span>
          </a>
          <a href="/" className="border border-[#D8B66F]/60 px-4 py-2 text-[10px] font-semibold tracking-[0.16em] text-[#E4C783] transition hover:bg-[#D8B66F] hover:text-black">← ACCUEIL</a>
        </div>
      </header>
      <section className="border-b border-white/10 bg-gradient-to-b from-[#211a0c] to-[#080808] px-6 py-16 text-center">
        <p className="text-[10px] tracking-[0.4em] text-[#D8B66F]">LE CHIC DANS CHAQUE DÉTAIL</p>
        <h1 className="mt-4 font-serif text-4xl md:text-5xl">Sacs <span className="text-[#D8B66F]">Enfant</span></h1>
        <p className="mx-auto mt-4 max-w-xl text-sm leading-6 text-gray-400">Des sacs pratiques et pleins de personnalité pour accompagner les petites aventures.</p>
        <div className="mx-auto mt-7 h-px w-16 bg-[#C9A45C]" />
      </section>
      <ProductCatalog category="Enfant" />
      <footer className="border-t border-[#C9A45C]/25 px-6 py-9 text-center">
        <p className="font-serif tracking-[0.2em] text-[#D8B66F]">LAGNON SHOPPING</p>
        <p className="mt-2 text-xs text-gray-500">Le chic dans chaque détail.</p>
      </footer>
    </main>
  );
}
