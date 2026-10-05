import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "../../generated/prisma/client";

const adapter = new PrismaMariaDb(process.env.DATABASE_URL as string);

const prisma = new PrismaClient({
    adapter,
    log: ["query", "info", "warn", "error"], // Optional: logs queries to your console
});

export default prisma;