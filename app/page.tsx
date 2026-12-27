const categories = [
  {
    name: "SACS FEMME",
    description: "Élégance et raffinement",
    image: "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=1200&q=85",
    href: "/sacs-femme",
  },
  {
    name: "SACS HOMME",
    description: "Le style au quotidien",
    image: "https://images.unsplash.com/photo-1579556397147-48e5ffa85b84?auto=format&fit=crop&w=1200&q=85",
    href: "/sacs-homme",
  },
  {
    name: "SACS ENFANT",
    description: "Des modèles pleins de charme",
    image: "https://images.unsplash.com/photo-1576252951301-3b7b1e4278d0?auto=format&fit=crop&w=1200&q=85",
    href: "/sacs-enfant",
  },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-[#090909] text-white">
      <header className="border-b border-[#D4AF37]/30 bg-black">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-5 px-6 py-5">
          <a href="/" className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center border border-[#D4AF37] text-2xl text-[#D4AF37]">
              ♛
            </div>
            <div>
              <p className="font-serif text-xl tracking-[0.2em] text-[#D4AF37]">
                LAGNON
              </p>
              <p className="text-[10px] tracking-[0.35em]">SHOPPING</p>
            </div>
          </a>

          <nav className="flex flex-wrap items-center gap-5 text-xs tracking-widest">
            <a href="/" className="hover:text-[#D4AF37]">ACCUEIL</a>
            <a href="#collections" className="hover:text-[#D4AF37]">COLLECTIONS</a>
            <a href="/promotions" className="font-bold text-[#D4AF37] hover:text-white">
              PROMOTIONS
            </a>
            <a href="#contact" className="hover:text-[#D4AF37]">CONTACT</a>
          </nav>
        </div>
      </header>

      <section className="relative flex min-h-[620px] items-center overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-55"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1771072428050-1492abb58f4a?auto=format&fit=crop&fm=jpg&ixid=NHwxMjA3fDA%3D&ixlib=rb-4.1.0&q=60&w=3000')",
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black via-black/75 to-black/20" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/10" />

        <div className="relative mx-auto w-full max-w-7xl px-6 py-28">
          <p className="mb-6 text-xs tracking-[0.4em] text-[#D4AF37]">
            L'UNIVERS DU STYLE ET DE L'ÉLÉGANCE
          </p>
          <h1 className="max-w-3xl font-serif text-5xl leading-tight md:text-7xl">
            LE CHIC DANS
            <br />
            CHAQUE <span className="text-[#D4AF37]">DÉTAIL.</span>
          </h1>
          <p className="mt-7 max-w-lg text-sm leading-7 text-gray-300">
            Découvrez nos collections de sacs pour femme, homme et enfant.
            Trouvez le modèle qui correspond à votre style.
          </p>
          <a
            href="#collections"
            className="mt-10 inline-block border border-[#D4AF37] bg-[#D4AF37] px-9 py-4 text-xs font-bold tracking-widest text-black transition hover:bg-transparent hover:text-[#D4AF37]"
          >
            DÉCOUVRIR NOS COLLECTIONS
          </a>
        </div>
      </section>

      <section id="collections" className="mx-auto max-w-7xl px-6 py-24">
        <div className="mb-12 text-center">
          <p className="text-xs tracking-[0.4em] text-[#D4AF37]">
            TROUVEZ VOTRE STYLE
          </p>
          <h2 className="mt-4 font-serif text-4xl">Nos trois univers</h2>
          <div className="mx-auto mt-5 h-px w-20 bg-[#D4AF37]" />
        </div>

        <div className="grid gap-7 md:grid-cols-3">
          {categories.map((category) => (
            <a
              href={category.href}
              key={category.name}
              className="group relative h-[420px] overflow-hidden bg-[#171717]"
            >
              <img
                src={category.image}
                alt={category.name}
                loading="lazy"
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
                  VISITER LA BOUTIQUE →
                </p>
              </div>
            </a>
          ))}
        </div>
      </section>

      <section className="relative overflow-hidden bg-[#17130B] px-6 py-20 text-center">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-15"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=1800&q=85')",
          }}
        />
        <div className="relative">
          <p className="text-xs font-bold tracking-[0.4em] text-[#D4AF37]">
            OFFRES SPÉCIALES
          </p>
          <h2 className="mt-5 font-serif text-4xl md:text-5xl">
            Les bonnes affaires vous attendent
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-gray-300">
            Retrouvez nos sélections promotionnelles sur les collections
            femme, homme et enfant.
          </p>
          <a
            href="/promotions"
            className="mt-9 inline-block border border-[#D4AF37] bg-[#D4AF37] px-10 py-4 text-xs font-bold tracking-widest text-black transition hover:bg-transparent hover:text-[#D4AF37]"
          >
            DÉCOUVRIR LES PROMOTIONS →
          </a>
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
