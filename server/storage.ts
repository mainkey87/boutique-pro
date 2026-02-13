import { db } from "./db";
import { products, collections, type Product, type InsertProduct, type Collection, type InsertCollection } from "@shared/schema";
import { eq } from "drizzle-orm";

export interface IStorage {
  getProducts(category?: string, isFeatured?: boolean): Promise<Product[]>;
  getProduct(id: number): Promise<Product | undefined>;
  getCollections(): Promise<Collection[]>;
  getCollection(slug: string): Promise<Collection | undefined>;
  createProduct(product: InsertProduct): Promise<Product>;
  createCollection(collection: InsertCollection): Promise<Collection>;
}

export class DatabaseStorage implements IStorage {
  async getProducts(category?: string, isFeatured?: boolean): Promise<Product[]> {
    const query = db.select().from(products);
    if (category) {
      // @ts-ignore - simple filter
      query.where(eq(products.category, category));
    }
    if (isFeatured !== undefined) {
      // @ts-ignore
      query.where(eq(products.isFeatured, isFeatured));
    }
    return await query;
  }

  async getProduct(id: number): Promise<Product | undefined> {
    const [product] = await db.select().from(products).where(eq(products.id, id));
    return product;
  }

  async getCollections(): Promise<Collection[]> {
    return await db.select().from(collections);
  }

  async getCollection(slug: string): Promise<Collection | undefined> {
    const [collection] = await db.select().from(collections).where(eq(collections.slug, slug));
    return collection;
  }

  async createProduct(insertProduct: InsertProduct): Promise<Product> {
    const [product] = await db.insert(products).values(insertProduct).returning();
    return product;
  }

  async createCollection(insertCollection: InsertCollection): Promise<Collection> {
    const [collection] = await db.insert(collections).values(insertCollection).returning();
    return collection;
  }
}

export const storage = new DatabaseStorage();
