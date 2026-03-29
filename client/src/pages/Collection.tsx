import { useMemo, useState } from "react";
import { useParams } from "wouter";
import { getPricingSummary } from "@shared/pricing";
import { useProducts, useCollection } from "@/hooks/use-products";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ProductCard } from "@/components/ProductCard";
import { Loader2, SlidersHorizontal, X } from "lucide-react";

export default function Collection() {
  const { slug } = useParams<{ slug: string }>();
  const isAll = slug === "all";
  const isNewArrivals = slug === "new-arrivals";
  const isAfrican = slug === "african";

  // Display-name overrides for nicer French titles
  const collectionDisplayNames: Record<string, string> = {
    african: "Bazin & Tissus Africains — Collection Homme",
    women: "Femme",
    men: "Homme",
    accessories: "Accessoires",
    gifts: "Cadeaux & Parfums",
    "new-arrivals": "Nouveautés",
  };

  const collectionDescriptions: Record<string, string> = {
    african: "Bazin riche, grand boubous, tuniques brodées, Kente et tenues de cérémonie africaines. Chaque pièce est artisanale.",
    women: "Robes, tuniques, ensembles et accessoires féminins exclusifs.",
    men: "Polos Lacoste, vestes, tuniques et accessoires masculins.",
  };

  const { data: collection, isLoading: loadingCollection } = useCollection(slug || "");
  // African slug → fetch directly by category "African"
  const { data: africanProducts, isLoading: loadingAfrican } = useProducts(
    isAfrican ? "African" : undefined,
  );
  const { data: products, isLoading: loadingProducts } = useProducts(
    isAll ? undefined : isNewArrivals ? undefined : isAfrican ? undefined : collection?.name,
    isNewArrivals ? true : undefined,
  );

  const sourceProducts = isAfrican
    ? (africanProducts ?? [])
    : (products ?? []);

  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [onlyFeatured, setOnlyFeatured] = useState(false);
  const [minPrice, setMinPrice] = useState(0);
  const [maxPrice, setMaxPrice] = useState(20000);
  const [sort, setSort] = useState<"recommended" | "price-asc" | "price-desc">("recommended");

  const isLoading = isAfrican
    ? loadingAfrican
    : loadingCollection || loadingProducts;

  const visibleProducts = useMemo(() => {
    if (!sourceProducts.length && isLoading) return [];
    let result = [...sourceProducts];

    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter((p) =>
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
      );
    }

    if (onlyFeatured) {
      result = result.filter((p) => p.isFeatured);
    }

    result = result.filter((p) => {
      const price = getPricingSummary(p.price).discountedEur;
      return price >= minPrice && price <= maxPrice;
    });

    if (sort === "price-asc") {
      result.sort((a, b) => getPricingSummary(a.price).discountedEur - getPricingSummary(b.price).discountedEur);
    } else if (sort === "price-desc") {
      result.sort((a, b) => getPricingSummary(b.price).discountedEur - getPricingSummary(a.price).discountedEur);
    }

    return result;
  }, [sourceProducts, search, onlyFeatured, minPrice, maxPrice, sort, isLoading]);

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
            {isAll
              ? "Tous les Produits"
              : (slug && collectionDisplayNames[slug]) || collection?.name || "Collection"}
          </h1>
          <p className="max-w-xl mx-auto text-muted-foreground font-light">
            {isAll
              ? "Explorez notre gamme complète de créations premium, confectionnées avec un soin exceptionnel du détail."
              : (slug && collectionDescriptions[slug]) || collection?.description}
          </p>
        </div>

        {/* Filters & Grid */}
        <div className="container mx-auto px-6 py-16">
          <div className="flex justify-between items-center mb-4 border-b border-border pb-4">
            <span className="text-sm text-muted-foreground">
              {visibleProducts.length} article{visibleProducts.length !== 1 ? "s" : ""}
            </span>
            <div className="flex gap-3">
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as any)}
                className="text-xs md:text-sm uppercase tracking-widest border border-border px-3 py-2 bg-background hover:border-foreground transition-colors"
              >
                <option value="recommended">Recommandés</option>
                <option value="price-asc">Prix croissant</option>
                <option value="price-desc">Prix décroissant</option>
              </select>
              <button
                onClick={() => setIsFilterOpen((o) => !o)}
                className="flex items-center gap-2 text-xs md:text-sm uppercase tracking-widest hover:text-accent transition-colors"
              >
                <SlidersHorizontal className="h-4 w-4" />
                {isFilterOpen ? "Masquer" : "Filtrer"}
              </button>
            </div>
          </div>

          {isFilterOpen && (
            <div className="mb-10 border border-border bg-secondary/20 p-4 md:p-6 rounded-none flex flex-col gap-4 md:gap-6">
              <div className="flex flex-col md:flex-row gap-4 md:gap-6 items-start md:items-center">
                <div className="flex-1 w-full">
                  <label className="block text-xs uppercase tracking-widest text-muted-foreground mb-2">
                    Rechercher
                  </label>
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Robe, montre, veste..."
                    className="w-full border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:border-foreground"
                  />
                </div>

                <div className="flex items-center gap-2 mt-2 md:mt-6">
                  <input
                    id="featured-only"
                    type="checkbox"
                    checked={onlyFeatured}
                    onChange={(e) => setOnlyFeatured(e.target.checked)}
                    className="h-4 w-4"
                  />
                  <label htmlFor="featured-only" className="text-xs uppercase tracking-widest text-muted-foreground">
                    Vedettes uniquement
                  </label>
                </div>

                <button
                  onClick={() => {
                    setSearch("");
                    setOnlyFeatured(false);
                    setMinPrice(0);
                    setMaxPrice(20000);
                    setSort("recommended");
                  }}
                  className="mt-2 md:mt-6 flex items-center gap-1 text-xs uppercase tracking-widest text-muted-foreground hover:text-destructive"
                >
                  <X className="h-3 w-3" />
                  Réinitialiser
                </button>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-widest text-muted-foreground mb-2">
                    Prix min (EUR)
                  </label>
                  <input
                    type="number"
                    value={minPrice}
                    onChange={(e) => setMinPrice(Number(e.target.value) || 0)}
                    className="w-full border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:border-foreground"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-widest text-muted-foreground mb-2">
                    Prix max (EUR)
                  </label>
                  <input
                    type="number"
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(Number(e.target.value) || 0)}
                    className="w-full border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:border-foreground"
                  />
                </div>
              </div>
            </div>
          )}

          {visibleProducts && visibleProducts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-12">
              {visibleProducts.map(product => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="text-center py-32 text-muted-foreground">
              Aucun article trouvé dans cette collection.
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
