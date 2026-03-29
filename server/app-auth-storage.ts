import { randomUUID } from "crypto";
import { and, desc, eq, gt, isNull, or } from "drizzle-orm";
import type { PasswordResetToken, RegisterUserInput, User } from "@shared/models/auth";
import { passwordResetTokens, users } from "@shared/models/auth";
import { customerProfileUpdateSchema, customerProfiles, orderItems, orders, testimonials, type CustomerProfile, type CustomerProfileUpdateInput, type Order, type OrderItem, type Testimonial, type TestimonialCreateInput } from "@shared/schema";
import { db } from "./db";

type PendingOrderInput = {
  userId: string;
  email: string;
  originalTotal: string;
  discountTotal: string;
  total: string;
  discountPercent: number;
  items: Array<{
    productId: number;
    productName: string;
    image: string;
    quantity: number;
    originalUnitPrice: string;
    discountedUnitPrice: string;
  }>;
};

export type OrderWithItems = Order & { items: OrderItem[] };

class AppAuthStorage {
  private memoryUsers = new Map<string, User>();
  private memoryOrders = new Map<string, OrderWithItems[]>();
  private memoryCustomerProfiles = new Map<string, CustomerProfile>();
  private memoryPasswordResetTokens = new Map<string, PasswordResetToken>();
  private memoryTestimonials = new Map<number, Testimonial>();

  async getUserById(id: string): Promise<User | undefined> {
    if (!db) {
      return this.memoryUsers.get(id);
    }
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    if (!db) {
      return Array.from(this.memoryUsers.values()).find((user) => user.email === email);
    }
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async createLocalUser(input: RegisterUserInput & { passwordHash: string }): Promise<User> {
    if (!db) {
      const user: User = {
        id: randomUUID(),
        email: input.email,
        passwordHash: input.passwordHash,
        authProvider: "local",
        googleId: null,
        firstName: input.firstName,
        lastName: input.lastName,
        profileImageUrl: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      this.memoryUsers.set(user.id, user);
      return user;
    }

    const [user] = await db
      .insert(users)
      .values({
        email: input.email,
        passwordHash: input.passwordHash,
        authProvider: "local",
        firstName: input.firstName,
        lastName: input.lastName,
      })
      .returning();

    await this.ensureCustomerProfile(user.id);
    return user;
  }

  async upsertGoogleUser(input: {
    email: string;
    googleId: string;
    firstName?: string | null;
    lastName?: string | null;
    profileImageUrl?: string | null;
  }): Promise<User> {
    if (!db) {
      const existing = Array.from(this.memoryUsers.values()).find(
        (user) => user.googleId === input.googleId || user.email === input.email
      );
      const user: User = {
        id: existing?.id ?? randomUUID(),
        email: input.email,
        passwordHash: existing?.passwordHash ?? null,
        authProvider: "google",
        googleId: input.googleId,
        firstName: input.firstName ?? null,
        lastName: input.lastName ?? null,
        profileImageUrl: input.profileImageUrl ?? null,
        createdAt: existing?.createdAt ?? new Date(),
        updatedAt: new Date(),
      };
      this.memoryUsers.set(user.id, user);
      return user;
    }

    const [existing] = await db
      .select()
      .from(users)
      .where(or(eq(users.googleId, input.googleId), eq(users.email, input.email)));

    let user: User;
    if (existing) {
      const [updated] = await db
        .update(users)
        .set({
          email: input.email,
          googleId: input.googleId,
          authProvider: "google",
          firstName: input.firstName ?? existing.firstName,
          lastName: input.lastName ?? existing.lastName,
          profileImageUrl: input.profileImageUrl ?? existing.profileImageUrl,
          updatedAt: new Date(),
        })
        .where(eq(users.id, existing.id))
        .returning();
      user = updated;
    } else {
      const [created] = await db
        .insert(users)
        .values({
          email: input.email,
          googleId: input.googleId,
          authProvider: "google",
          firstName: input.firstName ?? null,
          lastName: input.lastName ?? null,
          profileImageUrl: input.profileImageUrl ?? null,
        })
        .returning();
      user = created;
    }

    await this.ensureCustomerProfile(user.id);
    return user;
  }

  async ensureCustomerProfile(userId: string): Promise<void> {
    if (!db) {
      if (!this.memoryCustomerProfiles.has(userId)) {
        this.memoryCustomerProfiles.set(userId, {
          id: Date.now(),
          userId,
          phone: null,
          addressLine1: null,
          addressLine2: null,
          city: null,
          postalCode: null,
          country: null,
          createdAt: new Date(),
          updatedAt: new Date(),
        });
      }
      return;
    }

    const [existing] = await db.select().from(customerProfiles).where(eq(customerProfiles.userId, userId));
    if (!existing) {
      await db.insert(customerProfiles).values({ userId });
    }
  }

  async getCustomerProfile(userId: string): Promise<CustomerProfile | undefined> {
    if (!db) {
      await this.ensureCustomerProfile(userId);
      return this.memoryCustomerProfiles.get(userId);
    }

    const [profile] = await db.select().from(customerProfiles).where(eq(customerProfiles.userId, userId));
    return profile;
  }

  async upsertCustomerProfile(userId: string, input: CustomerProfileUpdateInput): Promise<CustomerProfile> {
    const parsed = customerProfileUpdateSchema.parse(input);

    if (!db) {
      const current = await this.getCustomerProfile(userId);
      const profile: CustomerProfile = {
        id: current?.id ?? Date.now(),
        userId,
        phone: parsed.phone,
        addressLine1: parsed.addressLine1,
        addressLine2: parsed.addressLine2 || null,
        city: parsed.city,
        postalCode: parsed.postalCode,
        country: parsed.country,
        createdAt: current?.createdAt ?? new Date(),
        updatedAt: new Date(),
      };
      this.memoryCustomerProfiles.set(userId, profile);
      return profile;
    }

    await this.ensureCustomerProfile(userId);
    const [profile] = await db
      .update(customerProfiles)
      .set({
        phone: parsed.phone,
        addressLine1: parsed.addressLine1,
        addressLine2: parsed.addressLine2 || null,
        city: parsed.city,
        postalCode: parsed.postalCode,
        country: parsed.country,
        updatedAt: new Date(),
      })
      .where(eq(customerProfiles.userId, userId))
      .returning();

    return profile;
  }

  async hasCompleteCustomerProfile(userId: string): Promise<boolean> {
    const profile = await this.getCustomerProfile(userId);
    if (!profile) {
      return false;
    }

    return Boolean(
      profile.phone &&
      profile.addressLine1 &&
      profile.city &&
      profile.postalCode &&
      profile.country
    );
  }

  async createPasswordResetToken(userId: string, tokenHash: string, expiresAt: Date): Promise<void> {
    if (!db) {
      for (const [key, token] of Array.from(this.memoryPasswordResetTokens.entries())) {
        if (token.userId === userId) {
          this.memoryPasswordResetTokens.delete(key);
        }
      }

      this.memoryPasswordResetTokens.set(tokenHash, {
        id: randomUUID(),
        userId,
        tokenHash,
        expiresAt,
        usedAt: null,
        createdAt: new Date(),
      });
      return;
    }

    await db.delete(passwordResetTokens).where(eq(passwordResetTokens.userId, userId));
    await db.insert(passwordResetTokens).values({ userId, tokenHash, expiresAt });
  }

  async resetPasswordWithToken(tokenHash: string, passwordHash: string): Promise<boolean> {
    if (!db) {
      const token = this.memoryPasswordResetTokens.get(tokenHash);
      if (!token || token.usedAt || token.expiresAt <= new Date()) {
        return false;
      }

      const user = this.memoryUsers.get(token.userId);
      if (!user) {
        return false;
      }

      this.memoryUsers.set(user.id, {
        ...user,
        passwordHash,
        updatedAt: new Date(),
      });

      for (const [key, currentToken] of Array.from(this.memoryPasswordResetTokens.entries())) {
        if (currentToken.userId === user.id) {
          this.memoryPasswordResetTokens.set(key, {
            ...currentToken,
            usedAt: new Date(),
          });
        }
      }

      return true;
    }

    return db.transaction(async (tx: any) => {
      const now = new Date();
      const [token] = await tx
        .select()
        .from(passwordResetTokens)
        .where(
          and(
            eq(passwordResetTokens.tokenHash, tokenHash),
            isNull(passwordResetTokens.usedAt),
            gt(passwordResetTokens.expiresAt, now)
          )
        );

      if (!token) {
        return false;
      }

      await tx
        .update(users)
        .set({
          passwordHash,
          updatedAt: now,
        })
        .where(eq(users.id, token.userId));

      await tx
        .update(passwordResetTokens)
        .set({ usedAt: now })
        .where(eq(passwordResetTokens.userId, token.userId));

      return true;
    });
  }

  async createPendingOrder(input: PendingOrderInput): Promise<OrderWithItems | null> {
    if (!db) {
      const order: OrderWithItems = {
        id: Date.now(),
        userId: input.userId,
        email: input.email,
        status: "pending_payment",
        currency: "eur",
        originalTotal: input.originalTotal,
        discountPercent: input.discountPercent,
        discountTotal: input.discountTotal,
        total: input.total,
        stripeCheckoutSessionId: null,
        createdAt: new Date(),
        updatedAt: new Date(),
        items: input.items.map((item, index) => ({
          id: index + 1,
          orderId: Date.now(),
          productId: item.productId,
          productName: item.productName,
          image: item.image,
          quantity: item.quantity,
          originalUnitPrice: item.originalUnitPrice,
          discountedUnitPrice: item.discountedUnitPrice,
          createdAt: new Date(),
        })),
      };
      const existingOrders = this.memoryOrders.get(input.userId) ?? [];
      this.memoryOrders.set(input.userId, [order, ...existingOrders]);
      return order;
    }

    return db.transaction(async (tx: any) => {
      const [order] = await tx
        .insert(orders)
        .values({
          userId: input.userId,
          email: input.email,
          status: "pending_payment",
          currency: "eur",
          originalTotal: input.originalTotal,
          discountPercent: input.discountPercent,
          discountTotal: input.discountTotal,
          total: input.total,
        })
        .returning();

      const insertedItems = await tx
        .insert(orderItems)
        .values(
          input.items.map((item) => ({
            orderId: order.id,
            productId: item.productId,
            productName: item.productName,
            image: item.image,
            quantity: item.quantity,
            originalUnitPrice: item.originalUnitPrice,
            discountedUnitPrice: item.discountedUnitPrice,
          }))
        )
        .returning();

      return { ...order, items: insertedItems };
    });
  }

  async attachStripeSession(orderId: number, stripeCheckoutSessionId: string): Promise<void> {
    if (!db) {
      const userOrders = Array.from(this.memoryOrders.entries());
      for (const [userId, orders] of userOrders) {
        this.memoryOrders.set(
          userId,
          orders.map((order) =>
            order.id === orderId
              ? { ...order, stripeCheckoutSessionId, updatedAt: new Date() }
              : order
          )
        );
      }
      return;
    }

    await db
      .update(orders)
      .set({ stripeCheckoutSessionId, updatedAt: new Date() })
      .where(eq(orders.id, orderId));
  }

  async markOrderPaidByStripeSessionId(stripeCheckoutSessionId: string): Promise<void> {
    if (!db) {
      const userOrders = Array.from(this.memoryOrders.entries());
      for (const [userId, orders] of userOrders) {
        this.memoryOrders.set(
          userId,
          orders.map((order) =>
            order.stripeCheckoutSessionId === stripeCheckoutSessionId
              ? { ...order, status: "paid", updatedAt: new Date() }
              : order
          )
        );
      }
      return;
    }

    await db
      .update(orders)
      .set({ status: "paid", updatedAt: new Date() })
      .where(eq(orders.stripeCheckoutSessionId, stripeCheckoutSessionId));
  }

  async listOrdersForUser(userId: string): Promise<OrderWithItems[]> {
    if (!db) {
      return this.memoryOrders.get(userId) ?? [];
    }

    const userOrders = await db.select().from(orders).where(eq(orders.userId, userId)).orderBy(desc(orders.createdAt));
    if (!userOrders.length) {
      return [];
    }

    const result: OrderWithItems[] = [];
    for (const order of userOrders) {
      const items = await db.select().from(orderItems).where(eq(orderItems.orderId, order.id));
      result.push({ ...order, items });
    }

    return result;
  }

  async listPublishedTestimonials(): Promise<Testimonial[]> {
    if (!db) {
      return Array.from(this.memoryTestimonials.values())
        .filter((testimonial) => testimonial.status === "published")
        .sort((left, right) => (right.createdAt?.getTime() ?? 0) - (left.createdAt?.getTime() ?? 0));
    }

    return db
      .select()
      .from(testimonials)
      .where(eq(testimonials.status, "published"))
      .orderBy(desc(testimonials.createdAt));
  }

  async userHasOrder(userId: string): Promise<boolean> {
    if (!db) {
      return (this.memoryOrders.get(userId)?.length ?? 0) > 0;
    }

    const [order] = await db.select({ id: orders.id }).from(orders).where(eq(orders.userId, userId)).limit(1);
    return Boolean(order);
  }

  async userHasPaidOrder(userId: string): Promise<boolean> {
    if (!db) {
      return (this.memoryOrders.get(userId) ?? []).some((order) => order.status === "paid");
    }

    const [order] = await db
      .select({ id: orders.id })
      .from(orders)
      .where(and(eq(orders.userId, userId), eq(orders.status, "paid")))
      .limit(1);
    return Boolean(order);
  }

  async createTestimonial(userId: string, input: TestimonialCreateInput): Promise<Testimonial> {
    const user = await this.getUserById(userId);
    const hasPaidOrder = await this.userHasPaidOrder(userId);
    if (!hasPaidOrder) {
      throw new Error("Un avis n'est possible qu'apres paiement confirme d'une commande.");
    }

    const normalizedOrderId = input.orderId ?? null;

    if (!db) {
      const matchingPaidOrder = normalizedOrderId
        ? (this.memoryOrders.get(userId) ?? []).find((order) => order.id === normalizedOrderId && order.status === "paid")
        : (this.memoryOrders.get(userId) ?? []).find((order) => order.status === "paid");

      if (!matchingPaidOrder) {
        throw new Error("Seules les commandes payees peuvent recevoir un avis.");
      }

      const testimonial: Testimonial = {
        id: Date.now(),
        userId,
        orderId: matchingPaidOrder.id,
        displayName: input.displayName,
        rating: input.rating,
        title: input.title,
        comment: input.comment,
        serviceComment: input.serviceComment || null,
        inconvenienceComment: input.inconvenienceComment || null,
        recommend: input.recommend,
        verifiedPurchase: true,
        status: "published",
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      this.memoryTestimonials.set(testimonial.id, testimonial);
      return testimonial;
    }

    if (normalizedOrderId) {
      const [order] = await db
        .select({ id: orders.id })
        .from(orders)
        .where(and(eq(orders.id, normalizedOrderId), eq(orders.userId, userId), eq(orders.status, "paid")))
        .limit(1);

      if (!order) {
        throw new Error("Seules les commandes payees peuvent recevoir un avis.");
      }
    } else {
      const [paidOrder] = await db
        .select({ id: orders.id })
        .from(orders)
        .where(and(eq(orders.userId, userId), eq(orders.status, "paid")))
        .orderBy(desc(orders.createdAt))
        .limit(1);

      if (!paidOrder) {
        throw new Error("Aucune commande payee n'est disponible pour cet avis.");
      }
    }

    const displayName = input.displayName || [user?.firstName, user?.lastName].filter(Boolean).join(" ") || "Client verifie";
    const [testimonial] = await db
      .insert(testimonials)
      .values({
        userId,
        orderId: normalizedOrderId,
        displayName,
        rating: input.rating,
        title: input.title,
        comment: input.comment,
        serviceComment: input.serviceComment || null,
        inconvenienceComment: input.inconvenienceComment || null,
        recommend: input.recommend,
        verifiedPurchase: true,
        status: "published",
      })
      .returning();

    if (testimonial) {
      return testimonial;
    }

    const [fallbackTestimonial] = await db
      .select()
      .from(testimonials)
      .where(and(eq(testimonials.userId, userId), eq(testimonials.title, input.title)))
      .orderBy(desc(testimonials.createdAt))
      .limit(1);

    if (!fallbackTestimonial) {
      throw new Error("L'avis a ete enregistre mais la reponse de confirmation est indisponible.");
    }

    return fallbackTestimonial;
  }
}

export const appAuthStorage = new AppAuthStorage();