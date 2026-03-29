import { motion } from "framer-motion";
import { ArrowRight, Star, ShieldCheck, Truck } from "lucide-react";
import { Link } from "wouter";
import { useProducts, useCollections } from "@/hooks/use-products";
import { ProductCard } from "@/components/ProductCard";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { useTranslation } from "react-i18next";
import { useTestimonials } from "@/hooks/use-testimonials";

export default function Home() {
  const { t } = useTranslation();
  const { data: featuredProducts } = useProducts(undefined, true);
  const { data: menProducts } = useProducts("Men");
  const { data: womenProducts } = useProducts("Women");
  const { data: giftProducts } = useProducts("Gifts");
  const { data: collections } = useCollections();
  const { data: testimonials } = useTestimonials();

  return (
    <div className="min-h-screen flex flex-col">
      <Navigation />

      <main className="flex-1 pt-24">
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
                {t('hero.collection')}
              </motion.span>
              <motion.h1 
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.4 }}
                className="font-serif text-5xl md:text-7xl lg:text-8xl leading-tight"
              >
                {t('hero.title')}
              </motion.h1>
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.6 }}
              >
              <Link href="/collections/all" className="inline-block bg-white text-black px-10 py-4 uppercase tracking-widest text-sm font-medium hover:bg-white/90 transition-colors duration-300">
                {t('hero.cta')}
              </Link>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Gifts / Fragrances Section */}
        <section className="py-24 px-4 md:px-8 border-t border-border bg-secondary/20">
          <div className="max-w-7xl mx-auto">
            <div className="flex justify-between items-end mb-8">
              <div>
                <span className="text-xs uppercase tracking-widest text-muted-foreground mb-2 block">
                  Parfums & Cadeaux
                </span>
                <h2 className="font-serif text-3xl md:text-4xl">Signatures olfactives à offrir</h2>
              </div>
              <Link href="/collections/gifts" className="hidden md:flex items-center gap-2 text-sm uppercase tracking-widest hover:text-accent transition-colors group">
                {t('sections.viewAll')} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-12">
              {giftProducts?.slice(0, 4).map((product) => (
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
          </div>
        </section>

        {/* Collections Grid */}
        <section className="py-24 px-4 md:px-8">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-16 space-y-4">
              <h2 className="font-serif text-4xl md:text-5xl">{t('sections.collections')}</h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                {t('sections.collectionsDesc')}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {collections?.filter((collection) => collection.slug !== "african").slice(0, 3).map((collection, index) => (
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
                        {t('sections.viewCollection')}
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

        <section className="py-24 px-4 md:px-8 border-t border-border bg-background">
          <div className="max-w-7xl mx-auto space-y-12">
            <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
              <div>
                <span className="text-xs uppercase tracking-widest text-muted-foreground mb-2 block">Confiance client</span>
                <h2 className="font-serif text-4xl md:text-5xl">Temoignages apres achat</h2>
                <p className="text-muted-foreground max-w-2xl mt-3">
                  Des retours visibles publiquement, y compris sur la qualite du service et les desagrements rencontres, pour garder une relation claire avec les clients.
                </p>
              </div>
              <Link href="/testimonials" className="inline-flex items-center gap-2 text-sm uppercase tracking-widest hover:text-accent transition-colors group">
                Voir tous les avis <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {testimonials?.slice(0, 3).map((testimonial) => (
                <article key={testimonial.id} className="border border-border/60 bg-secondary/20 p-6 space-y-4">
                  <div className="flex gap-1 text-amber-400">
                    {Array.from({ length: 5 }, (_, index) => (
                      <Star key={index} className={`h-4 w-4 ${index < testimonial.rating ? "fill-amber-400" : "text-muted-foreground/30"}`} />
                    ))}
                  </div>
                  <h3 className="font-serif text-2xl">{testimonial.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed line-clamp-4">{testimonial.comment}</p>
                  <div className="text-xs uppercase tracking-[0.25em] text-muted-foreground">
                    {testimonial.displayName}
                  </div>
                </article>
              )) ?? Array.from({ length: 3 }).map((_, index) => (
                <div key={index} className="border border-border/60 bg-secondary/20 p-6 min-h-[220px] animate-pulse" />
              ))}
            </div>
          </div>
        </section>

        {/* Featured Products Carousel */}
        <section className="bg-secondary/30 py-24">
          <div className="container mx-auto px-6">
            <div className="flex justify-between items-end mb-12">
              <div>
                <span className="text-xs uppercase tracking-widest text-muted-foreground mb-2 block">
                  {t('sections.curated')}
                </span>
                <h2 className="font-serif text-4xl">{t('sections.featured')}</h2>
              </div>
              <Link href="/collections/new-arrivals" className="hidden md:flex items-center gap-2 text-sm uppercase tracking-widest hover:text-accent transition-colors group">
                {t('sections.viewAll')} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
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
                {t('sections.viewAll')}
              </Button>
            </div>
          </div>
        </section>

        {/* ============ SECTION FEMME ============ */}
        <section className="py-0 border-t border-border bg-background">
          {/* Women Banner */}
          <div className="relative h-72 md:h-96 overflow-hidden">
            <img
              src="https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?q=80&w=2000&auto=format&fit=crop"
              alt="Collection Femme"
              className="absolute inset-0 h-full w-full object-cover object-top"
            />
            {/* Strong dark overlay — text stays fully legible, no blur */}
            <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/40 to-transparent" />
            <div className="relative z-10 h-full flex items-center px-8 md:px-16 max-w-7xl mx-auto">
              <div className="text-white space-y-4">
                <span className="text-xs uppercase tracking-[0.3em] text-white/80 block">Pour Elle</span>
                <h2 className="font-serif text-4xl md:text-6xl leading-tight">Femme</h2>
                <p className="text-white/80 text-sm md:text-base max-w-md">
                  Robes de soirée, prêt-à-porter et accessoires féminins pour sublimer chaque moment.
                </p>
                <Link
                  href="/collections/women"
                  className="inline-flex items-center gap-2 mt-2 border border-white text-white px-6 py-2.5 text-xs uppercase tracking-widest hover:bg-white hover:text-black transition-colors duration-300"
                >
                  Voir la Collection <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            </div>
          </div>

          {/* Women Products Grid */}
          <div className="max-w-7xl mx-auto px-4 md:px-8 py-16 space-y-16">
            {/* Robes & Tenues */}
            <div>
              <div className="flex justify-between items-end mb-8">
                <div>
                  <span className="text-xs uppercase tracking-widest text-muted-foreground mb-2 block">Robes & Tenues</span>
                  <h3 className="font-serif text-2xl md:text-3xl">Silhouettes iconiques à collectionner</h3>
                </div>
                <Link href="/collections/women" className="hidden md:flex items-center gap-2 text-sm uppercase tracking-widest hover:text-accent transition-colors group">
                  Tout voir <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-12">
                {womenProducts?.filter(p =>
                  p.name.toLowerCase().includes("robe") || p.name.toLowerCase().includes("dress") || p.name.toLowerCase().includes("sandal")
                ).slice(0, 4).map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </div>

            {/* Tuniques & Ensembles Féminins */}
            <div>
              <div className="flex justify-between items-end mb-8">
                <div>
                  <span className="text-xs uppercase tracking-widest text-muted-foreground mb-2 block">Tuniques & Ensembles</span>
                  <h3 className="font-serif text-2xl md:text-3xl">Élégance du quotidien</h3>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-12">
                {womenProducts?.filter(p =>
                  !p.name.toLowerCase().includes("robe") && !p.name.toLowerCase().includes("dress") && !p.name.toLowerCase().includes("sandal")
                ).slice(0, 4).map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ============ SECTION HOMME ============ */}
        <section className="py-0 border-t border-border bg-secondary/10">
          {/* Men Banner */}
          <div className="relative h-72 md:h-96 overflow-hidden">
            <img
              src="https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?q=80&w=2000&auto=format&fit=crop&face"
              alt="Collection Homme"
              className="absolute inset-0 h-full w-full object-cover object-center"
            />
            {/* Strong dark overlay from LEFT to give space for text */}
            <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/45 to-transparent" />
            <div className="relative z-10 h-full flex items-center px-8 md:px-16 max-w-7xl mx-auto">
              <div className="text-white space-y-4">
                <span className="text-xs uppercase tracking-[0.3em] text-white/80 block">Pour Lui</span>
                <h2 className="font-serif text-4xl md:text-6xl leading-tight">Homme</h2>
                <p className="text-white/80 text-sm md:text-base max-w-md">
                  Montres, polos Lacoste, costumes et accessoires masculins pour un style affirmé.
                </p>
                <Link
                  href="/collections/men"
                  className="inline-flex items-center gap-2 mt-2 border border-white text-white px-6 py-2.5 text-xs uppercase tracking-widest hover:bg-white hover:text-black transition-colors duration-300"
                >
                  Voir la Collection <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            </div>
          </div>

          {/* Men Products Grid */}
          <div className="max-w-7xl mx-auto px-4 md:px-8 py-16 space-y-16">

            {/* 1 — Polos & T-Shirts Lacoste */}
            <div>
              <div className="flex justify-between items-end mb-8">
                <div>
                  <span className="text-xs uppercase tracking-widest text-muted-foreground mb-2 block">Exclusivité</span>
                  <h3 className="font-serif text-2xl md:text-3xl">Polos & T-Shirts Lacoste</h3>
                  <p className="text-sm text-muted-foreground mt-1">L'élégance sportive, le crocodile iconique.</p>
                </div>
                <Link href="/collections/men" className="hidden md:flex items-center gap-2 text-sm uppercase tracking-widest hover:text-accent transition-colors group">
                  Tout voir <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
                {menProducts?.filter(p => p.name.toLowerCase().includes("lacoste")).map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </div>

            {/* 2 — Tuniques Homme */}
            <div>
              <div className="flex justify-between items-end mb-8">
                <div>
                  <span className="text-xs uppercase tracking-widest text-muted-foreground mb-2 block">Tenues</span>
                  <h3 className="font-serif text-2xl md:text-3xl">Tuniques Homme</h3>
                  <p className="text-sm text-muted-foreground mt-1">Style casual chic intemporel.</p>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
                {menProducts?.filter(p => p.name.toLowerCase().includes("tunique")).map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </div>

            {/* 3 — Vestes & Blazers */}
            <div>
              <div className="flex justify-between items-end mb-8">
                <div>
                  <span className="text-xs uppercase tracking-widest text-muted-foreground mb-2 block">Outerwear</span>
                  <h3 className="font-serif text-2xl md:text-3xl">Vestes & Blazers</h3>
                  <p className="text-sm text-muted-foreground mt-1">Du business formel au style urbain.</p>
                </div>
                <Link href="/collections/men" className="hidden md:flex items-center gap-2 text-sm uppercase tracking-widest hover:text-accent transition-colors group">
                  Tout voir <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-12">
                {menProducts?.filter(p =>
                  p.name.toLowerCase().includes("veste") ||
                  p.name.toLowerCase().includes("blazer") ||
                  p.name.toLowerCase().includes("bombers")
                ).map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </div>

            {/* 4 — Montres, Cravates & Accessoires */}
            <div>
              <div className="flex justify-between items-end mb-8">
                <div>
                  <span className="text-xs uppercase tracking-widest text-muted-foreground mb-2 block">Accessoires</span>
                  <h3 className="font-serif text-2xl md:text-3xl">Montres, Cravates & Accessoires</h3>
                  <p className="text-sm text-muted-foreground mt-1">Les détails qui font toute la différence.</p>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-12">
                {menProducts?.filter(p =>
                  !p.name.toLowerCase().includes("lacoste") &&
                  !p.name.toLowerCase().includes("tunique") &&
                  !p.name.toLowerCase().includes("veste") &&
                  !p.name.toLowerCase().includes("blazer") &&
                  !p.name.toLowerCase().includes("bombers")
                ).map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </div>

          </div>
        </section>

        {/* Video / Brand Story Section */}
        <section className="relative h-[60vh] md:h-[80vh] overflow-hidden flex items-center justify-center">
          <div className="absolute inset-0 z-0">
             {/* abstract luxury texture fabric silk gold */}
             <img 
               src="https://i.postimg.cc/pdk4tC2m/woman-shopping-thrift-store.jpg"
               className="h-full w-full object-cover"
             />
             <div className="absolute inset-0 bg-black/40" />
          </div>
          
          <div className="relative z-10 text-center text-white max-w-2xl px-6">
            <h2 className="font-serif text-4xl md:text-6xl mb-6">{t('sections.craftsmanship')}</h2>
            <p className="text-lg md:text-xl text-white/90 font-light leading-relaxed mb-8">
              {t('sections.craftsmanshipDesc')}
            </p>
            <Button variant="outline" className="border-white text-white hover:bg-white hover:text-black uppercase tracking-widest">
              {t('sections.readStory')}
            </Button>
          </div>
        </section>

        {/* Notre Boutique — section avant footer */}
        <section className="relative overflow-hidden">
          {/* Image de fond */}
          <div className="absolute inset-0 z-0">
            <img
              src="/assets/african-boutique.webp"
              alt="Notre Boutique Africaine"
              className="h-full w-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-black/60" />
          </div>

          <div className="relative z-10 py-32 px-4 md:px-8">
            {/* Titre éditorial */}
            <div className="max-w-7xl mx-auto">
              <div className="max-w-xl mb-20">
                <span className="text-xs uppercase tracking-[0.3em] text-amber-400 mb-4 block">Notre Engagement</span>
                <h2 className="font-serif text-4xl md:text-6xl text-white leading-tight mb-6">
                  L'art de la mode,<br />au service de votre style
                </h2>
                <p className="text-white/70 text-base leading-relaxed">
                  De Dakar à Paris, nous célébrons l'élégance africaine et le luxe international dans chaque pièce que nous sélectionnons.
                </p>
              </div>

              {/* 3 valeurs */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-px bg-white/10">
                <div className="bg-black/40 backdrop-blur-sm p-10 group hover:bg-black/60 transition-colors duration-500">
                  <div className="mb-6">
                    <Truck className="h-8 w-8 text-amber-400" />
                  </div>
                  <h3 className="font-serif text-xl text-white mb-3">{t('services.shipping')}</h3>
                  <p className="text-sm text-white/60 leading-relaxed">{t('services.shippingDesc')}</p>
                  <div className="mt-6 w-8 h-px bg-amber-400 group-hover:w-16 transition-all duration-500" />
                </div>
                <div className="bg-black/40 backdrop-blur-sm p-10 group hover:bg-black/60 transition-colors duration-500 border-x border-white/10">
                  <div className="mb-6">
                    <ShieldCheck className="h-8 w-8 text-amber-400" />
                  </div>
                  <h3 className="font-serif text-xl text-white mb-3">{t('services.warranty')}</h3>
                  <p className="text-sm text-white/60 leading-relaxed">{t('services.warrantyDesc')}</p>
                  <div className="mt-6 w-8 h-px bg-amber-400 group-hover:w-16 transition-all duration-500" />
                </div>
                <div className="bg-black/40 backdrop-blur-sm p-10 group hover:bg-black/60 transition-colors duration-500">
                  <div className="mb-6">
                    <Star className="h-8 w-8 text-amber-400" />
                  </div>
                  <h3 className="font-serif text-xl text-white mb-3">{t('services.styling')}</h3>
                  <p className="text-sm text-white/60 leading-relaxed">{t('services.stylingDesc')}</p>
                  <div className="mt-6 w-8 h-px bg-amber-400 group-hover:w-16 transition-all duration-500" />
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
