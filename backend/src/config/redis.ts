import { createClient } from "redis";
import type { RedisClientType } from "redis";

// Fails at startup with a clear message if a variable is missing from .env
function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing environment variable: ${name}`);
  return value;
}

// Plain client only. Connecting and error handling are done in index.ts
export const redisClient: RedisClientType = createClient({
  username: process.env.REDIS_USERNAME ?? "default",
  password: requireEnv("REDIS_PASSWORD"),
  socket: {
    host: requireEnv("REDIS_HOST"),
    port: Number(process.env.REDIS_PORT ?? 6379),
  },
}) as RedisClientType;