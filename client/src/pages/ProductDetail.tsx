import { useParams } from "wouter";
import { useProduct, useProducts } from "@/hooks/use-products";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { useCartStore } from "@/hooks/use-cart-store";
import { Button } from "@/components/ui/button";
import { ProductCard } from "@/components/ProductCard";
import { Loader2, Minus, Plus, Star } from "lucide-react";
import { useState } from "react";
import { motion } from "framer-motion";

export default function ProductDetail() {
  const { id } = useParams<{ id: string }>();
  const productId = parseInt(id || "0");
  const { data: product, isLoading, error } = useProduct(productId);
  const { data: relatedProducts } = useProducts(product?.category);
  const addItem = useCartStore(state => state.addItem);
  const [quantity, setQuantity] = useState(1);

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
        <h1 className="text-2xl font-serif">Product not found</h1>
        <Button onClick={() => window.history.back()}>Go Back</Button>
      </div>
    );
  }

  const handleAddToCart = () => {
    // Add item multiple times based on quantity
    for(let i=0; i<quantity; i++) {
      addItem(product);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navigation />
      
      <main className="flex-1 pt-24 pb-16">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-24">
            {/* Product Image Gallery */}
            <div className="space-y-4">
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.6 }}
                className="aspect-[3/4] bg-secondary overflow-hidden w-full"
              >
                <img 
                  src={product.image} 
                  alt={product.name}
                  className="h-full w-full object-cover hover:scale-105 transition-transform duration-700 cursor-zoom-in"
                />
              </motion.div>
              {/* Thumbnail grid would go here in full implementation */}
            </div>

            {/* Product Info */}
            <div className="flex flex-col justify-center sticky top-24 h-fit">
              <span className="text-sm text-muted-foreground uppercase tracking-widest mb-4">
                {product.category}
              </span>
              <h1 className="font-serif text-4xl lg:text-5xl mb-6">{product.name}</h1>
              <p className="text-2xl font-light mb-8">${Number(product.price).toFixed(2)}</p>
              
              <div className="prose prose-sm text-muted-foreground mb-10 max-w-md">
                <p>{product.description}</p>
                <ul>
                  <li>Premium Italian craftsmanship</li>
                  <li>Ethically sourced materials</li>
                  <li>Includes dust bag and authenticity card</li>
                </ul>
              </div>

              <div className="space-y-6 max-w-md">
                <div className="flex items-center space-x-4">
                  <span className="text-sm font-medium">Quantity</span>
                  <div className="flex items-center border border-border rounded-sm">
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
                    Add to Bag
                  </Button>
                  <Button 
                    variant="outline"
                    className="h-14 aspect-square rounded-none"
                  >
                    <Star className="h-5 w-5" />
                  </Button>
                </div>

                <p className="text-xs text-muted-foreground text-center">
                  Free shipping and returns on all orders.
                </p>
              </div>
            </div>
          </div>

          {/* Related Products */}
          <div className="mt-32">
            <h2 className="font-serif text-3xl mb-12 text-center">You May Also Like</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {relatedProducts?.filter(p => p.id !== product.id).slice(0, 4).map(product => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
