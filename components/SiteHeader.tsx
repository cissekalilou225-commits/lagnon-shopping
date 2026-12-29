"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export default function SiteHeader() {
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    let active = true;
    async function checkAdmin() {
      const { data: sessionData } = await supabase.auth.getSession();
      if (!sessionData.session) {
        if (active) setIsAdmin(false);
        return;
      }
      const { data } = await supabase.rpc("is_lagnon_admin");
      if (active) setIsAdmin(data === true);
    }
    void checkAdmin();
    const { data: listener } = supabase.auth.onAuthStateChange(() => {
      void checkAdmin();
    });
    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  const links = [
    { href: "/", label: "ACCUEIL" },
    { href: "/sacs-femme", label: "FEMME" },
    { href: "/sacs-homme", label: "HOMME" },
    { href: "/sacs-enfant", label: "ENFANT" },
    { href: "/promotions", label: "PROMOTIONS" },
    { href: "/compte", label: "MON COMPTE" },
    { href: "/compte#mot-de-passe", label: "MOT DE PASSE" },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-[#C9A45C]/25 bg-[#080808]/95 px-4 py-3 text-white backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4">
        <a href="/" aria-label="Lagnon Shopping - Accueil" className="flex items-center gap-3">
          <img src="/logo-lagnon.svg" alt="Logo Lagnon Shopping" className="h-12 w-12 object-contain" />
          <span className="font-serif text-lg tracking-[0.2em] text-[#D8B66F]">
            LAGNON <span className="block text-[9px] tracking-[0.35em] text-stone-300">SHOPPING</span>
          </span>
        </a>
        <nav aria-label="Navigation principale" className="flex flex-wrap items-center justify-center gap-x-4 gap-y-3 text-[10px] font-semibold tracking-[0.13em] text-stone-200 md:gap-x-5">
          {links.map((link) => (
            <a key={link.href} href={link.href} className="transition hover:text-[#D8B66F]">{link.label}</a>
          ))}
          {isAdmin && (
            <a href="/admin" className="border border-[#D8B66F]/60 px-3 py-2 text-[#D8B66F] transition hover:bg-[#D8B66F] hover:text-black">
              ADMINISTRATION
            </a>
          )}
        </nav>
      </div>
    </header>
  );
}
