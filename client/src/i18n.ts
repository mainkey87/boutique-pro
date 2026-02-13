import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

const resources = {
  en: {
    translation: {
      nav: {
        newArrivals: "New Arrivals",
        women: "Women",
        men: "Men",
        accessories: "Accessories",
        gifts: "Gifts",
        search: "Search",
        account: "Account",
        cart: "Cart"
      },
      hero: {
        collection: "Collection 2025",
        title: "Eternal Elegance",
        cta: "Discover the Collection"
      },
      sections: {
        collections: "The Collections",
        collectionsDesc: "Discover our meticulously curated selection of seasonal essentials.",
        viewCollection: "View Collection",
        curated: "Curated Selection",
        featured: "Featured Arrivals",
        viewAll: "View All",
        craftsmanship: "The Art of Craftsmanship",
        craftsmanshipDesc: "Every stitch tells a story. Our artisans dedicate decades to perfecting the techniques that define our legacy.",
        readStory: "Read Our Story"
      },
      services: {
        shipping: "Complimentary Shipping",
        shippingDesc: "We offer complimentary express shipping and returns on all orders over $200.",
        warranty: "Lifetime Warranty",
        warrantyDesc: "Our products are crafted to last. We offer a lifetime warranty on craftsmanship.",
        styling: "Personal Styling",
        stylingDesc: "Book a complimentary appointment with our expert stylists in-store or online."
      },
      footer: {
        about: "Redefining modern luxury through exceptional craftsmanship and timeless design.",
        clientServices: "Client Services",
        contact: "Contact Us",
        shipping: "Shipping & Returns",
        orderStatus: "Order Status",
        payment: "Payment Methods",
        company: "The Company",
        aboutUs: "About Us",
        careers: "Careers",
        sustainability: "Sustainability",
        privacy: "Privacy Policy",
        newsletter: "Newsletter",
        newsletterDesc: "Subscribe to receive updates, access to exclusive deals, and more.",
        emailPlaceholder: "Enter your email",
        join: "Join",
        rights: "All rights reserved.",
        terms: "Terms of Service",
        accessibility: "Accessibility"
      }
    }
  },
  fr: {
    translation: {
      nav: {
        newArrivals: "Nouveautés",
        women: "Femme",
        men: "Homme",
        accessories: "Accessoires",
        gifts: "Cadeaux",
        search: "Rechercher",
        account: "Compte",
        cart: "Panier"
      },
      hero: {
        collection: "Collection 2025",
        title: "Élégance Éternelle",
        cta: "Découvrir la Collection"
      },
      sections: {
        collections: "Les Collections",
        collectionsDesc: "Découvrez notre sélection méticuleusement curée d'essentiels saisonniers.",
        viewCollection: "Voir la Collection",
        curated: "Sélection Curée",
        featured: "Nouveautés en Vedette",
        viewAll: "Tout Voir",
        craftsmanship: "L'Art de l'Artisanat",
        craftsmanshipDesc: "Chaque point raconte une histoire. Nos artisans consacrent des décennies à perfectionner les techniques qui définissent notre héritage.",
        readStory: "Lire Notre Histoire"
      },
      services: {
        shipping: "Livraison Offerte",
        shippingDesc: "Nous offrons la livraison express et les retours gratuits pour toute commande supérieure à 200$.",
        warranty: "Garantie à Vie",
        warrantyDesc: "Nos produits sont conçus pour durer. Nous offrons une garantie à vie sur la fabrication.",
        styling: "Stylisme Personnalisé",
        stylingDesc: "Prenez rendez-vous gratuitement avec nos experts stylistes en boutique ou en ligne."
      },
      footer: {
        about: "Redéfinir le luxe moderne grâce à un artisanat exceptionnel et un design intemporel.",
        clientServices: "Service Client",
        contact: "Contactez-nous",
        shipping: "Livraison & Retours",
        orderStatus: "Suivi de Commande",
        payment: "Moyens de Paiement",
        company: "L'Entreprise",
        aboutUs: "À Propos",
        careers: "Carrières",
        sustainability: "Durabilité",
        privacy: "Politique de Confidentialité",
        newsletter: "Newsletter",
        newsletterDesc: "Abonnez-vous pour recevoir des mises à jour, des offres exclusives et plus encore.",
        emailPlaceholder: "Entrez votre email",
        join: "Rejoindre",
        rights: "Tous droits réservés.",
        terms: "Conditions d'Utilisation",
        accessibility: "Accessibilité"
      }
    }
  }
};

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false
    }
  });

export default i18n;
