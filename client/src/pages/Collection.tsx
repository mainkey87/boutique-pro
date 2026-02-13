import { useParams } from "wouter";
import { useProducts, useCollection } from "@/hooks/use-products";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ProductCard } from "@/components/ProductCard";
import { Loader2 } from "lucide-react";

export default function Collection() {
  const { slug } = useParams<{ slug: string }>();
  const isAll = slug === "all";
  
  const { data: collection, isLoading: loadingCollection } = useCollection(slug || "");
  const { data: products, isLoading: loadingProducts } = useProducts(isAll ? undefined : collection?.name);

  const isLoading = loadingCollection || loadingProducts;

  if (isLoading) {
    return (
      <div className="h-screen w-full flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navigation />
      
      <main className="flex-1 pt-24">
        {/* Collection Header */}
        <div className="bg-secondary/30 py-20 text-center px-4">
          <span className="text-xs uppercase tracking-[0.3em] text-muted-foreground mb-4 block">
            Collection
          </span>
          <h1 className="font-serif text-5xl md:text-6xl mb-6">
            {isAll ? "All Products" : collection?.name || "Collection"}
          </h1>
          <p className="max-w-xl mx-auto text-muted-foreground font-light">
            {isAll 
              ? "Explore our complete range of premium goods, crafted with exceptional attention to detail." 
              : collection?.description}
          </p>
        </div>

        {/* Filters & Grid */}
        <div className="container mx-auto px-6 py-16">
          <div className="flex justify-between items-center mb-8 border-b border-border pb-4">
            <span className="text-sm text-muted-foreground">
              {products?.length || 0} Products
            </span>
            <div className="flex gap-4">
              <button className="text-sm uppercase tracking-widest hover:text-accent transition-colors">
                Sort
              </button>
              <button className="text-sm uppercase tracking-widest hover:text-accent transition-colors">
                Filter
              </button>
            </div>
          </div>

          {products && products.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-12">
              {products.map(product => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="text-center py-32 text-muted-foreground">
              No products found in this collection.
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
