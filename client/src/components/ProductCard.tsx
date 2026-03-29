import { useState } from "react";
import { Link } from "wouter";
import { Product } from "@shared/schema";
import { getPricingSummary } from "@shared/pricing";
import { useCartStore } from "@/hooks/use-cart-store";
import { useCurrencyStore } from "@/hooks/use-currency";
import { Plus, ChevronLeft, ChevronRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const addItem = useCartStore(state => state.addItem);
  const { format } = useCurrencyStore();
  const [imgIndex, setImgIndex] = useState(0);
  const pricing = getPricingSummary(product.price);

  // Build gallery: main image + any extra images (JSON array stored as text)
  const extraImages: string[] = (() => {
    try {
      return product.extraImages ? JSON.parse(product.extraImages) : [];
    } catch {
      return [];
    }
  })();
  const gallery = [product.image, ...extraImages];

  const prevImg = (e: React.MouseEvent) => {
    e.preventDefault();
    setImgIndex((i) => (i - 1 + gallery.length) % gallery.length);
  };
  const nextImg = (e: React.MouseEvent) => {
    e.preventDefault();
    setImgIndex((i) => (i + 1) % gallery.length);
  };

  return (
    <div className="group relative">
      <Link href={`/products/${product.id}`}>
        <div className="aspect-[3/4] overflow-hidden bg-secondary relative cursor-pointer">
          <AnimatePresence mode="wait">
            <motion.img
              key={imgIndex}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
              whileHover={gallery.length === 1 ? { scale: 1.05 } : undefined}
              src={gallery[imgIndex]}
              alt={`${product.name} ${imgIndex + 1}`}
              className="h-full w-full object-cover"
            />
          </AnimatePresence>

          {product.isFeatured && (
            <span className="absolute top-3 left-3 bg-white/90 backdrop-blur text-xs px-2 py-1 uppercase tracking-wider">
              Vedette
            </span>
          )}

          <span className="absolute top-3 right-3 bg-black text-white text-[10px] px-2 py-1 uppercase tracking-[0.2em]">
            -{pricing.discountPercent}%
          </span>

          {/* Multi-image navigation arrows (for products like Bazin 1 & 2) */}
          {gallery.length > 1 && (
            <>
              <button
                onClick={prevImg}
                className="absolute left-2 top-1/2 -translate-y-1/2 bg-white/80 rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity z-10"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                onClick={nextImg}
                className="absolute right-2 top-1/2 -translate-y-1/2 bg-white/80 rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity z-10"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
              <div className="absolute bottom-12 left-0 right-0 flex justify-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                {gallery.map((_, i) => (
                  <span
                    key={i}
                    className={`h-1.5 w-1.5 rounded-full ${i === imgIndex ? "bg-white" : "bg-white/50"}`}
                  />
                ))}
              </div>
            </>
          )}

          <div className="absolute bottom-0 left-0 right-0 p-4 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-in-out bg-white/90 backdrop-blur supports-[backdrop-filter]:bg-white/50">
            <button
              onClick={(e) => {
                e.preventDefault();
                addItem(product);
              }}
              className="w-full flex items-center justify-center gap-2 py-2 text-xs uppercase tracking-widest hover:text-accent transition-colors"
            >
              <Plus className="h-3 w-3" /> Ajouter au panier
            </button>
          </div>
        </div>
      </Link>

      <div className="mt-4 text-center">
        <Link href={`/products/${product.id}`} className="block">
          <h3 className="font-serif text-sm tracking-wide hover:text-accent transition-colors cursor-pointer">
            {product.name}
          </h3>
        </Link>
        <div className="mt-1 space-y-1">
          <p className="text-[11px] uppercase tracking-widest text-muted-foreground line-through font-light">
            {format(pricing.originalEur)}
          </p>
          <p className="text-sm uppercase tracking-widest text-foreground font-medium">
            {format(pricing.discountedEur)}
          </p>
        </div>
      </div>
    </div>
  );
}
