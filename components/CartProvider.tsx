"use client";

import { supabase } from "@/lib/supabase";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

type CartProduct = {
  id: string;
  nom: string;
  prix: number;
  image_url: string | null;
  stock: number;
};

type CartItem = CartProduct & { quantity: number };

type CartContextValue = {
  items: CartItem[];
  addItem: (product: CartProduct) => void;
  changeQuantity: (id: string, quantity: number) => void;
  removeItem: (id: string) => void;
  openCart: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);
const WHATSAPP_NUMBER = "22579803489";
const money = (value: number) =>
  new Intl.NumberFormat("fr-FR").format(value) + " FCFA";

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart doit être utilisé dans CartProvider");
  return context;
}

export default function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerAddress, setCustomerAddress] = useState("");
  const [checkoutMessage, setCheckoutMessage] = useState("");
  const [checkoutLoading, setCheckoutLoading] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("lagnon-shopping-cart");
      if (saved) {
        const parsed = JSON.parse(saved) as CartItem[];
        if (Array.isArray(parsed)) setItems(parsed);
      }
    } catch {
      window.localStorage.removeItem("lagnon-shopping-cart");
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) {
      window.localStorage.setItem("lagnon-shopping-cart", JSON.stringify(items));
    }
  }, [items, ready]);

  const addItem = useCallback((product: CartProduct) => {
    setItems((current) => {
      const existing = current.find((item) => item.id === product.id);
      if (existing) {
        return current.map((item) =>
          item.id === product.id
            ? { ...item, ...product, quantity: Math.min(item.quantity + 1, product.stock) }
            : item
        );
      }
      return [...current, { ...product, quantity: 1 }];
    });
    setIsOpen(true);
  }, []);

  const changeQuantity = useCallback((id: string, quantity: number) => {
    setItems((current) =>
      current
        .map((item) =>
          item.id === id
            ? { ...item, quantity: Math.max(1, Math.min(quantity, item.stock)) }
            : item
        )
    );
  }, []);

  const removeItem = useCallback((id: string) => {
    setItems((current) => current.filter((item) => item.id !== id));
  }, []);

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const total = items.reduce((sum, item) => sum + item.prix * item.quantity, 0);

  const customerDetailsComplete =
    customerName.trim().length > 1 &&
    customerPhone.trim().length >= 6 &&
    customerAddress.trim().length > 3;

  const message = [
    "Bonjour Lagnon Shopping, je souhaite commander :",
    ...items.map((item) => `- ${item.nom} x${item.quantity} : ${money(item.prix * item.quantity)}`),
    `Total : ${money(total)}`,
    "",
    "MES COORDONNÉES",
    `Nom : ${customerName.trim()}`,
    `Téléphone : ${customerPhone.trim()}`,
    `Adresse de livraison : ${customerAddress.trim()}`,
    "",
    "Merci de me confirmer la disponibilité et les frais de livraison.",
  ].join("\n");



  async function submitOrder() {
    if (!customerDetailsComplete || items.length === 0 || checkoutLoading) return;
    setCheckoutLoading(true);
    setCheckoutMessage("Enregistrement de la commande…");
    const whatsappWindow = window.open("about:blank", "_blank");
    try {
      const { data: sessionData } = await supabase.auth.getSession();
      if (!sessionData.session) {
        whatsappWindow?.close();
        setCheckoutMessage("Connecte-toi ou crée un compte client avant de confirmer ta commande.");
        return;
      }

      const { data, error } = await supabase.rpc("create_lagnon_order", {
        p_customer_name: customerName.trim(),
        p_customer_phone: customerPhone.trim(),
        p_delivery_address: customerAddress.trim(),
        p_items: items.map((item) => ({ product_id: item.id, quantity: item.quantity })),
      });
      if (error) {
        whatsappWindow?.close();
        setCheckoutMessage(error.message);
        return;
      }

      const order = Array.isArray(data) ? data[0] : data;
      if (!order?.order_number) {
        whatsappWindow?.close();
        setCheckoutMessage("La commande a été enregistrée, mais sa référence n’a pas pu être récupérée. Consulte ton compte client.");
        return;
      }
      const orderText = [
        "Bonjour Lagnon Shopping, je viens d’enregistrer ma commande sur le site.",
        "Référence : " + order.order_number,
        ...items.map((item) => "- " + item.nom + " x" + item.quantity + " : " + money(item.prix * item.quantity)),
        "Total : " + money(Number(order.order_total)),
        "",
        "Nom : " + customerName.trim(),
        "Téléphone : " + customerPhone.trim(),
        "Adresse : " + customerAddress.trim(),
        "Merci de confirmer la disponibilité et les frais de livraison.",
      ].join("\n");
      if (whatsappWindow) {
        whatsappWindow.location.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(orderText)}`;
      } else {
        setCheckoutMessage("Commande enregistrée. Référence : " + order.order_number + ". Consulte ton compte client.");
      }
      setCheckoutMessage("Commande " + order.order_number + " enregistrée ! WhatsApp va s’ouvrir pour finaliser la confirmation.");
      setItems([]);
      window.localStorage.removeItem("lagnon-shopping-cart");
    } catch (error) {
      whatsappWindow?.close();
      setCheckoutMessage(error instanceof Error ? error.message : "Une erreur est survenue pendant la commande.");
    } finally {
      setCheckoutLoading(false);
    }
  }

  const value = useMemo(
    () => ({ items, addItem, changeQuantity, removeItem, openCart: () => setIsOpen(true) }),
    [items, addItem, changeQuantity, removeItem]
  );

  return (
    <CartContext.Provider value={value}>
      {children}

      <button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-label={`Ouvrir le panier, ${totalItems} article(s)`}
        className="fixed bottom-5 left-5 z-50 flex items-center gap-3 rounded-full border border-[#D8B66F]/70 bg-[#101010] px-5 py-3 text-xs font-bold tracking-wide text-[#E4C783] shadow-[0_8px_30px_rgba(0,0,0,0.5)] transition hover:-translate-y-1 hover:bg-[#D8B66F] hover:text-black"
      >
        <span aria-hidden="true">♧</span>
        MON PANIER
        <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-[#D8B66F] px-1.5 text-[10px] text-black">
          {totalItems}
        </span>
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-[70] flex justify-end bg-black/70" onClick={() => setIsOpen(false)}>
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="cart-title"
            className="flex h-full w-full max-w-md flex-col border-l border-[#D8B66F]/30 bg-[#0B0B0B] text-white shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
              <div>
                <p className="text-[9px] tracking-[0.3em] text-[#D8B66F]">LAGNON SHOPPING</p>
                <h2 id="cart-title" className="mt-1 font-serif text-2xl">Mon panier</h2>
              </div>
              <button type="button" onClick={() => setIsOpen(false)} aria-label="Fermer le panier" className="text-2xl text-stone-400 hover:text-white">×</button>
            </div>

            {items.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
                <span className="font-serif text-5xl text-[#D8B66F]">L</span>
                <p className="mt-5 font-serif text-xl">Votre panier est vide</p>
                <p className="mt-2 text-sm text-stone-400">Ajoutez vos modèles préférés pour préparer votre commande.</p>
                <button type="button" onClick={() => setIsOpen(false)} className="mt-7 border border-[#D8B66F] px-6 py-3 text-[10px] font-bold tracking-[0.18em] text-[#D8B66F] hover:bg-[#D8B66F] hover:text-black">CONTINUER MES ACHATS</button>
              </div>
            ) : (
              <>
                <div className="flex-1 space-y-4 overflow-y-auto px-5 py-5">
                  {items.map((item) => (
                    <article key={item.id} className="flex gap-4 border-b border-white/10 pb-4">
                      <div className="h-24 w-20 shrink-0 overflow-hidden bg-[#1A1A1A]">
                        {item.image_url ? <img src={item.image_url} alt={item.nom} className="h-full w-full object-cover" /> : <div className="flex h-full items-center justify-center font-serif text-3xl text-[#D8B66F]">L</div>}
                      </div>
                      <div className="min-w-0 flex-1">
                        <h3 className="font-serif text-base">{item.nom}</h3>
                        <p className="mt-1 text-sm text-[#D8B66F]">{money(item.prix)}</p>
                        <div className="mt-3 flex items-center gap-3">
                          <button type="button" onClick={() => changeQuantity(item.id, item.quantity - 1)} aria-label="Diminuer la quantité" className="h-7 w-7 border border-white/20 text-white hover:border-[#D8B66F]">−</button>
                          <span className="min-w-4 text-center text-sm">{item.quantity}</span>
                          <button type="button" onClick={() => changeQuantity(item.id, item.quantity + 1)} disabled={item.quantity >= item.stock} aria-label="Augmenter la quantité" className="h-7 w-7 border border-white/20 text-white hover:border-[#D8B66F] disabled:opacity-30">+</button>
                          <button type="button" onClick={() => removeItem(item.id)} className="ml-auto text-[10px] tracking-wider text-stone-500 underline hover:text-white">RETIRER</button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
                <div className="border-t border-[#D8B66F]/25 bg-[#111] px-6 py-6">
                  <div className="flex items-center justify-between text-sm text-stone-300">
                    <span>Sous-total ({totalItems} article{totalItems > 1 ? "s" : ""})</span>
                    <strong className="text-lg text-[#D8B66F]">{money(total)}</strong>
                  </div>
                  <p className="mt-2 text-[11px] leading-5 text-stone-500">Renseignez vos coordonnées pour préparer votre commande. Les frais de livraison seront confirmés sur WhatsApp.</p>
                  <div className="mt-5 space-y-3">
                    <label className="block text-[10px] font-semibold tracking-[0.15em] text-[#D8B66F]">
                      NOM COMPLET
                      <input
                        type="text"
                        autoComplete="name"
                        required
                        value={customerName}
                        onChange={(event) => setCustomerName(event.target.value)}
                        placeholder="Votre nom et prénom"
                        className="mt-2 w-full border border-white/15 bg-black px-4 py-3 text-sm font-normal tracking-normal text-white outline-none placeholder:text-stone-600 focus:border-[#D8B66F]"
                      />
                    </label>
                    <label className="block text-[10px] font-semibold tracking-[0.15em] text-[#D8B66F]">
                      NUMÉRO DE TÉLÉPHONE
                      <input
                        type="tel"
                        autoComplete="tel"
                        required
                        value={customerPhone}
                        onChange={(event) => setCustomerPhone(event.target.value)}
                        placeholder="Ex. +225 07 00 00 00 00"
                        className="mt-2 w-full border border-white/15 bg-black px-4 py-3 text-sm font-normal tracking-normal text-white outline-none placeholder:text-stone-600 focus:border-[#D8B66F]"
                      />
                    </label>
                    <label className="block text-[10px] font-semibold tracking-[0.15em] text-[#D8B66F]">
                      ADRESSE DE LIVRAISON
                      <textarea
                        autoComplete="street-address"
                        required
                        rows={2}
                        value={customerAddress}
                        onChange={(event) => setCustomerAddress(event.target.value)}
                        placeholder="Ville, quartier, rue et repère"
                        className="mt-2 w-full resize-y border border-white/15 bg-black px-4 py-3 text-sm font-normal tracking-normal text-white outline-none placeholder:text-stone-600 focus:border-[#D8B66F]"
                      />
                    </label>
                  </div>
                  {customerDetailsComplete ? (
                    <button type="button" onClick={submitOrder} disabled={checkoutLoading} className="mt-5 flex w-full items-center justify-center bg-[#D8B66F] px-5 py-4 text-[10px] font-extrabold tracking-[0.18em] text-black transition hover:bg-[#E8CB79] disabled:opacity-60">
                      {checkoutLoading ? "ENREGISTREMENT…" : "ENREGISTRER ET CONFIRMER SUR WHATSAPP →"}
                    </button>
                  ) : (
                    <button type="button" disabled className="mt-5 flex w-full cursor-not-allowed items-center justify-center bg-[#8C7546] px-5 py-4 text-[10px] font-extrabold tracking-[0.18em] text-black/70">
                      REMPLISSEZ VOS COORDONNÉES
                    </button>
                  )}
                  {checkoutMessage && <p className="mt-3 text-xs leading-5 text-[#D8B66F]">{checkoutMessage} {checkoutMessage.includes("Connecte-toi") && <a href="/compte" className="underline">Accéder à mon compte</a>}</p>}
                  <button type="button" onClick={() => setIsOpen(false)} className="mt-4 w-full text-center text-[10px] tracking-[0.15em] text-stone-400 hover:text-white">CONTINUER MES ACHATS</button>
                </div>
              </>
            )}
          </section>
        </div>
      )}
    </CartContext.Provider>
  );
}
