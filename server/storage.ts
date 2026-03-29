import { db } from "./db";
import { type Product, type InsertProduct, type Collection, type InsertCollection } from "@shared/schema";

export interface IStorage {
  getProducts(category?: string, isFeatured?: boolean): Promise<Product[]>;
  getProduct(id: number): Promise<Product | undefined>;
  getCollections(): Promise<Collection[]>;
  getCollection(slug: string): Promise<Collection | undefined>;
  createProduct(product: InsertProduct): Promise<Product>;
  createCollection(collection: InsertCollection): Promise<Collection>;
}

// In-memory storage for development without database
class MemoryStorage implements IStorage {
  private productMap = new Map<number, Product>();
  private collectionMap = new Map<string, Collection>();
  private productIdCounter = 1;
  private collectionIdCounter = 1;

  async getProducts(category?: string, isFeatured?: boolean): Promise<Product[]> {
    let results = Array.from(this.productMap.values());
    if (category) {
      results = results.filter(p => p.category === category);
    }
    if (isFeatured !== undefined) {
      results = results.filter(p => p.isFeatured === isFeatured);
    }
    return results;
  }

  async getProduct(id: number): Promise<Product | undefined> {
    return this.productMap.get(id);
  }

  async getCollections(): Promise<Collection[]> {
    return Array.from(this.collectionMap.values());
  }

  async getCollection(slug: string): Promise<Collection | undefined> {
    return this.collectionMap.get(slug);
  }

  async createProduct(insertProduct: InsertProduct): Promise<Product> {
    const id = this.productIdCounter++;
    const product: Product = {
      id,
      name: insertProduct.name,
      description: insertProduct.description,
      price: insertProduct.price,
      category: insertProduct.category,
      image: insertProduct.image,
      extraImages: insertProduct.extraImages ?? null,
      isFeatured: insertProduct.isFeatured ?? false,
      stock: insertProduct.stock ?? 0,
    };
    this.productMap.set(id, product);
    return product;
  }

  async createCollection(insertCollection: InsertCollection): Promise<Collection> {
    const id = this.collectionIdCounter++;
    const collection: Collection = {
      id,
      name: insertCollection.name,
      slug: insertCollection.slug,
      description: insertCollection.description,
      image: insertCollection.image,
    };
    this.collectionMap.set(insertCollection.slug, collection);
    return collection;
  }
}

// Use in-memory storage (database can be added later)
class HybridStorage implements IStorage {
  private memoryStorage = new MemoryStorage();

  async getProducts(category?: string, isFeatured?: boolean): Promise<Product[]> {
    return this.memoryStorage.getProducts(category, isFeatured);
  }

  async getProduct(id: number): Promise<Product | undefined> {
    return this.memoryStorage.getProduct(id);
  }

  async getCollections(): Promise<Collection[]> {
    return this.memoryStorage.getCollections();
  }

  async getCollection(slug: string): Promise<Collection | undefined> {
    return this.memoryStorage.getCollection(slug);
  }

  async createProduct(product: InsertProduct): Promise<Product> {
    return this.memoryStorage.createProduct(product);
  }

  async createCollection(collection: InsertCollection): Promise<Collection> {
    return this.memoryStorage.createCollection(collection);
  }
}

export const storage = new HybridStorage();
