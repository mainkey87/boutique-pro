import { z } from 'zod';
import { insertProductSchema, products, collections, customerProfileResponseSchema, customerProfileUpdateSchema, testimonialCreateSchema, testimonialResponseSchema } from './schema';
import { publicUserSchema, registerUserSchema, loginUserSchema, forgotPasswordSchema, forgotPasswordResponseSchema, resetPasswordSchema, resetPasswordResponseSchema } from './models/auth';

const checkoutItemSchema = z.object({
  id: z.number().int().positive(),
  quantity: z.number().int().positive().max(10),
});

const orderItemSchema = z.object({
  id: z.number().int(),
  productId: z.number().int(),
  productName: z.string(),
  image: z.string(),
  quantity: z.number().int(),
  originalUnitPrice: z.string(),
  discountedUnitPrice: z.string(),
  createdAt: z.coerce.date().nullable(),
});

const orderSchema = z.object({
  id: z.number().int(),
  userId: z.string(),
  email: z.string(),
  status: z.string(),
  currency: z.string(),
  originalTotal: z.string(),
  discountPercent: z.number().int(),
  discountTotal: z.string(),
  total: z.string(),
  stripeCheckoutSessionId: z.string().nullable(),
  createdAt: z.coerce.date().nullable(),
  updatedAt: z.coerce.date().nullable(),
  items: z.array(orderItemSchema),
});

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
  unauthorized: z.object({
    message: z.string(),
  }),
};

export const api = {
  products: {
    list: {
      method: 'GET' as const,
      path: '/api/products' as const,
      input: z.object({
        category: z.string().optional(),
        isFeatured: z.string().optional(), // boolean passed as string in query
      }).optional(),
      responses: {
        200: z.array(z.custom<typeof products.$inferSelect>()),
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/products/:id' as const,
      responses: {
        200: z.custom<typeof products.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
  },
  collections: {
    list: {
      method: 'GET' as const,
      path: '/api/collections' as const,
      responses: {
        200: z.array(z.custom<typeof collections.$inferSelect>()),
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/collections/:slug' as const,
      responses: {
        200: z.custom<typeof collections.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
  },
  auth: {
    google: {
      method: 'GET' as const,
      path: '/api/auth/google' as const,
      responses: {},
    },
    user: {
      method: 'GET' as const,
      path: '/api/auth/user' as const,
      responses: {
        200: publicUserSchema,
        401: errorSchemas.unauthorized,
      },
    },
    register: {
      method: 'POST' as const,
      path: '/api/auth/register' as const,
      input: registerUserSchema,
      responses: {
        200: publicUserSchema,
        400: errorSchemas.validation,
      },
    },
    login: {
      method: 'POST' as const,
      path: '/api/auth/login' as const,
      input: loginUserSchema,
      responses: {
        200: publicUserSchema,
        401: errorSchemas.unauthorized,
      },
    },
    logout: {
      method: 'POST' as const,
      path: '/api/auth/logout' as const,
      responses: {
        200: z.object({ success: z.literal(true) }),
      },
    },
    forgotPassword: {
      method: 'POST' as const,
      path: '/api/auth/forgot-password' as const,
      input: forgotPasswordSchema,
      responses: {
        200: forgotPasswordResponseSchema,
      },
    },
    resetPassword: {
      method: 'POST' as const,
      path: '/api/auth/reset-password' as const,
      input: resetPasswordSchema,
      responses: {
        200: resetPasswordResponseSchema,
        400: errorSchemas.validation,
      },
    },
    customerProfile: {
      method: 'GET' as const,
      path: '/api/auth/customer-profile' as const,
      responses: {
        200: customerProfileResponseSchema,
        401: errorSchemas.unauthorized,
      },
    },
    updateCustomerProfile: {
      method: 'PUT' as const,
      path: '/api/auth/customer-profile' as const,
      input: customerProfileUpdateSchema,
      responses: {
        200: customerProfileResponseSchema,
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
      },
    },
  },
  orders: {
    list: {
      method: 'GET' as const,
      path: '/api/orders' as const,
      responses: {
        200: z.array(orderSchema),
        401: errorSchemas.unauthorized,
      },
    },
  },
  testimonials: {
    list: {
      method: 'GET' as const,
      path: '/api/testimonials' as const,
      responses: {
        200: z.array(testimonialResponseSchema),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/testimonials' as const,
      input: testimonialCreateSchema,
      responses: {
        200: testimonialResponseSchema,
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
      },
    },
  },
  checkout: {
    createSession: {
      method: 'POST' as const,
      path: '/api/checkout/session' as const,
      input: z.object({
        items: z.array(checkoutItemSchema).min(1),
        successUrl: z.string().url().optional(),
        cancelUrl: z.string().url().optional(),
      }),
      responses: {
        200: z.object({
          url: z.string().url(),
        }),
        401: errorSchemas.unauthorized,
        400: errorSchemas.validation,
        500: errorSchemas.internal,
        503: errorSchemas.internal,
      },
    },
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}

export type ProductResponse = z.infer<typeof api.products.get.responses[200]>;
export type CollectionResponse = z.infer<typeof api.collections.get.responses[200]>;
export type CheckoutSessionResponse = z.infer<typeof api.checkout.createSession.responses[200]>;
export type PublicUserResponse = z.infer<typeof publicUserSchema>;
export type OrderResponse = z.infer<typeof orderSchema>;
export type ForgotPasswordResponse = z.infer<typeof forgotPasswordResponseSchema>;
export type TestimonialResponse = z.infer<typeof testimonialResponseSchema>;
