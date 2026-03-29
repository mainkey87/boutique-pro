import type { Express } from "express";
import { createServer, type Server } from "http";
import Stripe from "stripe";
import { storage } from "./storage";
import { appAuthStorage } from "./app-auth-storage";
import { getAuthenticatedUser, requireAuthenticated } from "./auth";
import { api } from "@shared/routes";
import { getBasePriceUSD, getDiscountAmountEUR, getDiscountedPriceEUR, getDiscountedUnitAmountCents, getOriginalPriceEUR, PROMO_PERCENT } from "@shared/pricing";
import { z } from "zod";

const stripe = process.env.STRIPE_SECRET_KEY
  ? new Stripe(process.env.STRIPE_SECRET_KEY)
  : null;
const stripeWebhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

function normalizeUrl(url: string | undefined): string | null {
  const value = url?.trim();
  if (!value) {
    return null;
  }

  return value.replace(/\/$/, "");
}

function getFrontendUrl(host: string | undefined, protocol = "http"): string {
  if (process.env.APP_URL) {
    return process.env.APP_URL.replace(/\/$/, "");
  }
  if (!host) {
    return "http://localhost:5000";
  }
  return `${protocol}://${host}`;
}

function getAssetBaseUrl(host: string | undefined, protocol = "http"): string {
  return normalizeUrl(process.env.BACKEND_URL) ?? getFrontendUrl(host, protocol);
}

function toAbsoluteImageUrl(image: string, baseUrl: string): string | undefined {
  if (/^https?:\/\//i.test(image)) {
    return image;
  }
  if (image.startsWith("/")) {
    return new URL(image, `${baseUrl}/`).toString();
  }
  return undefined;
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  app.post("/api/stripe/webhook", async (req, res) => {
    if (!stripe || !stripeWebhookSecret) {
      return res.status(503).json({ message: "Stripe webhook is not configured" });
    }

    const signature = req.headers["stripe-signature"];
    if (!signature || typeof signature !== "string") {
      return res.status(400).json({ message: "Missing Stripe signature" });
    }

    try {
      const rawBody = Buffer.isBuffer(req.rawBody) ? req.rawBody : Buffer.from(String(req.rawBody ?? ""));
      const event = stripe.webhooks.constructEvent(rawBody, signature, stripeWebhookSecret);

      if (event.type === "checkout.session.completed") {
        const session = event.data.object as Stripe.Checkout.Session;
        if (session.id) {
          await appAuthStorage.markOrderPaidByStripeSessionId(session.id);
        }
      }

      return res.json({ received: true });
    } catch (error) {
      return res.status(400).json({ message: error instanceof Error ? error.message : "Invalid webhook payload" });
    }
  });

  // API Routes
  app.get(api.products.list.path, async (req, res) => {
    const category = req.query.category as string | undefined;
    const isFeatured = req.query.isFeatured === 'true';
    const products = await storage.getProducts(category, isFeatured ? true : undefined);
    res.json(products);
  });

  app.get(api.products.get.path, async (req, res) => {
    // Validate: only accept a strict positive integer (prevent path traversal / injection)
    const rawId = String(req.params.id ?? "").trim();
    if (!/^\d{1,10}$/.test(rawId)) {
      return res.status(400).json({ message: 'Invalid product ID' });
    }
    const id = parseInt(rawId, 10);
    if (!Number.isFinite(id) || id <= 0) {
      return res.status(400).json({ message: 'Invalid product ID' });
    }
    const product = await storage.getProduct(id);
    if (!product) {
      return res.status(404).json({ message: 'Produit introuvable' });
    }
    res.json(product);
  });

  app.get(api.collections.list.path, async (req, res) => {
    const collections = await storage.getCollections();
    res.json(collections);
  });

  app.get(api.collections.get.path, async (req, res) => {
    const collection = await storage.getCollection(req.params.slug);
    if (!collection) {
      return res.status(404).json({ message: 'Collection not found' });
    }
    res.json(collection);
  });

  app.get(api.testimonials.list.path, async (_req, res) => {
    const testimonials = await appAuthStorage.listPublishedTestimonials();
    res.json(testimonials);
  });

  app.post(api.testimonials.create.path, requireAuthenticated, async (req, res) => {
    const parsed = api.testimonials.create.input.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        message: parsed.error.issues[0]?.message ?? "Invalid testimonial payload",
        field: parsed.error.issues[0]?.path.join("."),
      });
    }

    const user = getAuthenticatedUser(req);
    if (!user?.id) {
      return res.status(401).json({ message: "Authentication required" });
    }

    try {
      const testimonial = await appAuthStorage.createTestimonial(user.id, parsed.data);
      if (!testimonial) {
        return res.status(500).json({ message: "Avis enregistre mais reponse indisponible" });
      }
      return res.json(testimonial);
    } catch (error) {
      return res.status(400).json({
        message: error instanceof Error ? error.message : "Impossible d'enregistrer l'avis",
      });
    }
  });

  app.post(api.checkout.createSession.path, requireAuthenticated, async (req, res) => {
    const parsed = api.checkout.createSession.input.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        message: "Invalid checkout payload",
        field: parsed.error.issues[0]?.path.join("."),
      });
    }

    if (!stripe) {
      return res.status(503).json({
        message: "Stripe is not configured on the server",
      });
    }

    try {
      const user = getAuthenticatedUser(req);
      if (!user?.id || !user.email) {
        return res.status(401).json({ message: "Authentication required" });
      }

      const hasCompleteProfile = await appAuthStorage.hasCompleteCustomerProfile(user.id);
      if (!hasCompleteProfile) {
        return res.status(400).json({
          message: "Adresse de livraison incomplete. Renseignez telephone et adresse avant le paiement.",
          field: "customerProfile",
        });
      }

      const frontendUrl = getFrontendUrl(req.get("host"), req.protocol);
      const assetBaseUrl = getAssetBaseUrl(req.get("host"), req.protocol);
      const pendingItems: Array<{
        productId: number;
        productName: string;
        image: string;
        quantity: number;
        originalUnitPrice: string;
        discountedUnitPrice: string;
      }> = [];

      let originalTotal = 0;
      let discountedTotal = 0;
      const lineItems = await Promise.all(
        parsed.data.items.map(async ({ id, quantity }) => {
          const product = await storage.getProduct(id);
          if (!product) {
            throw new Error(`Unknown product: ${id}`);
          }

          const originalUnitPrice = getOriginalPriceEUR(product.price);
          const discountedUnitPrice = getDiscountedPriceEUR(product.price);
          originalTotal += originalUnitPrice * quantity;
          discountedTotal += discountedUnitPrice * quantity;
          pendingItems.push({
            productId: product.id,
            productName: product.name,
            image: product.image,
            quantity,
            originalUnitPrice: originalUnitPrice.toFixed(2),
            discountedUnitPrice: discountedUnitPrice.toFixed(2),
          });

          return {
            quantity,
            price_data: {
              currency: "eur",
              unit_amount: getDiscountedUnitAmountCents(product.price),
              product_data: {
                name: product.name,
                description: `${product.description} Promo valable: -${PROMO_PERCENT}%`,
                images: (() => {
                  const image = toAbsoluteImageUrl(product.image, assetBaseUrl);
                  return image ? [image] : undefined;
                })(),
              },
            },
          };
        })
      );

      const order = await appAuthStorage.createPendingOrder({
        userId: user.id,
        email: user.email,
        originalTotal: originalTotal.toFixed(2),
        discountTotal: Math.max(0, originalTotal - discountedTotal).toFixed(2),
        total: discountedTotal.toFixed(2),
        discountPercent: PROMO_PERCENT,
        items: pendingItems,
      });

      const session = await stripe.checkout.sessions.create({
        mode: "payment",
        line_items: lineItems,
        success_url: parsed.data.successUrl ?? `${frontendUrl}/?checkout=success`,
        cancel_url: parsed.data.cancelUrl ?? `${frontendUrl}/?checkout=cancelled`,
        metadata: {
          promo: `${PROMO_PERCENT}%`,
          source: "ma-boutique",
          userId: user.id,
          orderId: order?.id ? String(order.id) : "",
        },
        customer_email: user.email,
      });

      if (!session.url) {
        return res.status(500).json({ message: "Unable to create checkout session" });
      }

      if (order?.id) {
        await appAuthStorage.attachStripeSession(order.id, session.id);
      }

      return res.json({ url: session.url });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to create checkout session";
      return res.status(500).json({ message });
    }
  });

  // Seed Data
  await seedDatabase();

  return httpServer;
}

export async function seedDatabase() {
  const existingProducts = await storage.getProducts();
  if (existingProducts.length === 0) {
    // Main collections aligned with navigation
    await storage.createCollection({
      name: "New Arrivals",
      slug: "new-arrivals",
      description: "Fresh pieces just landed from the latest runway drops.",
      image: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?q=80&w=2070&auto=format&fit=crop",
    });

    await storage.createCollection({
      name: "Women",
      slug: "women",
      description: "Signature silhouettes, tailoring and gowns for her.",
      image: "https://images.unsplash.com/photo-1539008835657-9e8e9680c956?q=80&w=1887&auto=format&fit=crop",
    });

    await storage.createCollection({
      name: "Men",
      slug: "men",
      description: "Sharp suiting, elevated essentials and statement footwear.",
      image: "https://i.postimg.cc/gjWyJFcs/J233SJ203-ESP-7-png.avif",
    });

    await storage.createCollection({
      name: "Accessories",
      slug: "accessories",
      description: "Bags, sunglasses and small leather goods that complete the look.",
      image: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?q=80&w=1935&auto=format&fit=crop",
    });

    await storage.createCollection({
      name: "Gifts",
      slug: "gifts",
      description: "Refined objects of desire to offer or keep.",
      image: "https://images.unsplash.com/photo-1511499767150-a48a237f0083?q=80&w=2080&auto=format&fit=crop",
    });

    // Seasonal runway collection
    await storage.createCollection({
      name: "Spring/Summer 2026",
      slug: "ss26",
      description: "A celebration of modern elegance.",
      image: "https://images.unsplash.com/photo-1483985988355-763728e1935b?q=80&w=2070&auto=format&fit=crop",
    });

    // African / Bazin collection
    await storage.createCollection({
      name: "African",
      slug: "african",
      description: "Bazin riche, wax traditionnel et créations artisanales d'Afrique de l'Ouest.",
      image: "https://images.unsplash.com/photo-1590735213920-68192a487bc2?q=80&w=2070&auto=format&fit=crop",
    });

    // Hero products with real imagery
    await storage.createProduct({
      name: "Silk Chiffon Dress",
      description: "Ethereal silk chiffon dress with delicate floral embroidery.",
      price: "3200",
      category: "Women",
      image: "https://images.unsplash.com/photo-1539008835657-9e8e9680c956?q=80&w=1887&auto=format&fit=crop",
      isFeatured: true,
      stock: 5,
    });

    await storage.createProduct({
      name: "Signature Leather Tote",
      description: "Handcrafted Italian leather tote with gold-tone hardware.",
      price: "2450",
      category: "Accessories",
      image: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?q=80&w=1935&auto=format&fit=crop",
      isFeatured: true,
      stock: 10,
    });

    await storage.createProduct({
      name: "Velvet Loafers",
      description: "Classic velvet loafers with embroidered crest.",
      price: "890",
      category: "Men",
      image: "/assets/velvet-loafers.jpg",
      isFeatured: true,
      stock: 15,
    });

    await storage.createProduct({
      name: "Oversized Sunglasses",
      description: "Retro-inspired oversized frames with full UV protection.",
      price: "450",
      category: "Accessories",
      image: "https://images.unsplash.com/photo-1511499767150-a48a237f0083?q=80&w=2080&auto=format&fit=crop",
      isFeatured: true,
      stock: 20,
    });

    await storage.createProduct({
      name: "Heritage Gold Watch",
      description: "Swiss-made automatic watch with a 18k gold bezel and alligator strap.",
      price: "12400",
      category: "Men",
      image: "https://images.unsplash.com/photo-1524805444758-089113d48a6d?q=80&w=1887&auto=format&fit=crop",
      isFeatured: true,
      stock: 3,
    });

    await storage.createProduct({
      name: "Noir Absolu Parfum",
      description: "Intense extrait de parfum with notes of oud, tonka and black rose.",
      price: "380",
      category: "Gifts",
      image: "/assets/noir-intense.webp",
      isFeatured: false,
      stock: 25,
    });

    await storage.createProduct({
      name: "Quilted Shoulder Bag",
      description: "Matelassé leather shoulder bag with chain strap and logo clasp.",
      price: "2950",
      category: "Women",
      image: "/assets/quilted-shoulder-bag.avif",
      isFeatured: false,
      stock: 8,
    });

    // Masculine accessories
    await storage.createProduct({
      name: "Silk Tie Set",
      description: "Hand-finished pure silk tie with matching pocket square.",
      price: "320",
      category: "Men",
      image: "https://images.unsplash.com/photo-1543076447-215ad9ba6923?q=80&w=1887&auto=format&fit=crop",
      isFeatured: false,
      stock: 18,
    });

    await storage.createProduct({
      name: "Midnight Leather Belt",
      description: "Calfskin leather belt with brushed palladium buckle.",
      price: "540",
      category: "Men",
      image: "/assets/midnight-leather-belt.jpg",
      isFeatured: false,
      stock: 12,
    });

    // Feminine focus pieces
    await storage.createProduct({
      name: "Crystal Heel Sandals",
      description: "Strappy stiletto sandals with hand-set crystal embellishments.",
      price: "1750",
      category: "Women",
      image: "/assets/crystal-heel-sandals.jpeg",
      isFeatured: false,
      stock: 9,
    });

    await storage.createProduct({
      name: "Pearl Drop Earrings",
      description: "18k gold earrings with baroque freshwater pearls.",
      price: "980",
      category: "Women",
      image: "/assets/pearl-drop-earrings.webp",
      isFeatured: false,
      stock: 14,
    });

    // Perfumes & scents (men & women)
    await storage.createProduct({
      name: "Éclat de Jasmin Eau de Parfum",
      description: "Radiant jasmine heart wrapped in creamy sandalwood and white musk.",
      price: "320",
      category: "Gifts",
      image: "https://images.unsplash.com/photo-1541643600914-78b084683601?q=80&w=1887&auto=format&fit=crop",
      isFeatured: true,
      stock: 30,
    });

    await storage.createProduct({
      name: "Bois Intense Eau de Parfum",
      description: "Smoky cedarwood and vetiver contrasted with bright citrus notes.",
      price: "340",
      category: "Gifts",
      image: "/assets/bois-intense.jpeg",
      isFeatured: false,
      stock: 22,
    });

    await storage.createProduct({
      name: "Rose Velours Parfum",
      description: "Velvety rose petals, saffron and amber for a sensual trail.",
      price: "410",
      category: "Gifts",
      image: "/assets/rose-velours-parfum.jpeg",
      isFeatured: false,
      stock: 16,
    });

    // ============================================================
    // LACOSTE T-SHIRTS — Section Homme
    // ============================================================
    await storage.createProduct({
      name: "Lacoste T-Shirt Croc Brodé",
      description: "T-shirt coton jersey avec le crocodile Lacoste brodé en relief. Toucher doux, coupe moderne. Idéal pour un look casual chic.",
      price: "65",
      category: "Men",
      image: "/assets/tee-shirtlacoste.webp",
      isFeatured: true,
      stock: 25,
    });

    await storage.createProduct({
      name: "Lacoste Polo Classic L.12.12",
      description: "Le polo iconique Lacoste en coton piqué, coupe régulière. La signature crocodile brodée sur la poitrine. Disponible en plusieurs coloris.",
      price: "95",
      category: "Men",
      image: "/assets/teeshirtlacoste2.webp",
      isFeatured: true,
      stock: 30,
    });

    await storage.createProduct({
      name: "Lacoste Polo Sport Ultra-Dry",
      description: "Polo technique Lacoste en tissu Ultra-Dry à séchage rapide. Parfait pour le tennis comme pour le quotidien. Logo crocodile contrasté.",
      price: "110",
      category: "Men",
      image: "/assets/lacoste3.jpg",
      isFeatured: false,
      stock: 20,
    });

    // ============================================================
    // BAZIN & TENUES AFRICAINES — Collection Africaine
    // ============================================================
    await storage.createProduct({
      name: "Bazin Riche — Collection Lot 1 & 2",
      description: "Bazin riche brodé de haute qualité, 100 % coton gommé. Idéal pour la confection de boubous, grand-boubou, tenues de cérémonie. Ce lot comprend deux modèles exclusifs : Bazin N°1 (fond écru broderies dorées) et Bazin N°2 (fond crème motifs géométriques indigo). Vendu à l'unité ou à la pièce de 5m.",
      price: "120",
      category: "African",
      image: "/assets/bazin1.avif",
      extraImages: JSON.stringify(["/assets/bazin2.avif", "/assets/bazin.jpg"]),
      isFeatured: true,
      stock: 15,
    });

    await storage.createProduct({
      name: "Grand Boubou Bazin Prestige",
      description: "Grand boubou en bazin unique, teinture artisanale et broderies à la main réalisées par des artisans ouest-africains. Pièce rare pour tenue de cérémonie ou de prestige.",
      price: "185",
      category: "African",
      image: "/assets/boubou-tunique.avif",
      extraImages: JSON.stringify(["/assets/tunique.jpg"]),
      isFeatured: true,
      stock: 3,
    });

    // ============================================================
    // TUNIQUES HOMME — Section Homme
    // ============================================================
    await storage.createProduct({
      name: "Tunique Homme Col V Classique",
      description: "Tunique col V en coton léger, coupe droite élégante. Idéale portée avec un pantalon ou un jean. Style casual chic intemporel.",
      price: "55",
      category: "Men",
      image: "/assets/tunique.jpg",
      isFeatured: false,
      stock: 20,
    });

    await storage.createProduct({
      name: "Tunique Brodée Longue Festive",
      description: "Tunique longue brodée à la main, motifs géométriques traditionnels. Parfaite pour les cérémonies, mariages et fêtes. Finition artisanale premium.",
      price: "89",
      category: "African",
      image: "/assets/tuniquebroderfestive.webp",
      isFeatured: false,
      stock: 12,
    });

    // ============================================================
    // VESTES HOMME — Plusieurs styles
    // ============================================================
    await storage.createProduct({
      name: "Veste Blazer Business Structuré",
      description: "Blazer tailleur coupe slim, tissu prince-de-galles, doublure satinée. Le compagnon incontournable des réunions importantes et soirées formelles.",
      price: "320",
      category: "Men",
      image: "https://images.unsplash.com/photo-1507679799987-c73779587ccf?q=80&w=1771&auto=format&fit=crop",
      isFeatured: true,
      stock: 10,
    });

    await storage.createProduct({
      name: "Veste en Jean Oversized Streetwear",
      description: "Veste en denim oversized lavage vintage, style streetwear urbain. Look décontracté et tendance, compatible avec toutes les tenues.",
      price: "145",
      category: "Men",
      image: "https://images.unsplash.com/photo-1548126032-079a0fb0099d?q=80&w=1887&auto=format&fit=crop",
      isFeatured: false,
      stock: 18,
    });

    await storage.createProduct({
      name: "Veste Kente Cérémonie Africaine",
      description: "Veste courte en tissu Kente traditionnel, couleurs vives et motifs royaux ghanéens. Idéale pour les cérémonies, mariages et événements culturels.",
      price: "280",
      category: "African",
      image: "/assets/veste-kente-ceremonie-africaine.jpeg",
      isFeatured: false,
      stock: 8,
    });

    await storage.createProduct({
      name: "Bombers Premium Saison Douce",
      description: "Bombers satiné coupe moderne, col côtelé, poches zippées. Élégant entre casual et sportswear, parfait pour mi-saison.",
      price: "195",
      category: "Men",
      image: "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?q=80&w=1936&auto=format&fit=crop",
      isFeatured: false,
      stock: 14,
    });

    // ============================================================
    // SECTION FEMME — Tenues & Robes
    // ============================================================
    await storage.createProduct({
      name: "Robe Wax Imprimée Africaine",
      description: "Robe midi en wax authentique imprimé, col bateau, manches courtes. Couleurs vives et motifs africains exclusifs. Confectionnée à la main.",
      price: "135",
      category: "Women",
      image: "/assets/robe-wax-imprimee-africaine.webp",
      extraImages: JSON.stringify(["/assets/robe-wax-imprime-africaine.jpg", "/assets/robe-wax-imprime-africaine-2.webp"]),
      isFeatured: true,
      stock: 12,
    });

    await storage.createProduct({
      name: "Robe de Soirée Longue Élégante",
      description: "Robe longue satin stretch, décolleté en V, fente latérale. Silhouette sculptante pour toutes les occasions de prestige. Disponible en noir, bordeaux, champagne.",
      price: "420",
      category: "Women",
      image: "/assets/robe-soiree-longue.jpg",
      isFeatured: true,
      stock: 7,
    });

    await storage.createProduct({
      name: "Tunique Femme Brodée Col Rond",
      description: "Tunique féminine col rond en coton brodé, légère et confortable. Style African chic, portée avec un pantalon taille haute ou un jean.",
      price: "75",
      category: "Women",
      image: "/assets/tunique-femme-brodee-col-rond.webp",
      isFeatured: false,
      stock: 16,
    });

    await storage.createProduct({
      name: "Ensemble Blouse & Jupe Wax",
      description: "Ensemble coordonné blouse et jupe en wax africain. Blouse à col péplum et jupe crayon mi-longue. Tenue de fête ou de cérémonie raffinée.",
      price: "195",
      category: "Women",
      image: "/assets/ensemble-blouse-jupe-wax.jpg",
      isFeatured: false,
      stock: 9,
    });

    await storage.createProduct({
      name: "Robe Wrap Fleurie Printanière",
      description: "Robe portefeuille imprimé fleuri, taille portefeuille, tombé fluide. Style bohème chic, parfaite pour les sorties estivales et les déjeuners.",
      price: "165",
      category: "Women",
      image: "https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?q=80&w=1746&auto=format&fit=crop",
      isFeatured: false,
      stock: 11,
    });

    await storage.createProduct({
      name: "Veste Femme Tailleur Chic",
      description: "Veste tailleur ajustée à boutonnage doré, épaules légèrement structurées. Le basique élégant de toute garde-robe féminine professionnelle.",
      price: "285",
      category: "Women",
      image: "/assets/veste-femme-tailleur-chic.jpg",
      isFeatured: false,
      stock: 8,
    });

    await storage.createProduct({
      name: "Sac Hobo Matelasse Nuit",
      description: "Grand sac hobo matelasse en cuir souple, silhouette arrondie et bijouterie doree. Piece statement pour un vestiaire du soir comme du quotidien.",
      price: "3100",
      category: "Accessories",
      image: "/assets/photo_2026-03-29 15.35.44.jpeg",
      isFeatured: true,
      stock: 4,
    });

    await storage.createProduct({
      name: "Robe Drapee Rose Poudre",
      description: "Robe longue drapee a la ligne minimaliste, tombee fluide et allure couture. Une silhouette douce pour cocktails et ceremonies.",
      price: "1680",
      category: "Women",
      image: "/assets/photo_2026-03-29 15.35.59.jpeg",
      isFeatured: true,
      stock: 6,
    });

    await storage.createProduct({
      name: "Mini Robe Cuir Chocolat",
      description: "Mini robe structuree en cuir lisse, graphisme net et presence editoriale. A porter seule ou sous une veste oversized.",
      price: "2250",
      category: "Women",
      image: "/assets/photo_2026-03-29 15.36.08.jpeg",
      isFeatured: false,
      stock: 5,
    });

    await storage.createProduct({
      name: "Visiere Solaire Architecturale",
      description: "Lunettes oversize a ecran fumee avec detail contraste. Accessoire editorial a fort impact pour looks resort et citywear.",
      price: "620",
      category: "Accessories",
      image: "/assets/photo_2026-03-29 15.36.21.jpeg",
      isFeatured: false,
      stock: 12,
    });

    await storage.createProduct({
      name: "Pochette Metal Liquide",
      description: "Pochette cylindrique finition metal liquide, texture serpentee et fermoir bijou. Ideale pour soirees et ceremonies.",
      price: "1450",
      category: "Accessories",
      image: "/assets/photo_2026-03-29 15.36.25.jpeg",
      isFeatured: false,
      stock: 7,
    });

    await storage.createProduct({
      name: "Sac Souple Couture Noir",
      description: "Sac souple en cuir noir au drape fluide et cordon sculpte. Une piece mode a l'esthetique contemporaine.",
      price: "1980",
      category: "Accessories",
      image: "/assets/photo_2026-03-29 15.36.40.jpeg",
      isFeatured: true,
      stock: 6,
    });

    await storage.createProduct({
      name: "Essence Ambrée Signature",
      description: "Parfum ambré mineral avec sillage sec, boise et lumineux. Une signature moderne pour amateurs de fragrances de caractere.",
      price: "295",
      category: "Gifts",
      image: "/assets/photo_2026-03-29 15.36.47.jpeg",
      isFeatured: true,
      stock: 18,
    });

    await storage.createProduct({
      name: "Vetiver Vert Intense",
      description: "Composition vegetale au vetiver, agrumes vifs et fond propre boise. Fragrance tonique et raffinee pour usage quotidien.",
      price: "265",
      category: "Gifts",
      image: "/assets/photo_2026-03-29 15.36.57.jpeg",
      isFeatured: false,
      stock: 20,
    });

    await storage.createProduct({
      name: "Brume Marine Lumineuse",
      description: "Eau de parfum fraiche aux accents marins, floraux et musques blancs. Une interpretation claire et elegante de l'evasion estivale.",
      price: "185",
      category: "Gifts",
      image: "/assets/photo_2026-03-29 15.36.54.jpeg",
      isFeatured: false,
      stock: 22,
    });

    await storage.createProduct({
      name: "Manteau Rayure Atelier",
      description: "Manteau statement a rayures graphiques avec large col texture. Une silhouette editoriale pour compositions mode audacieuses.",
      price: "2480",
      category: "Women",
      image: "/assets/photo_2026-03-29 15.36.51.jpeg",
      isFeatured: false,
      stock: 3,
    });
  }
}
