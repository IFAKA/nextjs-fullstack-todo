import { defineConfig } from "drizzle-kit";

export default defineConfig({
  schema: "./lib/db/schema",
  dialect: "sqlite",
  dbCredentials: {
    url: process.env.DATABASE_URL!.replace("file:", ""),
  },
});
