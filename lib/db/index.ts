import { drizzle } from "drizzle-orm/better-sqlite3";
import * as schema from "./schema";

export const db = drizzle({
  connection: process.env.DATABASE_URL!.replace("file:", ""),
  schema,
});
