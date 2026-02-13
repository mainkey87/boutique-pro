import { Link } from "wouter";
import { Product } from "@shared/schema";
import { useCartStore } from "@/hooks/use-cart-store";
import { Plus } from "lucide-react";
import { motion } from "framer-motion";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const addItem = useCartStore(state => state.addItem);

  return (
    <div className="group relative">
      <Link href={`/products/${product.id}`}>
        <div className="aspect-[3/4] overflow-hidden bg-secondary relative cursor-pointer">
          <motion.img 
            whileHover={{ scale: 1.05 }}
            transition={{ duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] }}
            src={product.image} 
            alt={product.name} 
            className="h-full w-full object-cover"
          />
          {product.isFeatured && (
            <span className="absolute top-3 left-3 bg-white/90 backdrop-blur text-xs px-2 py-1 uppercase tracking-wider">
              Featured
            </span>
          )}
          
          <div className="absolute bottom-0 left-0 right-0 p-4 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-in-out bg-white/90 backdrop-blur supports-[backdrop-filter]:bg-white/50">
            <button 
              onClick={(e) => {
                e.preventDefault();
                addItem(product);
              }}
              className="w-full flex items-center justify-center gap-2 py-2 text-xs uppercase tracking-widest hover:text-accent transition-colors"
            >
              <Plus className="h-3 w-3" /> Add to Bag
            </button>
          </div>
        </div>
      </Link>
      
      <div className="mt-4 text-center">
        <Link href={`/products/${product.id}`} className="block">
          <h3 className="font-medium text-sm hover:text-accent transition-colors cursor-pointer">
            {product.name}
          </h3>
        </Link>
        <p className="mt-1 text-sm text-muted-foreground">${Number(product.price).toFixed(2)}</p>
      </div>
    </div>
  );
}
