import { pgTable, text, serial, integer, boolean, numeric, timestamp, varchar } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";
import { users } from "./models/auth";

// Export auth models
export * from "./models/auth";

export const products = pgTable("products", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description").notNull(),
  price: numeric("price").notNull(),
  category: text("category").notNull(),
  image: text("image").notNull(),
  // JSON array of additional image URLs (e.g. for Bazin 1 & 2 combined)
  extraImages: text("extra_images"),
  isFeatured: boolean("is_featured").default(false),
  stock: integer("stock").notNull().default(0),
});

export const collections = pgTable("collections", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  description: text("description").notNull(),
  image: text("image").notNull(),
});

export const productCollections = pgTable("product_collections", {
  id: serial("id").primaryKey(),
  productId: integer("product_id").notNull(),
  collectionId: integer("collection_id").notNull(),
});

export const customerProfiles = pgTable("customer_profiles", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().unique().references(() => users.id),
  phone: text("phone"),
  addressLine1: text("address_line_1"),
  addressLine2: text("address_line_2"),
  city: text("city"),
  postalCode: text("postal_code"),
  country: text("country"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const orders = pgTable("orders", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  email: text("email").notNull(),
  status: text("status").notNull().default("pending_payment"),
  currency: text("currency").notNull().default("eur"),
  originalTotal: numeric("original_total").notNull(),
  discountPercent: integer("discount_percent").notNull().default(10),
  discountTotal: numeric("discount_total").notNull(),
  total: numeric("total").notNull(),
  stripeCheckoutSessionId: text("stripe_checkout_session_id"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const orderItems = pgTable("order_items", {
  id: serial("id").primaryKey(),
  orderId: integer("order_id").notNull().references(() => orders.id),
  productId: integer("product_id").notNull(),
  productName: text("product_name").notNull(),
  image: text("image").notNull(),
  quantity: integer("quantity").notNull(),
  originalUnitPrice: numeric("original_unit_price").notNull(),
  discountedUnitPrice: numeric("discounted_unit_price").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const testimonials = pgTable("testimonials", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  orderId: integer("order_id").references(() => orders.id),
  displayName: text("display_name").notNull(),
  rating: integer("rating").notNull(),
  title: text("title").notNull(),
  comment: text("comment").notNull(),
  serviceComment: text("service_comment"),
  inconvenienceComment: text("inconvenience_comment"),
  recommend: boolean("recommend").notNull().default(true),
  verifiedPurchase: boolean("verified_purchase").notNull().default(true),
  status: text("status").notNull().default("published"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertProductSchema = createInsertSchema(products).omit({ id: true });
export const insertCollectionSchema = createInsertSchema(collections).omit({ id: true });
export const insertCustomerProfileSchema = createInsertSchema(customerProfiles).omit({ id: true, createdAt: true, updatedAt: true });
export const insertOrderSchema = createInsertSchema(orders).omit({ id: true, createdAt: true, updatedAt: true });
export const insertOrderItemSchema = createInsertSchema(orderItems).omit({ id: true, createdAt: true });
export const insertTestimonialSchema = createInsertSchema(testimonials).omit({ id: true, createdAt: true, updatedAt: true });

export const customerProfileResponseSchema = z.object({
  id: z.number().int(),
  userId: z.string(),
  phone: z.string().nullable(),
  addressLine1: z.string().nullable(),
  addressLine2: z.string().nullable(),
  city: z.string().nullable(),
  postalCode: z.string().nullable(),
  country: z.string().nullable(),
  createdAt: z.coerce.date().nullable(),
  updatedAt: z.coerce.date().nullable(),
});

export const customerProfileUpdateSchema = z.object({
  phone: z.string().trim().min(6).max(30),
  addressLine1: z.string().trim().min(3).max(160),
  addressLine2: z.string().trim().max(160).optional().or(z.literal("")),
  city: z.string().trim().min(2).max(120),
  postalCode: z.string().trim().min(2).max(20),
  country: z.string().trim().min(2).max(120),
});

export const testimonialResponseSchema = z.object({
  id: z.number().int(),
  userId: z.string(),
  orderId: z.number().int().nullable(),
  displayName: z.string(),
  rating: z.number().int().min(1).max(5),
  title: z.string(),
  comment: z.string(),
  serviceComment: z.string().nullable(),
  inconvenienceComment: z.string().nullable(),
  recommend: z.boolean(),
  verifiedPurchase: z.boolean(),
  status: z.string(),
  createdAt: z.coerce.date().nullable(),
  updatedAt: z.coerce.date().nullable(),
});

export const testimonialCreateSchema = z.object({
  orderId: z.number().int().positive().optional(),
  displayName: z.string().trim().min(2).max(120),
  rating: z.number().int().min(1).max(5),
  title: z.string().trim().min(4).max(120),
  comment: z.string().trim().min(20).max(1200),
  serviceComment: z.string().trim().max(500).optional().or(z.literal("")),
  inconvenienceComment: z.string().trim().max(500).optional().or(z.literal("")),
  recommend: z.boolean(),
});

export type Product = typeof products.$inferSelect;
export type InsertProduct = z.infer<typeof insertProductSchema>;
export type Collection = typeof collections.$inferSelect;
export type InsertCollection = z.infer<typeof insertCollectionSchema>;
export type CustomerProfile = typeof customerProfiles.$inferSelect;
export type InsertCustomerProfile = z.infer<typeof insertCustomerProfileSchema>;
export type Order = typeof orders.$inferSelect;
export type InsertOrder = z.infer<typeof insertOrderSchema>;
export type OrderItem = typeof orderItems.$inferSelect;
export type InsertOrderItem = z.infer<typeof insertOrderItemSchema>;
export type Testimonial = typeof testimonials.$inferSelect;
export type InsertTestimonial = z.infer<typeof insertTestimonialSchema>;
export type CustomerProfileResponse = z.infer<typeof customerProfileResponseSchema>;
export type CustomerProfileUpdateInput = z.infer<typeof customerProfileUpdateSchema>;
export type TestimonialResponse = z.infer<typeof testimonialResponseSchema>;
export type TestimonialCreateInput = z.infer<typeof testimonialCreateSchema>;
