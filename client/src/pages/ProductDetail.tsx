import { useParams, useLocation, Link } from "wouter";
import { getPricingSummary } from "@shared/pricing";
import { useProduct, useProducts } from "@/hooks/use-products";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { useCartStore } from "@/hooks/use-cart-store";
import { useCurrencyStore } from "@/hooks/use-currency";
import { useAuth } from "@/hooks/use-auth";
import { useCustomerProfile } from "@/hooks/use-customer-profile";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { startStripeCheckout } from "@/lib/checkout";
import { ProductCard } from "@/components/ProductCard";
import { Loader2, Minus, Plus, Star, ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

// Guard: only accept a strict positive integer as product id (prevent path traversal)
function parseSafeId(raw: string | undefined): number | null {
  if (!raw) return null;
  const str = String(raw).trim();
  if (!/^\d{1,10}$/.test(str)) return null;
  const n = parseInt(str, 10);
  if (!Number.isFinite(n) || n <= 0) return null;
  return n;
}

// Category display names in French
const CATEGORY_FR: Record<string, string> = {
  Men: "Homme",
  Women: "Femme",
  Accessories: "Accessoires",
  Gifts: "Cadeaux & Parfums",
  African: "Bazin & Tissus Africains",
};

export default function ProductDetail() {
  const { id } = useParams<{ id: string }>();
  const productId = parseSafeId(id);
  const { data: product, isLoading, error } = useProduct(productId ?? 0);
  const { data: relatedProducts } = useProducts(product?.category);
  const addItem = useCartStore(state => state.addItem);
  const { format } = useCurrencyStore();
  const { isAuthenticated } = useAuth();
  const { isComplete: hasShippingProfile } = useCustomerProfile(isAuthenticated);
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [quantity, setQuantity] = useState(1);
  const [imgIndex, setImgIndex] = useState(0);

  // If ID is not a valid positive integer → reject immediately
  if (productId === null) {
    return (
      <div className="h-screen w-full flex flex-col items-center justify-center space-y-4">
        <h1 className="text-2xl font-serif">Produit introuvable</h1>
        <Button onClick={() => window.history.back()}>Retour</Button>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="h-screen w-full flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="h-screen w-full flex flex-col items-center justify-center space-y-4">
        <h1 className="text-2xl font-serif">Produit introuvable</h1>
        <Button onClick={() => window.history.back()}>Retour</Button>
      </div>
    );
  }

  // Build full image gallery from main image + extraImages
  const extraImages: string[] = (() => {
    try { return product.extraImages ? JSON.parse(product.extraImages) : []; }
    catch { return []; }
  })();
  const gallery = [product.image, ...extraImages];
  const pricing = getPricingSummary(product.price);

  const handleAddToCart = () => {
    for (let i = 0; i < quantity; i++) addItem(product);
  };

  const handleCheckout = async () => {
    if (!isAuthenticated) {
      toast({
        title: "Connexion requise",
        description: "Inscrivez-vous ou connectez-vous avant de proceder au paiement.",
      });
      setLocation("/account");
      return;
    }

    if (!hasShippingProfile) {
      toast({
        title: "Adresse requise",
        description: "Ajoutez votre telephone et votre adresse de livraison avant de proceder au paiement.",
      });
      setLocation("/account");
      return;
    }

    try {
      await startStripeCheckout([{ id: product.id, quantity }]);
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Paiement indisponible",
        description: error instanceof Error ? error.message : "Impossible d'ouvrir Stripe pour le moment.",
      });
    }
  };

  const categoryLabel = CATEGORY_FR[product.category] ?? product.category;

  return (
    <div className="min-h-screen flex flex-col">
      <Navigation />

      <main className="flex-1 pt-24 pb-16">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-24">

            {/* ── Image Gallery with arrows ── */}
            <div className="space-y-4">
              <div className="relative aspect-[3/4] bg-secondary overflow-hidden w-full group">
                <AnimatePresence mode="wait">
                  <motion.img
                    key={imgIndex}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.35 }}
                    src={gallery[imgIndex]}
                    alt={`${product.name} — photo ${imgIndex + 1}`}
                    className="h-full w-full object-cover cursor-zoom-in"
                  />
                </AnimatePresence>

                {/* Prev / Next arrows — always visible when multiple images */}
                {gallery.length > 1 && (
                  <>
                    <button
                      onClick={() => setImgIndex((i) => (i - 1 + gallery.length) % gallery.length)}
                      className="absolute left-3 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white shadow-md rounded-full p-2 z-10 transition-all"
                    >
                      <ChevronLeft className="h-5 w-5 text-black" />
                    </button>
                    <button
                      onClick={() => setImgIndex((i) => (i + 1) % gallery.length)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white shadow-md rounded-full p-2 z-10 transition-all"
                    >
                      <ChevronRight className="h-5 w-5 text-black" />
                    </button>
                    {/* Dot indicators */}
                    <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-2 z-10">
                      {gallery.map((_, i) => (
                        <button
                          key={i}
                          onClick={() => setImgIndex(i)}
                          className={`h-2 w-2 rounded-full transition-all ${
                            i === imgIndex ? "bg-white scale-125" : "bg-white/50"
                          }`}
                        />
                      ))}
                    </div>
                  </>
                )}
              </div>

              {/* Thumbnails */}
              {gallery.length > 1 && (
                <div className="flex gap-3 mt-3">
                  {gallery.map((src, i) => (
                    <button
                      key={i}
                      onClick={() => setImgIndex(i)}
                      className={`aspect-square w-20 overflow-hidden border-2 transition-all ${
                        i === imgIndex ? "border-foreground" : "border-transparent opacity-60 hover:opacity-100"
                      }`}
                    >
                      <img src={src} alt={`Miniature ${i + 1}`} className="h-full w-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* ── Product Info ── */}
            <div className="flex flex-col justify-center sticky top-24 h-fit">
              <span className="text-sm text-muted-foreground uppercase tracking-widest mb-4">
                {categoryLabel}
              </span>
              <h1 className="font-serif text-4xl lg:text-5xl mb-6">{product.name}</h1>
              <div className="mb-8 space-y-2">
                <p className="text-sm uppercase tracking-[0.3em] text-muted-foreground">Promotion valide -10%</p>
                <div className="flex items-end gap-4">
                  <p className="text-lg text-muted-foreground line-through">{format(pricing.originalEur)}</p>
                  <p className="text-3xl font-light">{format(pricing.discountedEur)}</p>
                </div>
              </div>

              <div className="prose prose-sm text-muted-foreground mb-10 max-w-md">
                <p>{product.description}</p>
                <ul>
                  <li>Matières de qualité supérieure</li>
                  <li>Sourcing éthique et responsable</li>
                  <li>Livré avec pochette et certificat d'authenticité</li>
                </ul>
              </div>

              <div className="space-y-6 max-w-md">
                <div className="flex items-center space-x-4">
                  <span className="text-sm font-medium uppercase tracking-widest">Quantité</span>
                  <div className="flex items-center border border-border">
                    <button
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="p-3 hover:bg-secondary transition-colors"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="w-10 text-center text-sm">{quantity}</span>
                    <button
                      onClick={() => setQuantity(quantity + 1)}
                      className="p-3 hover:bg-secondary transition-colors"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>
                </div>

                <div className="flex gap-4">
                  <Button
                    onClick={handleAddToCart}
                    className="flex-1 h-14 uppercase tracking-widest bg-primary text-primary-foreground hover:bg-primary/90 rounded-none"
                  >
                    Ajouter au panier
                  </Button>
                  <Button
                    variant="outline"
                    className="h-14 aspect-square rounded-none"
                    title="Ajouter aux favoris"
                  >
                    <Star className="h-5 w-5" />
                  </Button>
                </div>

                {/* Commander → dev modal */}
                <Button
                  variant="outline"
                  onClick={handleCheckout}
                  className="w-full h-14 uppercase tracking-widest rounded-none border-foreground"
                >
                  Payer avec Stripe
                </Button>

                <p className="text-xs text-muted-foreground text-center">
                  Livraison offerte et reduction de 10% deja appliquee sur ce produit.
                </p>
                <p className="text-xs text-muted-foreground text-center leading-relaxed">
                  En poursuivant vers Stripe, vous confirmez avoir lu les <Link href="/legal/terms" className="underline underline-offset-4">conditions de vente</Link>, la <Link href="/legal/refund-policy" className="underline underline-offset-4">politique de remboursement</Link> et la <Link href="/legal/privacy-cookies" className="underline underline-offset-4">politique de confidentialite et cookies</Link>.
                </p>
              </div>
            </div>
          </div>

          {/* Related Products */}
          <div className="mt-32">
            <h2 className="font-serif text-3xl mb-12 text-center">Vous aimerez aussi</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {relatedProducts?.filter(p => p.id !== product.id).slice(0, 4).map(p => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
