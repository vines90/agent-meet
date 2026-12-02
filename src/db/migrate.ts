import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import postgres from "postgres";

for (const file of [".env.local", ".env"]) {
  const full = path.resolve(process.cwd(), file);
  if (existsSync(full)) {
    for (const line of readFileSync(full, "utf8").split("\n")) {
      const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
      if (m && !process.env[m[1]!]) {
        process.env[m[1]!] = m[2]!.replace(/^["']|["']$/g, "");
      }
    }
  }
}

const url = process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL 未配置");
  process.exit(1);
}

const isLocal =
  url.includes("localhost") ||
  url.includes("127.0.0.1") ||
  url.includes("sslmode=disable");
const client = postgres(url, { max: 1, ...(isLocal ? {} : { ssl: "require" }) });
const db = drizzle(client);
const dir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "migrations");

await migrate(db, { migrationsFolder: dir });
console.log("migrations applied");
await client.end();
