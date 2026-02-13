import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { Menu, Search, ShoppingBag, User, X, Globe } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useCartStore } from "@/hooks/use-cart-store";
import { useAuth } from "@/hooks/use-auth";
import { useTranslation } from "react-i18next";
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
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [location] = useLocation();
  const { items, toggleCart } = useCartStore();
  const { user } = useAuth();
  
  const cartCount = items.reduce((acc, item) => acc + item.quantity, 0);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const isHome = location === "/";
  const headerClass = isScrolled || !isHome
    ? "bg-background/95 backdrop-blur-md text-foreground shadow-sm py-4"
    : "bg-transparent text-white py-6";

  const navLinks = [
    { href: "/collections/new-arrivals", label: t('nav.newArrivals') },
    { href: "/collections/women", label: t('nav.women') },
    { href: "/collections/men", label: t('nav.men') },
    { href: "/collections/accessories", label: t('nav.accessories') },
    { href: "/collections/gifts", label: t('nav.gifts') },
  ];

  const toggleLanguage = (lang: string) => {
    i18n.changeLanguage(lang);
  };

  return (
    <>
      <header 
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${headerClass}`}
      >
        <div className="container mx-auto px-6 flex items-center justify-between">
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
                    <span className="font-serif text-2xl font-bold">LUXE</span>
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
                  <div className="p-6 border-t flex gap-4">
                    <button onClick={() => toggleLanguage('en')} className={`text-sm ${i18n.language === 'en' ? 'font-bold' : ''}`}>EN</button>
                    <button onClick={() => toggleLanguage('fr')} className={`text-sm ${i18n.language === 'fr' ? 'font-bold' : ''}`}>FR</button>
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center space-x-8">
            {navLinks.slice(0, 3).map((link) => (
              <Link 
                key={link.href} 
                href={link.href}
                className="text-sm font-medium tracking-wide hover:text-accent transition-colors uppercase"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Logo */}
          <Link href="/" className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
            <span className="font-serif text-3xl font-bold tracking-widest cursor-pointer">
              LUXE
            </span>
          </Link>

          {/* Right Actions */}
          <div className="flex items-center space-x-6">
            <nav className="hidden lg:flex items-center space-x-8 mr-8">
              {navLinks.slice(3).map((link) => (
                <Link 
                  key={link.href} 
                  href={link.href}
                  className="text-sm font-medium tracking-wide hover:text-accent transition-colors uppercase"
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="hidden lg:flex p-2 hover:opacity-70 transition-opacity items-center gap-1">
                  <Globe className="h-4 w-4" />
                  <span className="text-xs uppercase">{i18n.language}</span>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => toggleLanguage('en')}>English</DropdownMenuItem>
                <DropdownMenuItem onClick={() => toggleLanguage('fr')}>Français</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <button className="p-2 hover:opacity-70 transition-opacity">
              <Search className="h-5 w-5" />
            </button>
            
            <Link href={user ? "/account" : "/api/login"} className="p-2 hover:opacity-70 transition-opacity">
              <User className="h-5 w-5" />
            </Link>
            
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
  const { isOpen, toggleCart, items, removeItem, total } = useCartStore();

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
                        <span className="font-medium">${Number(item.price).toFixed(2)}</span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {items.length > 0 && (
              <div className="p-6 border-t bg-secondary/30 space-y-4">
                <div className="flex justify-between text-lg font-serif font-medium">
                  <span>Subtotal</span>
                  <span>${total().toFixed(2)}</span>
                </div>
                <p className="text-xs text-muted-foreground text-center">
                  Shipping and taxes calculated at checkout.
                </p>
                <button className="w-full bg-primary text-primary-foreground py-4 hover:bg-primary/90 transition-colors uppercase tracking-widest text-sm font-medium">
                  Checkout
                </button>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
