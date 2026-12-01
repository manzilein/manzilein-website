import { PrismaClient } from "../generated/prisma/index.js";
import { PrismaNeon } from "@prisma/adapter-neon";

const connectionString = process.env.POSTGRESQL_DB_URL;

if (!connectionString) {
  throw new Error("POSTGRESQL_DB_URL is missing");
}

const adapter = new PrismaNeon({
  connectionString,
});

const prisma = new PrismaClient({
  adapter,
});

export default prisma;