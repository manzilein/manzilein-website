import "dotenv/config";

// import { PrismaClient } from "../generated/prisma/client";
import { PrismaClient } from "@prisma/client";
import { PrismaNeon } from "@prisma/adapter-neon";
import { neonConfig } from "@neondatabase/serverless";
import ws from "ws";

neonConfig.webSocketConstructor = ws;

const connectionString = process.env.POSTGRESQL_DB_URL;

if (!connectionString) {
  throw new Error("Missing POSTGRESQL_DB_URL");
}

const adapter = new PrismaNeon({ connectionString });

const prisma = new PrismaClient({
  adapter,
  log: ["query", "info", "warn", "error"],
});

export default prisma;
