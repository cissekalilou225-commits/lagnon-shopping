
const categories = [
  {
    number: "01",
    name: "Sacs Femme",
    subtitle: "Élégance et raffinement",
    icon: "👜",
    style: "from-amber-900/50 to-black",
  },
  {
    number: "02",
    name: "Sacs Enfant",
    subtitle: "Style et fantaisie",
    icon: "🎒",
    style: "from-yellow-900/50 to-black",
  },
  {
    number: "03",
    name: "Sacs Homme",
    subtitle: "Sobriété et caractère",
    icon: "💼",
    style: "from-stone-700/50 to-black",
  },
];

function Logo() {
  return (
    <a href="#" className="flex items-center gap-3">
      <div className="flex h-20 w-20 flex-col items-center justify-center rounded-xl border border-[#D4AF37] text-[#D4AF37]">
        <span className="text-2xl">♛</span>
        <span className="text-3xl font-serif font-bold">LS</span>
      </div>
      <div>
        <p className="font-serif text-2xl font-bold leading-tight tracking-wider">
          LAGNON
        </p>
        <p className="font-serif text-2xl font-bold leading-tight tracking-wider text-[#D4AF37]">
          SHOPPING
        </p>
        <p className="mt-1 text-xs italic text-zinc-300">
          Le chic dans chaque détail.
        </p>
      </div>
    </a>
  );
}

export default function Home() {
  return (
    <main className="min-h-screen overflow-hidden bg-black text-white">
      <div className="flex flex-wrap justify-around gap-3 border-b border-[#D4AF37]/50 bg-[#080808] px-4 py-3 text-center text-xs font-semibold tracking-wide text-[#D4AF37]">
        <span>♛ BIENVENUE CHEZ LAGNON SHOPPING</span>
        <span>LE CHIC DANS CHAQUE DÉTAIL</span>
      </div>

      <header className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 border-b border-[#D4AF37] px-6 py-6 lg:flex-row">
        <Logo />

        <nav className="flex flex-wrap justify-center gap-6 text-sm font-semibold">
          <a href="#" className="text-[#D4AF37] hover:text-white">Accueil</a>
          <a href="#femme" className="hover:text-[#D4AF37]">Femmes</a>
          <a href="#enfant" className="hover:text-[#D4AF37]">Enfants</a>
          <a href="#homme" className="hover:text-[#D4AF37]">Hommes</a>
        </nav>

        <a
          href="#categories"
          className="rounded-full border-2 border-[#D4AF37] px-7 py-3 font-bold text-[#D4AF37] transition hover:bg-[#D4AF37] hover:text-black"
        >
          🛒 DÉCOUVRIR
        </a>
      </header>

      <section className="relative border-b border-[#D4AF37] bg-[radial-gradient(ellipse_at_75%_45%,#634615_0%,#211608_28%,#090909_70%)]">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-6 py-20 md:grid-cols-2 md:py-28">
          <div className="relative z-10">
            <p className="mb-5 text-sm font-bold tracking-[0.3em] text-[#D4AF37]">
              L'ÉLÉGANCE À CHAQUE INSTANT
            </p>

            <h1 className="font-serif text-5xl font-bold leading-tight md:text-7xl">
              Le style
              <br />
              <span className="text-[#D4AF37]">a son adresse.</span>
            </h1>

            <p className="mt-7 max-w-lg text-base leading-7 text-zinc-200">
              Découvrez une sélection de sacs pour femmes, enfants et hommes.
              Trouvez le détail qui fait toute la différence.
            </p>

            <a
              href="#categories"
              className="mt-9 inline-block rounded-lg bg-gradient-to-r from-[#D4AF37] to-[#F5D477] px-8 py-4 font-bold text-black shadow-lg transition hover:scale-105"
            >
              EXPLORER LA BOUTIQUE →
            </a>
          </div>

          <div className="flex min-h-[330px] items-center justify-center">
            <div className="relative flex h-72 w-72 items-center justify-center rounded-full border border-[#D4AF37]/50 bg-gradient-to-br from-[#79531d] via-[#201608] to-black shadow-[0_0_90px_rgba(212,175,55,0.2)] md:h-96 md:w-96">
              <div className="text-center">
                <span className="block text-9xl drop-shadow-lg">👜</span>
                <p className="mt-5 text-sm font-bold tracking-[0.3em] text-[#D4AF37]">
                  COLLECTION ÉLÉGANCE
                </p>
              </div>
              <span className="absolute -right-3 top-10 text-5xl text-[#D4AF37]">✦</span>
              <span className="absolute -bottom-3 left-8 text-4xl text-[#D4AF37]">✦</span>
            </div>
          </div>
        </div>
      </section>

      <section id="categories" className="mx-auto max-w-7xl px-6 py-20">
        <div className="mb-12 text-center">
          <p className="mb-4 text-xs font-bold tracking-[0.4em] text-[#D4AF37]">
            NOS UNIVERS
          </p>
          <h2 className="font-serif text-3xl md:text-5xl">
            Explorez nos <span className="text-[#D4AF37]">collections</span>
          </h2>
          <p className="mt-4 text-sm text-zinc-400">
            Un style pour chacun, une élégance pour tous.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {categories.map((category, index) => (
            <article
              key={category.number}
              id={["femme", "enfant", "homme"][index]}
              className="group overflow-hidden rounded-2xl border border-[#D4AF37]/70 bg-[#101010] transition duration-300 hover:-translate-y-2 hover:shadow-[0_10px_40px_rgba(212,175,55,0.15)]"
            >
              <div className={`flex h-56 items-center justify-center bg-gradient-to-br ${category.style}`}>
                <span className="text-8xl transition duration-300 group-hover:scale-110">
                  {category.icon}
                </span>
              </div>

              <div className="p-7">
                <p className="text-xs font-bold tracking-[0.3em] text-[#D4AF37]">
                  COLLECTION {category.number}
                </p>
                <h3 className="mt-4 font-serif text-2xl font-bold">
                  {category.name}
                </h3>
                <p className="mt-2 text-sm text-zinc-400">
                  {category.subtitle}
                </p>
                <a
                  href="#contact"
                  className="mt-7 inline-block rounded-full bg-[#D4AF37] px-6 py-3 text-xs font-bold text-black transition hover:bg-white"
                >
                  DÉCOUVRIR →
                </a>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="border-y border-[#D4AF37]/50 bg-gradient-to-r from-black via-[#241a09] to-black px-6 py-16 text-center">
        <p className="text-3xl text-[#D4AF37]">♛</p>
        <h2 className="mt-2 font-serif text-3xl font-bold tracking-[0.15em] md:text-5xl">
          LAGNON SHOPPING
        </h2>
        <p className="mt-4 font-serif text-xl italic text-white">
          Le chic dans chaque détail.
        </p>
        <p className="mt-3 text-sm text-[#D4AF37]">
          Votre style, votre signature.
        </p>
      </section>

      <footer id="contact" className="px-6 py-8 text-center">
        <Logo />
        <p className="mt-6 text-xs text-zinc-500">
          © 2026 Lagnon Shopping. Tous droits réservés.
        </p>
        <p className="mt-3 text-xs tracking-[0.3em] text-[#D4AF37]">
          LE CHIC DANS CHAQUE DÉTAIL.
        </p>
      </footer>
    </main>
  );
}
