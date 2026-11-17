import path from "node:path";
import dotenv from "dotenv";

dotenv.config({ path: path.resolve(process.cwd(), ".env") });

import { PrismaClient } from "@prisma/client";
import { PrismaNeon } from "@prisma/adapter-neon";
import { neonConfig } from "@neondatabase/serverless";
import ws from "ws";

neonConfig.webSocketConstructor = ws;

const connectionString = (process.env.POSTGRESQL_DB_URL || process.env.DATABASE_URL) as string;

if (!connectionString) {
  throw new Error("Missing POSTGRESQL_DB_URL / DATABASE_URL in environment.");
}

// Pass the connection string directly into PrismaNeon config
const adapter = new PrismaNeon({ connectionString });

const prisma = new PrismaClient({
  adapter,
  log: ["query", "info", "warn", "error"],
});

export default prisma;