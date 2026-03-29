import { useEffect, useState } from "react";
import { Link, useLocation } from "wouter";
import { Menu, Search, ShoppingBag, User, X, Globe } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useCartStore } from "@/hooks/use-cart-store";
import { useAuth } from "@/hooks/use-auth";
import { useCustomerProfile } from "@/hooks/use-customer-profile";
import { getPricingSummary } from "@shared/pricing";
import { useTranslation } from "react-i18next";
import { useCurrencyStore } from "@/hooks/use-currency";
import { useToast } from "@/hooks/use-toast";
import { startStripeCheckout } from "@/lib/checkout";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function Navigation() {
  const { t, i18n } = useTranslation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [, setLocation] = useLocation();
  const { items, toggleCart } = useCartStore();
  const { user } = useAuth();
  const { currency } = useCurrencyStore();
  
  const cartCount = items.reduce((acc, item) => acc + item.quantity, 0);

  useEffect(() => {
    return () => undefined;
  }, []);

  // Header simple et toujours visible (comme avant)
  const headerClass = "bg-background text-foreground shadow-sm py-4";

  const logoClass = "font-serif text-2xl lg:text-3xl font-bold tracking-widest cursor-pointer";

  const navLinkClass = "text-sm font-medium tracking-wide hover:text-accent transition-colors uppercase";

  const navLinks = [
    { href: "/collections/new-arrivals", label: t('nav.newArrivals') },
    { href: "/collections/women", label: t('nav.women') },
    { href: "/collections/men", label: t('nav.men') },
    { href: "/collections/accessories", label: t('nav.accessories') },
    { href: "/collections/gifts", label: t('nav.gifts') },
    { href: "/testimonials", label: "Avis clients" },
  ];

  const toggleLanguage = (lang: string) => {
    i18n.changeLanguage(lang);
  };

  return (
    <>
      <header 
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${headerClass}`}
      >
        <div className="container mx-auto px-4 sm:px-6 flex items-center justify-between h-16">
          {/* Mobile/Desktop Left Section */}
          <div className="flex items-center gap-4 lg:gap-8">
            {/* Mobile Menu Trigger */}
            <div className="lg:hidden">
              <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
                <SheetTrigger asChild>
                  <button className="p-2 hover:opacity-70 transition-opacity">
                    <Menu className="h-6 w-6" />
                  </button>
                </SheetTrigger>
                <SheetContent side="left" className="w-[300px] bg-background p-0">
                  <div className="flex flex-col h-full">
                    <div className="p-6 border-b">
                      <Link href="/">
                        <span className="font-serif text-2xl font-bold text-foreground">LUXE</span>
                      </Link>
                    </div>
                    <nav className="flex-1 overflow-y-auto p-6 space-y-6">
                      {navLinks.map((link) => (
                        <Link 
                          key={link.href} 
                          href={link.href}
                          className="block text-lg font-medium hover:text-accent transition-colors"
                          onClick={() => setIsMobileMenuOpen(false)}
                        >
                          {link.label}
                        </Link>
                      ))}
                    </nav>
                    <div className="p-6 border-t space-y-4">
                      <div className="flex gap-4">
                        <button onClick={() => toggleLanguage('en')} className={`text-sm ${i18n.language === 'en' ? 'font-bold' : ''}`}>EN</button>
                        <button onClick={() => toggleLanguage('fr')} className={`text-sm ${i18n.language === 'fr' ? 'font-bold' : ''}`}>FR</button>
                      </div>
                      <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Prix affiches en {currency}</p>
                    </div>
                  </div>
                </SheetContent>
              </Sheet>
            </div>

            {/* Logo */}
            <Link href="/" className="flex-shrink-0">
              <span className={logoClass}>
                LUXE
              </span>
            </Link>

            {/* Desktop Navigation Left — Nouveautés | Femme | Homme côte à côte */}
            <nav className="hidden lg:flex items-center space-x-8 ml-8">
              {navLinks.slice(0, 3).map((link) => (
                <Link 
                  key={link.href} 
                  href={link.href}
                  className={navLinkClass}
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>

          {/* Center Navigation (Hidden on mobile) */}
          <nav className="hidden lg:flex items-center space-x-6 xl:space-x-8">
            {navLinks.slice(3).map((link) => (
              <Link 
                key={link.href} 
                href={link.href}
                className={navLinkClass}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center space-x-3 sm:space-x-6">
            {/* Language Selector */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="hidden sm:flex p-2 hover:opacity-70 transition-opacity items-center gap-1">
                  <Globe className="h-4 w-4" />
                  <span className="text-xs uppercase">{i18n.language}</span>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => toggleLanguage('en')}>English</DropdownMenuItem>
                <DropdownMenuItem onClick={() => toggleLanguage('fr')}>Français</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Search */}
            <button className="p-2 hover:opacity-70 transition-opacity hidden sm:block">
              <Search className="h-5 w-5" />
            </button>
            
            {/* User Account */}
            <button
              onClick={() => setLocation("/account")}
              className="p-2 hover:opacity-70 transition-opacity"
              aria-label={user ? "Mon compte" : "Connexion"}
            >
              <User className="h-5 w-5" />
            </button>
            
            {/* Shopping Cart */}
            <button 
              className="p-2 hover:opacity-70 transition-opacity relative"
              onClick={toggleCart}
            >
              <ShoppingBag className="h-5 w-5" />
              {cartCount > 0 && (
                <span className="absolute top-0 right-0 h-4 w-4 bg-accent text-white text-[10px] flex items-center justify-center rounded-full">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      <CartDrawer />
    </>
  );
}

function CartDrawer() {
  const { isOpen, toggleCart, items, removeItem, total, originalTotal } = useCartStore();
  const { format } = useCurrencyStore();
  const { isAuthenticated } = useAuth();
  const { isComplete: hasShippingProfile } = useCustomerProfile(isAuthenticated);
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const discountedTotal = total();
  const originalSubtotal = originalTotal();
  const discountValue = Math.max(0, originalSubtotal - discountedTotal);

  const handleCheckout = async () => {
    if (!isAuthenticated) {
      toast({
        title: "Connexion requise",
        description: "Vous devez creer un compte ou vous connecter avant de payer.",
      });
      toggleCart();
      setLocation("/account");
      return;
    }

    if (!hasShippingProfile) {
      toast({
        title: "Adresse requise",
        description: "Renseignez votre telephone et votre adresse de livraison avant de passer a Stripe.",
      });
      toggleCart();
      setLocation("/account");
      return;
    }

    try {
      await startStripeCheckout(items.map((item) => ({ id: item.id, quantity: item.quantity })));
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Paiement indisponible",
        description: error instanceof Error ? error.message : "Impossible d'ouvrir Stripe pour le moment.",
      });
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={toggleCart}
            className="fixed inset-0 bg-black/50 z-50 backdrop-blur-sm"
          />
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 h-full w-full max-w-md bg-background z-50 shadow-2xl flex flex-col"
          >
            <div className="p-6 border-b flex items-center justify-between">
              <h2 className="font-serif text-xl">Shopping Bag ({items.length})</h2>
              <button onClick={toggleCart} className="p-2 hover:bg-secondary rounded-full">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {items.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center space-y-4 text-muted-foreground">
                  <ShoppingBag className="h-12 w-12 opacity-20" />
                  <p>Your bag is empty.</p>
                  <button 
                    onClick={toggleCart}
                    className="text-primary underline hover:text-accent transition-colors"
                  >
                    Continue Shopping
                  </button>
                </div>
              ) : (
                items.map((item) => (
                  <div key={item.id} className="flex gap-4">
                    <div className="h-24 w-20 bg-secondary flex-shrink-0 overflow-hidden">
                      <img 
                        src={item.image} 
                        alt={item.name} 
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex justify-between items-start">
                          <h3 className="font-medium">{item.name}</h3>
                          <button 
                            onClick={() => removeItem(item.id)}
                            className="text-muted-foreground hover:text-destructive"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                        <p className="text-sm text-muted-foreground mt-1">{item.category}</p>
                      </div>
                      <div className="flex justify-between items-end">
                        <span className="text-sm">Qty: {item.quantity}</span>
                        <div className="text-right">
                          <div className="text-xs text-muted-foreground line-through">
                            {format(getPricingSummary(item.price).originalEur)}
                          </div>
                          <span className="font-medium">{format(getPricingSummary(item.price).discountedEur)}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {items.length > 0 && (
              <div className="p-6 border-t bg-secondary/30 space-y-4">
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>Avant remise</span>
                  <span className="line-through">{format(originalSubtotal)}</span>
                </div>
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>Promotion -10%</span>
                  <span>-{format(discountValue)}</span>
                </div>
                <div className="flex justify-between text-lg font-serif font-medium">
                  <span>Sous-total</span>
                  <span>{format(discountedTotal)}</span>
                </div>
                <p className="text-xs text-muted-foreground text-center">
                  Livraison et taxes calculees a la commande. Prix affiches en euros.
                </p>
                <p className="text-xs text-muted-foreground text-center leading-relaxed">
                  En payant, vous acceptez nos <Link href="/legal/terms" className="underline underline-offset-4">conditions d'utilisation et de vente</Link>, notre <Link href="/legal/refund-policy" className="underline underline-offset-4">politique de remboursement</Link> et notre <Link href="/legal/privacy-cookies" className="underline underline-offset-4">politique de confidentialite et cookies</Link>.
                </p>
                <button
                  onClick={handleCheckout}
                  className="w-full bg-primary text-primary-foreground py-4 hover:bg-primary/90 transition-colors uppercase tracking-widest text-sm font-medium"
                >
                  Payer avec Stripe
                </button>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
