import { defineConfig } from "drizzle-kit";

const config = defineConfig({
  out: "./migrations",
  schema: "./shared/schema.ts",
  dialect: "postgresql",
  dbCredentials: {
    url: process.env.DATABASE_URL || "postgresql://localhost/app",
  },
});

export default config;
