import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

let _db: ReturnType<typeof drizzle<typeof schema>> | null = null;

export function getDb() {
  if (_db) return _db;
  const url = process.env.DATABASE_URL ?? process.env.POSTGRES_URL;
  if (!url) throw new Error("DATABASE_URL 未配置");
  const isLocal =
    url.includes("localhost") ||
    url.includes("127.0.0.1") ||
    url.includes("sslmode=disable");
  const client = postgres(url, {
    max: 5,
    idle_timeout: 20,
    ...(isLocal ? {} : { ssl: "require" }),
  });
  _db = drizzle(client, { schema });
  return _db;
}

export * from "./schema";
