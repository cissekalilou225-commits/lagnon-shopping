const categories = [
  {
    name: "SACS FEMME",
    description: "Élégance et raffinement",
    image: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=1200&q=85",
    href: "/sacs-femme",
  },
  {
    name: "SACS HOMME",
    description: "Le style au quotidien",
    image: "https://wornandwound.com/library/uploads/2023/11/Fossil_Lennox.jpg",
    href: "/sacs-homme",
  },
  {
    name: "SACS ENFANT",
    description: "Des modèles pleins de charme",
    image: "https://media.brunellocucinelli.com/image/upload/f_auto%2Cq_auto/t_bc_sfcc_v_image/v1705567069/prod/seecommerce/original/241BL960B022-C706-F.jpeg",
    href: "/sacs-enfant",
  },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-[#080808] text-white">
      <header className="sticky top-0 z-30 border-b border-[#C9A45C]/25 bg-[#080808]/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-5 px-6 py-3">
          <a href="/" aria-label="Lagnon Shopping - Accueil" className="flex items-center gap-3">
            <img src="/logo-lagnon.svg" alt="Logo Lagnon Shopping" className="h-14 w-14 object-contain" />
            <div>
              <p className="font-serif text-xl tracking-[0.2em] text-[#D8B66F]">LAGNON</p>
              <p className="text-[10px] tracking-[0.38em] text-stone-300">SHOPPING</p>
            </div>
          </a>
          <nav className="flex flex-wrap items-center gap-5 text-[11px] tracking-[0.18em] text-stone-200">
            <a href="/" className="transition hover:text-[#D8B66F]">ACCUEIL</a>
            <a href="#collections" className="transition hover:text-[#D8B66F]">COLLECTIONS</a>
            <a href="/promotions" className="font-semibold text-[#D8B66F] transition hover:text-white">PROMOTIONS</a>
            <a href="/compte" className="transition hover:text-[#D8B66F]">MON COMPTE</a>
            <a href="#contact" className="transition hover:text-[#D8B66F]">CONTACT</a>
          </nav>
        </div>
      </header>

      <section className="relative flex min-h-[650px] items-center overflow-hidden">
        <div
          className="absolute inset-0 scale-105 bg-cover bg-center"
          style={{
            backgroundImage: "url('https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=2400&q=90')",
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black via-black/80 to-black/25" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/15" />
        <div className="relative mx-auto w-full max-w-7xl px-6 py-28">
          <p className="mb-6 text-[10px] font-semibold tracking-[0.48em] text-[#D8B66F] md:text-xs">
            L'ART DU STYLE · COLLECTIONS SÉLECTIONNÉES
          </p>
          <h1 className="max-w-3xl font-serif text-5xl leading-[1.12] md:text-7xl">
            L'ÉLÉGANCE
            <br />
            <span className="text-[#D8B66F]">SE PORTE.</span>
          </h1>
          <p className="mt-7 max-w-lg text-sm leading-7 text-stone-200">
            Des sacs choisis avec soin pour révéler votre style, au quotidien
            comme dans les plus beaux moments.
          </p>
          <a
            href="#collections"
            className="mt-10 inline-flex items-center border border-[#D8B66F] bg-[#D8B66F] px-9 py-4 text-[11px] font-bold tracking-[0.2em] text-black transition hover:bg-transparent hover:text-[#E6C982]"
          >
            DÉCOUVRIR LES COLLECTIONS <span className="ml-3">→</span>
          </a>
          <p className="mt-8 text-[10px] tracking-[0.3em] text-stone-400">FEMME · HOMME · ENFANT</p>
        </div>
      </section>

      <section id="collections" className="mx-auto max-w-7xl px-6 py-24">
        <div className="mb-12 text-center">
          <p className="text-[10px] font-semibold tracking-[0.45em] text-[#D8B66F]">TROUVEZ VOTRE SIGNATURE</p>
          <h2 className="mt-4 font-serif text-4xl md:text-5xl">Nos collections</h2>
          <div className="mx-auto mt-5 h-px w-20 bg-[#C9A45C]" />
          <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-stone-400">
            Trois univers, une même exigence : le goût du détail et le plaisir de bien choisir.
          </p>
        </div>
        <div className="grid gap-7 md:grid-cols-3">
          {categories.map((category) => (
            <a
              href={category.href}
              key={category.name}
              className="group relative h-[430px] overflow-hidden border border-white/10 bg-[#171717]"
            >
              <img
                src={category.image}
                alt={category.name}
                loading="lazy"
                className="h-full w-full object-cover brightness-[0.88] saturate-[0.72] contrast-[1.05] transition duration-700 group-hover:scale-105 group-hover:brightness-100 group-hover:saturate-100"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/25 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-7">
                <div className="mb-4 h-px w-12 bg-[#D8B66F] transition-all duration-500 group-hover:w-20" />
                <h3 className="font-serif text-2xl text-[#E4C783]">{category.name}</h3>
                <p className="mt-2 text-sm text-stone-200">{category.description}</p>
                <p className="mt-6 text-[10px] font-semibold tracking-[0.22em] text-white">
                  EXPLORER LA COLLECTION <span className="ml-2 text-[#D8B66F]">→</span>
                </p>
              </div>
            </a>
          ))}
        </div>
      </section>

      <section className="relative overflow-hidden border-y border-[#C9A45C]/20 bg-[#15110A] px-6 py-24 text-center">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-20"
          style={{ backgroundImage: "url('https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=1800&q=85')" }}
        />
        <div className="relative mx-auto max-w-3xl">
          <p className="text-[10px] font-bold tracking-[0.45em] text-[#D8B66F]">LA SÉLECTION DU MOMENT</p>
          <h2 className="mt-5 font-serif text-4xl leading-tight md:text-5xl">Le style juste, au bon moment.</h2>
          <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-stone-300">
            Découvrez les offres et les belles opportunités à ne pas manquer sur nos collections.
          </p>
          <a
            href="/promotions"
            className="mt-9 inline-block border border-[#D8B66F] px-10 py-4 text-[10px] font-bold tracking-[0.22em] text-[#E4C783] transition hover:bg-[#D8B66F] hover:text-black"
          >
            VOIR LES PROMOTIONS →
          </a>
        </div>
      </section>

      <section className="px-6 py-24 text-center">
        <img src="/logo-lagnon.svg" alt="" className="mx-auto h-24 w-24" />
        <p className="mt-6 text-[10px] tracking-[0.45em] text-[#D8B66F]">LAGNON SHOPPING</p>
        <h2 className="mx-auto mt-5 max-w-2xl font-serif text-3xl leading-relaxed md:text-5xl">
          Le chic dans chaque détail.
        </h2>
        <div className="mx-auto mt-7 h-px w-20 bg-[#C9A45C]" />
      </section>

      <footer id="contact" className="border-t border-[#C9A45C]/25 bg-black px-6 py-10">
        <div className="mx-auto flex max-w-7xl flex-col items-center text-center">
          <img src="/logo-lagnon.svg" alt="Lagnon Shopping" className="h-16 w-16" />
          <p className="mt-3 text-xs text-stone-400">Le chic dans chaque détail.</p>
          <p className="mt-8 text-[10px] tracking-[0.2em] text-stone-600">© 2026 LAGNON SHOPPING — TOUS DROITS RÉSERVÉS</p>
        </div>
      </footer>
    </main>
  );
}
