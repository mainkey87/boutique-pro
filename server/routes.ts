import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { setupAuth, registerAuthRoutes } from "./replit_integrations/auth";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Auth Setup
  await setupAuth(app);
  registerAuthRoutes(app);

  // API Routes
  app.get(api.products.list.path, async (req, res) => {
    const category = req.query.category as string | undefined;
    const isFeatured = req.query.isFeatured === 'true';
    const products = await storage.getProducts(category, isFeatured ? true : undefined);
    res.json(products);
  });

  app.get(api.products.get.path, async (req, res) => {
    const product = await storage.getProduct(Number(req.params.id));
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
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

  // Seed Data
  await seedDatabase();

  return httpServer;
}

export async function seedDatabase() {
  const existingProducts = await storage.getProducts();
  if (existingProducts.length === 0) {
    await storage.createCollection({
      name: "Spring/Summer 2026",
      slug: "ss26",
      description: "A celebration of modern elegance.",
      image: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?q=80&w=2070&auto=format&fit=crop"
    });

    await storage.createProduct({
      name: "Silk Chiffon Dress",
      description: "Ethereal silk chiffon dress with delicate floral embroidery.",
      price: "3200",
      category: "Prêt-à-porter",
      image: "https://images.unsplash.com/photo-1539008835657-9e8e9680c956?q=80&w=1887&auto=format&fit=crop",
      isFeatured: true,
      stock: 5
    });
    
    await storage.createProduct({
      name: "Signature Leather Tote",
      description: "Handcrafted Italian leather tote with gold-tone hardware.",
      price: "2450",
      category: "Maroquinerie",
      image: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?q=80&w=1935&auto=format&fit=crop",
      isFeatured: true,
      stock: 10
    });

    await storage.createProduct({
      name: "Velvet Loafers",
      description: "Classic velvet loafers with embroidered crest.",
      price: "890",
      category: "Chaussures",
      image: "https://images.unsplash.com/photo-1533867617858-e7b97e0605df?q=80&w=1935&auto=format&fit=crop",
      isFeatured: true,
      stock: 15
    });

     await storage.createProduct({
      name: "Oversized Sunglasses",
      description: "Retro-inspired oversized frames with UV protection.",
      price: "450",
      category: "Accessoires",
      image: "https://images.unsplash.com/photo-1511499767150-a48a237f0083?q=80&w=2080&auto=format&fit=crop",
      isFeatured: true,
      stock: 20
    });
  }
}
