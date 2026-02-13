import { motion } from "framer-motion";
import { ArrowRight, Star, ShieldCheck, Truck } from "lucide-react";
import { Link } from "wouter";
import { useProducts, useCollections } from "@/hooks/use-products";
import { ProductCard } from "@/components/ProductCard";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";

export default function Home() {
  const { data: featuredProducts } = useProducts(undefined, true);
  const { data: collections } = useCollections();

  return (
    <div className="min-h-screen flex flex-col">
      <Navigation />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative h-screen w-full overflow-hidden">
          {/* Hero Background Image - Fashion Editorial Style */}
          <div className="absolute inset-0 z-0">
            {/* fashion editorial high fashion model posing dramatic lighting */}
            <img 
              src="https://images.unsplash.com/photo-1483985988355-763728e1935b?q=80&w=2070&auto=format&fit=crop" 
              alt="Campaign Hero" 
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-black/20" />
          </div>

          {/* Hero Content */}
          <div className="relative z-10 h-full flex items-center justify-center text-center text-white px-4">
            <div className="max-w-4xl space-y-8">
              <motion.span 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.2 }}
                className="inline-block text-sm uppercase tracking-[0.3em] font-medium"
              >
                Collection 2025
              </motion.span>
              <motion.h1 
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.4 }}
                className="font-serif text-5xl md:text-7xl lg:text-8xl leading-tight"
              >
                Eternal Elegance
              </motion.h1>
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.6 }}
              >
              <Link href="/collections/all" className="inline-block bg-white text-black px-10 py-4 uppercase tracking-widest text-sm font-medium hover:bg-white/90 transition-colors duration-300">
                Discover the Collection
              </Link>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Collections Grid */}
        <section className="py-24 px-4 md:px-8">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-16 space-y-4">
              <h2 className="font-serif text-4xl md:text-5xl">The Collections</h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                Discover our meticulously curated selection of seasonal essentials.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {collections?.slice(0, 3).map((collection, index) => (
                <Link key={collection.id} href={`/collections/${collection.slug}`}>
                  <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.1 }}
                    className="group relative aspect-[3/4] overflow-hidden cursor-pointer"
                  >
                    <img 
                      src={collection.image} 
                      alt={collection.name}
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-colors duration-500" />
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-white">
                      <h3 className="font-serif text-3xl mb-4 italic">{collection.name}</h3>
                      <span className="text-xs uppercase tracking-widest border-b border-transparent group-hover:border-white transition-all pb-1">
                        View Collection
                      </span>
                    </div>
                  </motion.div>
                </Link>
              )) || (
                // Fallback / Loading state
                [1, 2, 3].map((i) => (
                  <div key={i} className="aspect-[3/4] bg-secondary animate-pulse" />
                ))
              )}
            </div>
          </div>
        </section>

        {/* Featured Products Carousel */}
        <section className="bg-secondary/30 py-24">
          <div className="container mx-auto px-6">
            <div className="flex justify-between items-end mb-12">
              <div>
                <span className="text-xs uppercase tracking-widest text-muted-foreground mb-2 block">
                  Curated Selection
                </span>
                <h2 className="font-serif text-4xl">Featured Arrivals</h2>
              </div>
              <Link href="/collections/new-arrivals" className="hidden md:flex items-center gap-2 text-sm uppercase tracking-widest hover:text-accent transition-colors group">
                View All <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-12">
              {featuredProducts?.slice(0, 4).map((product) => (
                <ProductCard key={product.id} product={product} />
              )) || (
                [1, 2, 3, 4].map((i) => (
                  <div key={i} className="space-y-4">
                    <div className="aspect-[3/4] bg-secondary animate-pulse" />
                    <div className="h-4 bg-secondary animate-pulse w-2/3 mx-auto" />
                    <div className="h-4 bg-secondary animate-pulse w-1/3 mx-auto" />
                  </div>
                ))
              )}
            </div>
            
            <div className="mt-12 text-center md:hidden">
              <Button variant="outline" className="uppercase tracking-widest">
                View All Products
              </Button>
            </div>
          </div>
        </section>

        {/* Video / Brand Story Section */}
        <section className="relative h-[60vh] md:h-[80vh] overflow-hidden flex items-center justify-center">
          <div className="absolute inset-0 z-0">
             {/* abstract luxury texture fabric silk gold */}
             <img 
               src="https://pixabay.com/get/g4faa7a56305d8f764f2b15a5df5cadae8f241acb4ae8a1f6487e47f69076a802d62f76f1492423ba1dbaa4e250757a296ad187d4e67962cf5edad6f88b07eb4b_1280.jpg" 
               alt="Craftsmanship" 
               className="h-full w-full object-cover"
             />
             <div className="absolute inset-0 bg-black/40" />
          </div>
          
          <div className="relative z-10 text-center text-white max-w-2xl px-6">
            <h2 className="font-serif text-4xl md:text-6xl mb-6">The Art of Craftsmanship</h2>
            <p className="text-lg md:text-xl text-white/90 font-light leading-relaxed mb-8">
              Every stitch tells a story. Our artisans dedicate decades to perfecting the techniques that define our legacy.
            </p>
            <Button variant="outline" className="border-white text-white hover:bg-white hover:text-black uppercase tracking-widest">
              Read Our Story
            </Button>
          </div>
        </section>

        {/* Services / Value Props */}
        <section className="py-24 border-t border-border">
          <div className="container mx-auto px-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-12 text-center divide-y md:divide-y-0 md:divide-x divide-border">
              <div className="px-4 py-8 md:py-0 space-y-4">
                <Truck className="h-8 w-8 mx-auto text-foreground/80" />
                <h3 className="font-serif text-xl">Complimentary Shipping</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  We offer complimentary express shipping and returns on all orders over $200.
                </p>
              </div>
              <div className="px-4 py-8 md:py-0 space-y-4">
                <ShieldCheck className="h-8 w-8 mx-auto text-foreground/80" />
                <h3 className="font-serif text-xl">Lifetime Warranty</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Our products are crafted to last. We offer a lifetime warranty on craftsmanship.
                </p>
              </div>
              <div className="px-4 py-8 md:py-0 space-y-4">
                <Star className="h-8 w-8 mx-auto text-foreground/80" />
                <h3 className="font-serif text-xl">Personal Styling</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Book a complimentary appointment with our expert stylists in-store or online.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
