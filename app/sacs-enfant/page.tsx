import ProductCatalog from "@/components/ProductCatalog";
import SiteHeader from "@/components/SiteHeader";

export default function SacsEnfant() {
  return (
    <main className="min-h-screen bg-[#080808] text-white">
      <SiteHeader />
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
