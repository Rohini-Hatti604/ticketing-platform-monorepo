import type { Config } from "drizzle-kit";

export default {
  schema: "./src/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: {
    host: "localhost",
    port: 5432,
    user: "postgres",
    password: "admin@123",
    database: "ticketing_platform",
  },
  verbose: true,
  strict: true,
} satisfies Config;
